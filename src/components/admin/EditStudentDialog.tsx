import { useEffect, useState, type FormEvent } from "react";
import { Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUpdateStudent } from "@/lib/api";

export interface EditableStudent {
  id: string;
  name: string;
  username: string | null;
  contact_email: string | null;
}

/** Professor edita nome e e-mail de contato de uma conta já criada. */
export function EditStudentDialog({ student, onClose }: { student: EditableStudent | null; onClose: () => void }) {
  const update = useUpdateStudent();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (!student) return;
    setName(student.name ?? "");
    setEmail(student.contact_email ?? "");
  }, [student]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!student) return;
    try {
      await update.mutateAsync({ id: student.id, name, contactEmail: email });
      toast.success("Dados do aluno atualizados");
      onClose();
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <Dialog open={!!student} onOpenChange={(o) => !o && !update.isPending && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Editar aluno</DialogTitle>
          <DialogDescription>
            {student?.username ? <>Usuário de login: <span className="font-mono text-primary">@{student.username}</span> (não muda)</> : "Conta com login por e-mail"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="es-name">Nome completo *</Label>
            <Input id="es-name" required value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="es-email">E-mail de contato <span className="font-normal text-muted-foreground">(opcional)</span></Label>
            <Input id="es-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" placeholder="aluno@email.com" />
            <p className="flex gap-1.5 text-xs text-muted-foreground">
              <Mail className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              Recebe a confirmação automática quando o aluno envia uma tarefa. Não é usado para entrar na plataforma.
            </p>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose} disabled={update.isPending}>Cancelar</Button>
            <Button type="submit" disabled={update.isPending}>
              {update.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Salvar
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
