import { useEffect, useState, type FormEvent } from "react";
import { Copy, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PasswordInput } from "@/components/PasswordInput";
import { useCreateUser } from "@/lib/api";

/** Senha provisória legível (sem caracteres parecidos como 0/O, 1/l). */
export function generatePassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint32Array(10));
  return Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

/** "Maria da Silva" → "maria.silva" */
function suggestUsername(fullName: string) {
  const parts = fullName
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter((p) => p && !["da", "de", "do", "das", "dos", "e"].includes(p));
  if (parts.length === 0) return "";
  const base = parts.length > 1 ? `${parts[0]}.${parts[parts.length - 1]}` : parts[0];
  return base.slice(0, 30);
}

const USERNAME_RE = /^[a-z0-9._-]{3,30}$/;

export function CreateUserDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const create = useCreateUser();
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [usernameTouched, setUsernameTouched] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"student" | "admin">("student");
  const [done, setDone] = useState<{ username: string; password: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    setName("");
    setUsername("");
    setUsernameTouched(false);
    setEmail("");
    setPassword(generatePassword());
    setRole("student");
    setDone(null);
  }, [open]);

  const onNameChange = (value: string) => {
    setName(value);
    if (!usernameTouched) setUsername(suggestUsername(value));
  };

  const usernameInvalid = username !== "" && !USERNAME_RE.test(username);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!USERNAME_RE.test(username)) {
      return toast.error("Usuário deve ter de 3 a 30 caracteres: letras minúsculas, números, ponto, hífen ou _");
    }
    try {
      await create.mutateAsync({ name: name.trim(), username, email: email.trim() || undefined, password, role });
      toast.success(role === "admin" ? "Professor criado" : "Aluno criado");
      setDone({ username, password });
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const copyAccess = async () => {
    if (!done) return;
    const text = `Acesso ao EduQuest\nEndereço: ${window.location.origin}\nUsuário: ${done.username}\nSenha: ${done.password}`;
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Dados de acesso copiados");
    } catch {
      toast.error("Não foi possível copiar. Copie manualmente.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !create.isPending && onOpenChange(o)}>
      <DialogContent className="sm:max-w-md">
        {done ? (
          <>
            <DialogHeader>
              <DialogTitle>Conta criada ✅</DialogTitle>
              <DialogDescription>A conta já está ativa. Envie estes dados para a pessoa entrar.</DialogDescription>
            </DialogHeader>
            <div className="space-y-2 rounded-xl border bg-muted/40 p-4 font-mono text-sm">
              <p><span className="text-muted-foreground">Usuário:</span> {done.username}</p>
              <p><span className="text-muted-foreground">Senha:</span> {done.password}</p>
            </div>
            <p className="text-xs text-muted-foreground">
              Esta senha não será mostrada de novo. Se a pessoa esquecer, use "Redefinir senha" na lista de alunos.
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={copyAccess}><Copy className="mr-2 h-4 w-4" /> Copiar acesso</Button>
              <Button onClick={() => onOpenChange(false)}>Concluir</Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Nova conta</DialogTitle>
              <DialogDescription>O aluno entra com usuário e senha. A conta já nasce ativa.</DialogDescription>
            </DialogHeader>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="u-name">Nome completo *</Label>
                <Input id="u-name" required value={name} onChange={(e) => onNameChange(e.target.value)} autoComplete="off" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="u-username">Usuário (login) *</Label>
                <Input
                  id="u-username"
                  required
                  value={username}
                  onChange={(e) => {
                    setUsernameTouched(true);
                    setUsername(e.target.value.toLowerCase().replace(/\s+/g, ""));
                  }}
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="maria.silva"
                />
                <p className={usernameInvalid ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>
                  3 a 30 caracteres: letras minúsculas, números, ponto, hífen ou _
                </p>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="u-email">E-mail <span className="font-normal text-muted-foreground">(opcional)</span></Label>
                <Input id="u-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="u-pw">Senha provisória *</Label>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <PasswordInput id="u-pw" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
                  </div>
                  <Button type="button" variant="outline" size="icon" onClick={() => setPassword(generatePassword())} title="Gerar outra senha" aria-label="Gerar outra senha">
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">Mínimo de 8 caracteres. Já geramos uma aleatória para você.</p>
              </div>
              <div className="space-y-1.5">
                <Label>Tipo de conta</Label>
                <Select value={role} onValueChange={(v) => setRole(v as "student" | "admin")}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">Aluno</SelectItem>
                    <SelectItem value="admin">Professor / Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={create.isPending}>Cancelar</Button>
                <Button type="submit" disabled={create.isPending}>
                  {create.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Criar conta
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
