// Edge Function: create-user
// Cria uma conta JÁ CONFIRMADA ou (action: "set_password") redefine a senha de uma conta.
// Só professores/admins logados podem chamar.
// Deploy: Supabase Dashboard → Edge Functions → nome "create-user" (com "Verify JWT" ligado).
import { createClient } from "npm:@supabase/supabase-js@2";

// Domínio técnico do login por usuário (precisa ser igual a LOGIN_DOMAIN em src/lib/auth.tsx)
const LOGIN_DOMAIN = "alunos.ead.huminn.com.br";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Método não permitido" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  let serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  if (!serviceKey) {
    // Projetos com as chaves novas (sb_secret_...) expõem SUPABASE_SECRET_KEYS como JSON
    try {
      serviceKey = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") ?? "{}").default ?? "";
    } catch {
      serviceKey = "";
    }
  }
  if (!serviceKey) return json({ error: "Função sem chave de serviço configurada" }, 500);
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  // 1) Quem está chamando?
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "Faça login novamente" }, 401);
  const { data: userData, error: userError } = await admin.auth.getUser(token);
  if (userError || !userData.user) return json({ error: "Faça login novamente" }, 401);

  // 2) É admin?
  const { data: profile } = await admin.from("profiles").select("role").eq("id", userData.user.id).single();
  if (profile?.role !== "admin") return json({ error: "Apenas professores podem criar contas" }, 403);

  // 3) Valida os dados
  let body: {
    action?: string;
    userId?: string;
    name?: string;
    username?: string;
    email?: string;
    password?: string;
    role?: string;
  };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Dados inválidos" }, 400);
  }

  // Ação: o professor define uma nova senha para uma conta existente
  if (body.action === "set_password") {
    const userId = body.userId ?? "";
    const newPassword = body.password ?? "";
    if (!/^[0-9a-f-]{36}$/i.test(userId)) return json({ error: "Usuário inválido" }, 400);
    if (newPassword.length < 8) return json({ error: "A senha precisa ter pelo menos 8 caracteres" }, 400);
    const { error: updError } = await admin.auth.admin.updateUserById(userId, {
      password: newPassword,
      email_confirm: true,
    });
    if (updError) return json({ error: updError.message || "Não foi possível redefinir a senha" }, 400);
    return json({ ok: true });
  }
  const name = (body.name ?? "").trim();
  const username = (body.username ?? "").trim().toLowerCase();
  const contactEmail = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";
  const role = body.role === "admin" ? "admin" : "student";
  if (!name) return json({ error: "Informe o nome" }, 400);
  if (!/^[a-z0-9._-]{3,30}$/.test(username)) {
    return json({ error: "Usuário deve ter de 3 a 30 caracteres: letras minúsculas, números, ponto, hífen ou _" }, 400);
  }
  if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) return json({ error: "E-mail inválido" }, 400);
  if (password.length < 8) return json({ error: "A senha precisa ter pelo menos 8 caracteres" }, 400);

  const { data: taken } = await admin.from("profiles").select("id").eq("username", username).maybeSingle();
  if (taken) return json({ error: "Este usuário já está em uso" }, 409);

  // 4) Cria a conta já confirmada. O login é pelo usuário: o e-mail técnico é derivado dele
  //    e nunca recebe mensagens (o envio de e-mails está desligado).
  const loginEmail = `${username}@${LOGIN_DOMAIN}`;
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: loginEmail,
    password,
    email_confirm: true,
    user_metadata: { name, username, contact_email: contactEmail || null },
  });
  if (createError || !created.user) {
    const msg = createError?.message ?? "";
    if (/already|registered|exists/i.test(msg)) return json({ error: "Este usuário já está em uso" }, 409);
    return json({ error: msg || "Não foi possível criar a conta" }, 400);
  }

  // O perfil é criado pelo gatilho do banco; aqui ajustamos nome, usuário, e-mail de contato e papel.
  const { error: profileError } = await admin
    .from("profiles")
    .update({ name, username, contact_email: contactEmail || null, role })
    .eq("id", created.user.id);
  if (profileError) {
    await admin.auth.admin.deleteUser(created.user.id);
    return json({ error: "Não foi possível salvar o perfil: " + profileError.message }, 400);
  }

  return json({ id: created.user.id, username, name, role });
});
