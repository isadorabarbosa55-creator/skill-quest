import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CourseFormDialog } from "@/components/admin/CourseFormDialog";
import { ConfirmDelete } from "@/components/admin/ConfirmDelete";
import { EmptyState, PageError, PageLoading } from "@/components/PageState";
import { useAdminCourses, useDeleteRow } from "@/lib/api";

const AdminCoursesPage = () => {
  const courses = useAdminCourses();
  const remove = useDeleteRow("courses");
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);

  if (courses.isLoading) return <PageLoading />;
  if (courses.error) return <PageError error={courses.error} />;
  const list = courses.data ?? [];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Gerenciar Cursos 📚</h1>
          <p className="text-muted-foreground mt-1">Crie cursos, organize módulos e publique atividades com vídeo</p>
        </div>
        <Button onClick={() => setCreating(true)} className="rounded-xl font-bold">
          <Plus className="mr-2 h-4 w-4" /> Novo curso
        </Button>
      </div>

      {list.length === 0 ? (
        <EmptyState icon="📚" title="Nenhum curso ainda">Clique em "Novo curso" para começar.</EmptyState>
      ) : (
        <div className="space-y-3">
          {list.map((c) => {
            const lessons = c.modules.reduce((a, m) => a + m.lessons.length, 0);
            return (
              <div key={c.id} className="flex flex-wrap items-center gap-4 rounded-2xl border bg-card p-4">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-2xl">{c.icon ?? "📘"}</span>
                <div className="min-w-0 flex-1">
                  <Link to={`/admin/courses/${c.id}`} className="font-display font-bold hover:text-primary">{c.title}</Link>
                  <p className="text-sm text-muted-foreground">
                    {c.skill_domains?.name ?? "Sem área"} · {c.modules.length} {c.modules.length === 1 ? "módulo" : "módulos"} · {lessons} {lessons === 1 ? "atividade" : "atividades"}
                  </p>
                </div>
                <span
                  className={
                    c.published
                      ? "inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary"
                      : "inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-bold text-muted-foreground"
                  }
                >
                  {c.published ? <><Eye className="h-3 w-3" /> Publicado</> : <><EyeOff className="h-3 w-3" /> Rascunho</>}
                </span>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="rounded-xl" onClick={() => navigate(`/admin/courses/${c.id}`)}>
                    <Pencil className="mr-1 h-3.5 w-3.5" /> Editar
                  </Button>
                  <ConfirmDelete
                    title={`Excluir "${c.title}"?`}
                    description="Todos os módulos, atividades, entregas e progresso dos alunos neste curso serão apagados. Isso não pode ser desfeito."
                    onConfirm={() =>
                      remove.mutate(c.id, {
                        onSuccess: () => toast.success("Curso excluído"),
                        onError: (e) => toast.error(e.message),
                      })
                    }
                    trigger={
                      <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" aria-label="Excluir curso">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    }
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <CourseFormDialog
        open={creating}
        onOpenChange={setCreating}
        nextPosition={list.length ? Math.max(...list.map((c) => c.position)) + 1 : 0}
        onSaved={(c) => navigate(`/admin/courses/${c.id}`)}
      />
    </div>
  );
};

export default AdminCoursesPage;
