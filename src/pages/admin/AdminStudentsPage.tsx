import { useState } from "react";
import { toast } from "sonner";
import { KeyRound, Mail, Pencil, Search, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CreateUserDialog } from "@/components/admin/CreateUserDialog";
import { EditStudentDialog, type EditableStudent } from "@/components/admin/EditStudentDialog";
import { SetPasswordDialog } from "@/components/admin/SetPasswordDialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EmptyState, PageError, PageLoading } from "@/components/PageState";
import { useAuth } from "@/lib/auth";
import { useSetRole, useStudents } from "@/lib/api";

const AdminStudentsPage = () => {
  const students = useStudents();
  const setRole = useSetRole();
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [resetting, setResetting] = useState<{ id: string; name: string } | null>(null);
  const [editing, setEditing] = useState<EditableStudent | null>(null);

  if (students.isLoading) return <PageLoading />;
  if (students.error) return <PageError error={students.error} />;
  const q = query.trim().toLowerCase();
  const list = (students.data ?? []).filter(
    (s) =>
      s.name.toLowerCase().includes(q) || (s.username ?? "").includes(q) || (s.contact_email ?? "").includes(q),
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Alunos 👥</h1>
          <p className="text-muted-foreground mt-1">
            Só professores criam contas. Aqui você cadastra alunos, acompanha o progresso e define quem é professor.
          </p>
        </div>
        <Button onClick={() => setCreating(true)} className="rounded-xl font-bold">
          <UserPlus className="mr-2 h-4 w-4" /> Nova conta
        </Button>
      </div>
      <CreateUserDialog open={creating} onOpenChange={setCreating} />
      <SetPasswordDialog student={resetting} onClose={() => setResetting(null)} />
      <EditStudentDialog student={editing} onClose={() => setEditing(null)} />

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nome, usuário ou e-mail" className="pl-9" />
      </div>

      {list.length === 0 ? (
        <EmptyState icon="👥" title="Nenhum usuário encontrado" />
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full min-w-[920px]">
            <thead className="bg-muted/50">
              <tr className="text-left text-xs font-medium text-muted-foreground">
                <th className="p-3">Nome</th>
                <th className="p-3">Nível / XP</th>
                <th className="p-3">Sequência</th>
                <th className="p-3">Atividades concluídas</th>
                <th className="p-3">Entregas</th>
                <th className="p-3">Papel</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id} className="border-t text-sm">
                  <td className="p-3 font-medium">
                    {s.name || "Sem nome"}
                    <p className="text-xs text-muted-foreground">
                      {s.username ? <span className="font-mono text-primary">@{s.username}</span> : "login por e-mail"}
                      {" · "}desde {new Date(s.created_at).toLocaleDateString("pt-BR")}
                    </p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Mail className="h-3 w-3" />
                      {s.contact_email ?? <span className="italic">sem e-mail (não recebe confirmação)</span>}
                    </p>
                  </td>
                  <td className="p-3">Nível {s.level} · <span className="font-bold text-xp">{s.xp} XP</span></td>
                  <td className="p-3">🔥 {s.streak}</td>
                  <td className="p-3">{s.lessons_done}</td>
                  <td className="p-3">{s.submissions}</td>
                  <td className="p-3">
                    <Select
                      value={s.role}
                      disabled={s.id === user?.id}
                      onValueChange={(role) =>
                        setRole.mutate(
                          { id: s.id, role: role as "student" | "admin" },
                          { onSuccess: () => toast.success("Papel atualizado"), onError: (e) => toast.error(e.message) },
                        )
                      }
                    >
                      <SelectTrigger className="h-8 w-[130px]"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="student">Aluno</SelectItem>
                        <SelectItem value="admin">Professor</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="p-3 text-right whitespace-nowrap space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 rounded-lg"
                      onClick={() => setEditing({ id: s.id, name: s.name, username: s.username, contact_email: s.contact_email })}
                    >
                      <Pencil className="mr-1 h-3.5 w-3.5" /> Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 rounded-lg"
                      onClick={() => setResetting({ id: s.id, name: s.name || "este usuário" })}
                    >
                      <KeyRound className="mr-1 h-3.5 w-3.5" /> Redefinir senha
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminStudentsPage;
