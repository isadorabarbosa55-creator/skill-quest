import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, PageError, PageLoading } from "@/components/PageState";
import { StatusBadge, openSubmissionFile } from "@/pages/admin/AdminSubmissionsPage";
import { useMySubmissionHistory } from "@/lib/api";

const HistoryPage = () => {
  const history = useMySubmissionHistory();
  if (history.isLoading) return <PageLoading />;
  if (history.error) return <PageError error={history.error} />;
  const list = history.data ?? [];
  const graded = list.filter((s) => s.grade != null);
  const average = graded.length ? Math.round(graded.reduce((a, s) => a + Number(s.grade), 0) / graded.length) : null;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Notas e Tarefas 📝</h1>
        <p className="text-muted-foreground mt-1">Tudo o que você entregou e o retorno do professor</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-2xl border bg-card p-5"><p className="font-display text-2xl font-bold">{list.length}</p><p className="text-sm text-muted-foreground">Entregas</p></div>
        <div className="rounded-2xl border bg-card p-5"><p className="font-display text-2xl font-bold">{graded.length}</p><p className="text-sm text-muted-foreground">Avaliadas</p></div>
        <div className="rounded-2xl border bg-card p-5"><p className="font-display text-2xl font-bold">{average ?? "—"}</p><p className="text-sm text-muted-foreground">Média</p></div>
      </div>

      {list.length === 0 ? (
        <EmptyState icon="📭" title="Você ainda não entregou nenhuma tarefa" />
      ) : (
        <div className="space-y-3">
          {list.map((s) => (
            <div key={s.id} className="rounded-2xl border bg-card p-5 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="font-display font-bold">{s.lessons?.title ?? "Atividade removida"}</p>
                  <p className="text-xs text-muted-foreground">
                    {s.lessons?.modules?.courses?.title} · enviado em {new Date(s.submitted_at).toLocaleDateString("pt-BR")}
                  </p>
                </div>
                <StatusBadge status={s.status} />
                {s.grade != null && <span className="rounded-full bg-accent/10 px-3 py-1 font-display font-bold text-accent">{Number(s.grade)}/100</span>}
              </div>
              {s.text_answer && <p className="whitespace-pre-wrap rounded-xl bg-muted/50 p-3 text-sm">{s.text_answer}</p>}
              {s.file_path && (
                <Button variant="outline" size="sm" className="rounded-xl" onClick={() => openSubmissionFile(s.file_path!)}>
                  <Download className="mr-2 h-4 w-4" /> Meu arquivo
                </Button>
              )}
              {s.feedback && (
                <div className="rounded-xl border-l-4 border-primary bg-primary/5 p-3 text-sm">
                  <p className="text-xs font-bold text-primary">Feedback do professor</p>
                  {s.feedback}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryPage;
