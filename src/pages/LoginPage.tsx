import { useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toLoginEmail, useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PasswordInput } from "@/components/PasswordInput";

function translateAuthError(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Usuário ou senha incorretos.";
  if (m.includes("email not confirmed")) return "Sua conta ainda não foi confirmada. Fale com o professor.";
  if (m.includes("rate limit") || m.includes("too many")) return "Muitas tentativas. Aguarde alguns minutos e tente de novo.";
  if (m.includes("invalid email") || m.includes("unable to validate email")) return "Usuário inválido.";
  return message;
}

const LoginPage = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!loading && user) return <Navigate to={from} replace />;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: toLoginEmail(email), password });
      if (error) throw error;
      navigate(from, { replace: true });
    } catch (err) {
      setError(translateAuthError((err as Error).message));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Lado da marca */}
      <div className="hidden lg:flex flex-1 flex-col justify-between bg-gradient-to-br from-primary/90 via-primary to-accent p-12 text-primary-foreground relative overflow-hidden">
        <motion.div
          className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl"
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 6, repeat: Infinity }}
        />
        <div className="flex items-center gap-3 relative">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 font-display text-xl font-black">E</div>
          <span className="font-display text-2xl font-black">EduQuest</span>
        </div>
        <div className="relative space-y-6">
          <h1 className="font-display text-5xl font-black leading-tight">
            Aprenda no seu ritmo.<br />Suba de nível a cada atividade.
          </h1>
          <div className="flex flex-wrap gap-3 text-sm font-bold">
            {["⚡ Ganhe XP", "🔥 Mantenha a sequência", "🏆 Desbloqueie conquistas"].map((t) => (
              <span key={t} className="rounded-full bg-white/15 px-4 py-2 backdrop-blur">{t}</span>
            ))}
          </div>
        </div>
        <p className="relative text-sm opacity-80">Plataforma de ensino gamificada</p>
      </div>

      {/* Formulário */}
      <div className="flex-1 flex flex-col">
        <div className="flex justify-end p-4">
          <ThemeToggle />
        </div>
        <div className="flex-1 flex items-center justify-center px-4 pb-12">
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-full max-w-sm space-y-6">
            <div className="lg:hidden flex items-center gap-3 justify-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary font-display text-xl font-black text-primary-foreground">E</div>
              <span className="font-display text-2xl font-black">EduQuest</span>
            </div>

            <div className="text-center space-y-1">
              <h2 className="text-3xl font-black">Bem-vindo de volta! 👋</h2>
              <p className="text-sm text-muted-foreground">Entre para continuar sua jornada</p>
            </div>

            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Usuário</Label>
                <Input
                  id="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="seu.usuario"
                  className="h-11 rounded-xl"
                />
                <p className="text-xs text-muted-foreground">Professores também podem entrar com o e-mail.</p>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Senha</Label>
                <PasswordInput
                  id="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  className="h-11 rounded-xl"
                />
              </div>

              {error && <p className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}

              <Button type="submit" size="lg" disabled={busy} className="w-full rounded-xl font-display font-bold text-base shadow-lg shadow-primary/20">
                {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Entrar
              </Button>
            </form>

            <p className="text-center text-xs text-muted-foreground">
              Não tem acesso ou esqueceu a senha? Fale com o seu professor.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
