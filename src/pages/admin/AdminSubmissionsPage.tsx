import { useState } from "react";
import { CheckCircle2, Clock, Download, Loader2, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { EmptyState, PageError, PageLoading } from "@/components/PageState";
import { getSubmissionFileUrl, useAdminSubmissions, useGradeSubmission, type AdminSubmission } from "@/lib/api";
import { cn } from "@/lib/utils";

export function StatusBadge({ status }: { status: AdminSubmission["status"] }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold",
        status === "pending" ? "bg-xp/10 text-xp" : "bg-primary/10 text-primary",
      )}
    >
      {status === "pending" ? <><Clock className="h-3 w-3" /> Pendente</> : <><CheckCircle2 className="h-3 w-3" /> Avaliado</>}
    </span>
  );
}

export async function openSubmissionFile(path: string) {
  try {
    window.open(await getSubmissionFileUrl(path), "_blank", "noopener");
  } catch (e) {
    toast.error((e as Error).message);
  }
}

const AdminSubmissionsPage = () => {
  const subs = useAdminSubmissions();
  const grade = useGradeSubmission();
  const [filter, setFilter] = useState<"pending" | "all">("pending");
  const [selected, setSelected] = useState<AdminSubmission | null>(null);
  const [score, setScore] = useState("");
  const [feedback, setFeedback] = useState("");

  if (subs.isLoading) return <PageLoading />;
  if (subs.error) return <PageError error={subs.error} />;
  const all = subs.data ?? [];
  const list = filter === "pending" ? all.filter((s) => s.status === "pending") : all;

  const open = (s: AdminSubmission) => {
    setSelected(s);
    setScore(s.grade != null ? String(s.grade) : "");
    setFeedback(s.feedback ?? "");
  };

  const save = () => {
    const n = Number(score);
    if (score === "" || Number.isNaN(n) || n < 0 || n > 100) return toast.error("A nota deve ser de 0 a 100.");
    grade.mutate(
      { id: selected!.id, grade: n, feedback },
      {
        onSuccess: () => {
          toast.success("Correção salva");
          setSelected(null);
        },
        onError: (e) => toast.error(e.message),
      },
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Submissões 📝</h1>
        <p className="text-muted-foreground mt-1">Corrija as tarefas, dê nota e deixe um feedback para o aluno</p>
      </div>

      <div className="flex gap-2">
        {(["pending", "all"] as const).map((f) => (
          <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} className="rounded-full" onClick={() => setFilter(f)}>
            {f === "pending" ? `Pendentes (${all.filter((s) => s.status === "pending").length})` : `Todas (${all.length})`}
          </Button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState icon="🎉" title={filter === "pending" ? "Nenhuma entrega pendente" : "Nenhuma entrega ainda"} />
      ) : (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full min-w-[640px]">
            <thead className="bg-muted/50">
              <tr className="text-left text-xs font-medium text-muted-foreground">
                <th className="p-3">Aluno</th>
                <th className="p-3">Atividade</th>
                <th className="p-3">Data</th>
                <th className="p-3">Status</th>
                <th className="p-3">Nota</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id} className="border-t text-sm">
                  <td className="p-3 font-medium">{s.student?.name ?? "—"}</td>
                  <td className="p-3">
                    {s.lessons?.title ?? "—"}
                    <p className="text-xs text-muted-foreground">{s.lessons?.modules?.courses?.title}</p>
                  </td>
                  <td className="p-3 text-muted-foreground">{new Date(s.submitted_at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</td>
                  <td className="p-3"><StatusBadge status={s.status} /></td>
                  <td className="p-3 font-bold">{s.grade ?? "—"}</td>
                  <td className="p-3 text-right">
                    <Button size="sm" variant={s.status === "pending" ? "default" : "outline"} className="h-8 rounded-lg" onClick={() => open(s)}>
                      <MessageSquare className="mr-1 h-3.5 w-3.5" /> {s.status === "pending" ? "Avaliar" : "Ver"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="sm:max-w-lg">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle>{selected.student?.name} — {selected.lessons?.title}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                {selected.lessons?.task_prompt && (
                  <div className="rounded-xl bg-muted p-3 text-sm">
                    <p className="text-xs font-bold text-muted-foreground">Tarefa</p>
                    {selected.lessons.task_prompt}
                  </div>
                )}
                <div>
                  <p className="text-xs font-bold text-muted-foreground mb-1">Resposta do aluno</p>
                  <p className="whitespace-pre-wrap rounded-xl border p-3 text-sm">{selected.text_answer || <span className="text-muted-foreground">(sem texto)</span>}</p>
                </div>
                {selected.file_path && (
                  <Button variant="outline" className="w-full rounded-xl" onClick={() => openSubmissionFile(selected.file_path!)}>
                    <Download className="mr-2 h-4 w-4" /> Abrir arquivo enviado
                  </Button>
                )}
                <div className="grid grid-cols-[120px_1fr] gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="g-score">Nota (0–100)</Label>
                    <Input id="g-score" type="number" min={0} max={100} value={score} onChange={(e) => setScore(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="g-fb">Feedback</Label>
                    <Textarea id="g-fb" rows={3} value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="O que ficou bom e o que melhorar" />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => setSelected(null)}>Fechar</Button>
                <Button onClick={save} disabled={grade.isPending}>
                  {grade.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Salvar correção
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminSubmissionsPage;
