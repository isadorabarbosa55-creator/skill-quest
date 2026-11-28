import { useEffect, useState, type FormEvent } from "react";
import { Copy, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/PasswordInput";
import { generatePassword } from "@/components/admin/CreateUserDialog";
import { useAdminSetPassword } from "@/lib/api";

interface Props {
  student: { id: string; name: string } | null;
  onClose: () => void;
}

/** Professor define uma nova senha provisória para o aluno. */
export function SetPasswordDialog({ student, onClose }: Props) {
  const setPassword = useAdminSetPassword();
  const [password, setPw] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!student) return;
    setPw(generatePassword());
    setDone(false);
  }, [student]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!student) return;
    try {
      await setPassword.mutateAsync({ userId: student.id, password });
      toast.success("Senha redefinida");
      setDone(true);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`Sua nova senha do EduQuest: ${password}\nEndereço: ${window.location.origin}`);
      toast.success("Nova senha copiada");
    } catch {
      toast.error("Não foi possível copiar. Copie manualmente.");
    }
  };

  return (
    <Dialog open={!!student} onOpenChange={(o) => !o && !setPassword.isPending && onClose()}>
      <DialogContent className="sm:max-w-md">
        {done ? (
          <>
            <DialogHeader>
              <DialogTitle>Senha redefinida ✅</DialogTitle>
              <DialogDescription>Envie a nova senha para {student?.name}. A senha antiga não funciona mais.</DialogDescription>
            </DialogHeader>
            <div className="rounded-xl border bg-muted/40 p-4 font-mono text-sm">
              <span className="text-muted-foreground">Nova senha:</span> {password}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={copy}><Copy className="mr-2 h-4 w-4" /> Copiar</Button>
              <Button onClick={onClose}>Concluir</Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Redefinir senha</DialogTitle>
              <DialogDescription>Defina uma nova senha para {student?.name}. A senha atual deixará de funcionar.</DialogDescription>
            </DialogHeader>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="sp-pw">Nova senha</Label>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <PasswordInput id="sp-pw" required minLength={8} value={password} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />
                  </div>
                  <Button type="button" variant="outline" size="icon" onClick={() => setPw(generatePassword())} title="Gerar outra senha" aria-label="Gerar outra senha">
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">Mínimo de 8 caracteres.</p>
              </div>
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={onClose} disabled={setPassword.isPending}>Cancelar</Button>
                <Button type="submit" disabled={setPassword.isPending}>
                  {setPassword.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Salvar nova senha
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
