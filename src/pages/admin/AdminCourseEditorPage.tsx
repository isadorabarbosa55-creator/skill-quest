import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowDown, ArrowLeft, ArrowUp, Check, FileText, Pencil, Plus, Trash2, Video, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CourseFormDialog } from "@/components/admin/CourseFormDialog";
import { LessonFormDialog } from "@/components/admin/LessonFormDialog";
import { ConfirmDelete } from "@/components/admin/ConfirmDelete";
import { EmptyState, PageError, PageLoading } from "@/components/PageState";
import { useAdminCourses, useDeleteRow, useSaveRow, useSwapPositions } from "@/lib/api";
import { LESSON_TYPE_LABEL, type LessonRow } from "@/lib/types";
import { cn } from "@/lib/utils";

const nextPos = (items: { position: number }[]) => (items.length ? Math.max(...items.map((i) => i.position)) + 1 : 0);

const AdminCourseEditorPage = () => {
  const { id } = useParams();
  const courses = useAdminCourses();
  const saveModule = useSaveRow("modules");
  const deleteModule = useDeleteRow("modules");
  const deleteLesson = useDeleteRow("lessons");
  const swapModules = useSwapPositions("modules");
  const swapLessons = useSwapPositions("lessons");

  const [editingCourse, setEditingCourse] = useState(false);
  const [newModule, setNewModule] = useState("");
  const [renaming, setRenaming] = useState<{ id: string; title: string } | null>(null);
  const [lessonDialog, setLessonDialog] = useState<{ moduleId: string; lesson: LessonRow | null; next: number } | null>(null);

  if (courses.isLoading) return <PageLoading />;
  if (courses.error) return <PageError error={courses.error} />;
  const course = courses.data?.find((c) => c.id === id);
  if (!course) return <EmptyState icon="🔎" title="Curso não encontrado" />;

  const onError = (e: Error) => toast.error(e.message);

  const addModule = () => {
    if (!newModule.trim()) return;
    saveModule.mutate(
      { course_id: course.id, title: newModule.trim(), position: nextPos(course.modules) },
      { onSuccess: () => setNewModule(""), onError },
    );
  };

  const renameModule = () => {
    if (!renaming?.title.trim()) return;
    saveModule.mutate({ id: renaming.id, title: renaming.title.trim() }, { onSuccess: () => setRenaming(null), onError });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link to="/admin/courses">
        <Button variant="ghost" size="sm"><ArrowLeft className="mr-2 h-4 w-4" /> Todos os cursos</Button>
      </Link>

      {/* Cabeçalho do curso */}
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border-2 bg-card p-5">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-3xl">{course.icon ?? "📘"}</span>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-bold">{course.title}</h1>
          <p className="text-sm text-muted-foreground">{course.description || "Sem descrição"}</p>
          <p className="mt-1 text-xs font-bold">
            {course.published ? <span className="text-primary">● Publicado</span> : <span className="text-muted-foreground">○ Rascunho — alunos ainda não veem</span>}
            {course.skill_domains && <span className="text-muted-foreground"> · {course.skill_domains.icon} {course.skill_domains.name}</span>}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to={`/courses/${course.id}`}><Button variant="outline" className="rounded-xl">Ver como aluno</Button></Link>
          <Button className="rounded-xl" onClick={() => setEditingCourse(true)}><Pencil className="mr-2 h-4 w-4" /> Editar curso</Button>
        </div>
      </div>

      {/* Módulos */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-bold">Módulos e atividades</h2>

        {course.modules.length === 0 && (
          <EmptyState icon="🧩" title="Este curso ainda não tem módulos">Crie o primeiro módulo abaixo e depois adicione as atividades.</EmptyState>
        )}

        {course.modules.map((m, mi) => (
          <div key={m.id} className="rounded-2xl border bg-card">
            <div className="flex flex-wrap items-center gap-2 border-b p-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground">{mi + 1}</span>
              {renaming?.id === m.id ? (
                <div className="flex flex-1 gap-2">
                  <Input autoFocus value={renaming.title} onChange={(e) => setRenaming({ id: m.id, title: e.target.value })} onKeyDown={(e) => e.key === "Enter" && renameModule()} />
                  <Button size="icon" variant="ghost" onClick={renameModule} aria-label="Salvar nome"><Check className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => setRenaming(null)} aria-label="Cancelar"><X className="h-4 w-4" /></Button>
                </div>
              ) : (
                <h3 className="flex-1 font-display font-bold">{m.title}</h3>
              )}
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" disabled={mi === 0} onClick={() => swapModules.mutate([m, course.modules[mi - 1]], { onError })} aria-label="Mover módulo para cima"><ArrowUp className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" disabled={mi === course.modules.length - 1} onClick={() => swapModules.mutate([m, course.modules[mi + 1]], { onError })} aria-label="Mover módulo para baixo"><ArrowDown className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" onClick={() => setRenaming({ id: m.id, title: m.title })} aria-label="Renomear módulo"><Pencil className="h-4 w-4" /></Button>
                <ConfirmDelete
                  title={`Excluir o módulo "${m.title}"?`}
                  description={`As ${m.lessons.length} atividades deste módulo e as entregas dos alunos serão apagadas.`}
                  onConfirm={() => deleteModule.mutate(m.id, { onSuccess: () => toast.success("Módulo excluído"), onError })}
                  trigger={<Button size="icon" variant="ghost" className="text-destructive hover:text-destructive" aria-label="Excluir módulo"><Trash2 className="h-4 w-4" /></Button>}
                />
              </div>
            </div>

            <div className="divide-y">
              {m.lessons.map((l, li) => (
                <div key={l.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <span className={cn(
                    "rounded-full px-2 py-0.5 text-[10px] font-bold",
                    l.type === "exam" ? "bg-accent/10 text-accent" : l.type === "quiz" ? "bg-xp/10 text-xp" : "bg-primary/10 text-primary",
                  )}>
                    {LESSON_TYPE_LABEL[l.type]}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{l.title}</p>
                    <p className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                      <span className={cn("inline-flex items-center gap-1", l.video_url && "text-primary")}><Video className="h-3 w-3" /> {l.video_url ? "Com vídeo" : "Sem vídeo"}</span>
                      {l.pdf_url && <span className="inline-flex items-center gap-1 text-primary"><FileText className="h-3 w-3" /> PDF</span>}
                      {l.requires_submission && <span>📝 Exige entrega</span>}
                      <span className="font-bold text-xp">+{l.xp_reward} XP</span>
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" disabled={li === 0} onClick={() => swapLessons.mutate([l, m.lessons[li - 1]], { onError })} aria-label="Mover atividade para cima"><ArrowUp className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" disabled={li === m.lessons.length - 1} onClick={() => swapLessons.mutate([l, m.lessons[li + 1]], { onError })} aria-label="Mover atividade para baixo"><ArrowDown className="h-4 w-4" /></Button>
                    <Button size="sm" variant="outline" className="rounded-lg" onClick={() => setLessonDialog({ moduleId: m.id, lesson: l, next: 0 })}><Pencil className="mr-1 h-3.5 w-3.5" /> Editar</Button>
                    <ConfirmDelete
                      title={`Excluir a atividade "${l.title}"?`}
                      description="As entregas e o progresso dos alunos nesta atividade serão apagados."
                      onConfirm={() => deleteLesson.mutate(l.id, { onSuccess: () => toast.success("Atividade excluída"), onError })}
                      trigger={<Button size="icon" variant="ghost" className="text-destructive hover:text-destructive" aria-label="Excluir atividade"><Trash2 className="h-4 w-4" /></Button>}
                    />
                  </div>
                </div>
              ))}
              <div className="p-3">
                <Button variant="ghost" size="sm" className="w-full rounded-xl border-2 border-dashed" onClick={() => setLessonDialog({ moduleId: m.id, lesson: null, next: nextPos(m.lessons) })}>
                  <Plus className="mr-2 h-4 w-4" /> Adicionar atividade
                </Button>
              </div>
            </div>
          </div>
        ))}

        <div className="flex gap-2 rounded-2xl border-2 border-dashed p-4">
          <Input value={newModule} onChange={(e) => setNewModule(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addModule()} placeholder="Nome do novo módulo (ex.: Fundamentos)" />
          <Button onClick={addModule} disabled={!newModule.trim() || saveModule.isPending} className="rounded-xl"><Plus className="mr-2 h-4 w-4" /> Módulo</Button>
        </div>
      </div>

      <CourseFormDialog open={editingCourse} onOpenChange={setEditingCourse} course={course} />
      {lessonDialog && (
        <LessonFormDialog
          open
          onOpenChange={(o) => !o && setLessonDialog(null)}
          moduleId={lessonDialog.moduleId}
          lesson={lessonDialog.lesson}
          nextPosition={lessonDialog.next}
        />
      )}
    </div>
  );
};

export default AdminCourseEditorPage;
