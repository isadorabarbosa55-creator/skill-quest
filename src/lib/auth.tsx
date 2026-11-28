import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { ProfileRow } from "@/lib/types";

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: ProfileRow | null;
  isAdmin: boolean;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Domínio técnico do login por usuário (igual ao da Edge Function create-user). Nunca recebe e-mails. */
export const LOGIN_DOMAIN = "alunos.ead.huminn.com.br";

/** "maria.silva" → "maria.silva@alunos..."; e-mails completos são usados como estão. */
export function toLoginEmail(identifier: string) {
  const id = identifier.trim().toLowerCase();
  return id.includes("@") ? id : `${id}@${LOGIN_DOMAIN}`;
}

// Links de convite e de recuperação chegam com "type=invite" ou "type=recovery".
// Lido antes que o Supabase limpe a URL, para mandar a pessoa definir a senha.
let needsPassword =
  typeof window !== "undefined" && /type=(invite|recovery)/.test(window.location.hash + window.location.search);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setSessionLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((event, newSession) => {
      setSession(newSession);
      setSessionLoading(false);
      if (
        newSession &&
        (event === "PASSWORD_RECOVERY" || (needsPassword && (event === "SIGNED_IN" || event === "INITIAL_SESSION"))) &&
        window.location.pathname !== "/reset-password"
      ) {
        needsPassword = false;
        window.history.replaceState(null, "", "/reset-password");
        window.dispatchEvent(new PopStateEvent("popstate"));
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const user = session?.user ?? null;

  const profileQuery = useQuery({
    queryKey: ["profile", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", user!.id).single();
      if (error) throw error;
      return data as ProfileRow;
    },
  });

  const signOut = async () => {
    await supabase.auth.signOut();
    queryClient.clear();
  };

  const profile = profileQuery.data ?? null;

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        isAdmin: profile?.role === "admin",
        loading: sessionLoading || (!!user && profileQuery.isLoading),
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth precisa estar dentro de <AuthProvider>");
  return ctx;
}
