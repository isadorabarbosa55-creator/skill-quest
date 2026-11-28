import { Loader2, AlertTriangle } from "lucide-react";
import type { ReactNode } from "react";

export function PageLoading() {
  return (
    <div className="flex justify-center py-24">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  );
}

export function PageError({ error }: { error: unknown }) {
  return (
    <div className="mx-auto max-w-md rounded-2xl border-2 border-destructive/30 bg-destructive/5 p-6 text-center">
      <AlertTriangle className="mx-auto h-8 w-8 text-destructive" />
      <p className="mt-2 font-display font-bold">Não foi possível carregar</p>
      <p className="mt-1 text-sm text-muted-foreground">{(error as Error)?.message ?? "Erro desconhecido"}</p>
    </div>
  );
}

export function EmptyState({ icon, title, children }: { icon: string; title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border-2 border-dashed p-10 text-center">
      <div className="text-4xl">{icon}</div>
      <p className="mt-2 font-display text-lg font-bold">{title}</p>
      {children && <div className="mt-2 text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}
