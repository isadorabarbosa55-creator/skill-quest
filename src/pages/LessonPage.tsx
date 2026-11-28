import { useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, FileText, CheckCircle2, Send, ArrowRight, Lock, Loader2, Trophy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { XpPopAnimation } from "@/components/XpPopAnimation";
import { AchievementUnlockModal } from "@/components/AchievementUnlockModal";
import { VideoPlayer } from "@/components/VideoPlayer";
import { FileDrop } from "@/components/FileDrop";
import { PageError, PageLoading } from "@/components/PageState";
import { StatusBadge } from "@/pages/admin/AdminSubmissionsPage";
import { useAchievements, useCatalog, useCompleteLesson, useMySubmissions, useSubmitTask } from "@/lib/api";
import type { Achievement } from "@/lib/types";

// Mensagens do banco ainda falam em "aula"; na plataforma o termo é "atividade"
const toActivityWording = (msg: string) => msg.replace(/aula/g, "atividade").replace(/Aula/g, "Atividade");

const SUBMISSION_ACCEPT =
  ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg,text/plain";

const LessonPage = () => {
  const { id } = useParams();
  const catalog = useCatalog();
  const achievements = useAchievements();
  const submissions = useMySubmissions(id);
  const complete = useCompleteLesson();
  const submit = useSubmitTask();

  const [showXp, setShowXp] = useState(false);
  const [xpGained, setXpGained] = useState(0);
  const [unlocked, setUnlocked] = useState<Achievement | null>(null);
  const [answer, setAnswer] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);

  const info = useMemo(() => {
    if (!catalog.data || !id) return null;
    const row = catalog.data.lessons.get(id);
    const course = catalog.data.courses.find((c) => c.id === catalog.data!.lessonCourse.get(id));
    if (!row || !course) return null;
    const ordered = course.modules.flatMap((m) => m.lessons);
    const index = ordered.findIndex((l) => l.id === id);
    return { row, course, lesson: ordered[index], next: ordered[index + 1] };
  }, [catalog.data, id]);

  if (catalog.isLoading) return <PageLoading />;
  if (catalog.error) return <PageError error={catalog.error} />;
  if (!info)
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Atividade não encontrada</p>
        <Link to="/courses"><Button variant="ghost" className="mt-4">Voltar</Button></Link>
      </div>
    );

  const { row, course, lesson, next } = info;
  const steps = (row.tutorial ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
  const latest = submissions.data?.[0];
  const hasTask = !!row.task_prompt || row.requires_submission;
  const busy = complete.isPending || submit.isPending;

  if (lesson.locked) {
    return (
      <div className="max-w-md mx-auto text-center py-20 space-y-4">
        <Lock className="h-12 w-12 mx-auto text-muted-foreground" />
        <h1 className="text-2xl font-bold">Atividade bloqueada</h1>
        <p className="text-muted-foreground">Conclua a atividade anterior para liberar "{lesson.title}".</p>
        <Link to={`/courses/${course.id}`}><Button className="rounded-xl">Voltar ao curso</Button></Link>
      </div>
    );
  }

  const celebrate = (result: { xp_gained: number; achievements: string[] }) => {
    if (result.xp_gained > 0) {
      setXpGained(result.xp_gained);
      setShowXp(true);
    }
    const first = result.achievements[0];
    if (first) {
      const a = achievements.data?.find((x) => x.title === first);
      if (a) setTimeout(() => setUnlocked({ ...a, unlocked: true }), 1200);
    }
  };

  const finish = async () => {
    try {
      celebrate(await complete.mutateAsync(lesson.id));
    } catch (e) {
      toast.error(toActivityWording((e as Error).message));
    }
  };

  const sendTask = async () => {
    if (!answer.trim() && !file) return toast.error("Escreva uma resposta ou anexe um arquivo.");
    try {
      await submit.mutateAsync({ lessonId: lesson.id, text: answer, file });
      setAnswer("");
      setFile(null);
      toast.success("Tarefa enviada! O professor vai avaliar.");
      if (!lesson.completed) await finish();
    } catch (e) {
      toast.error(toActivityWording((e as Error).message));
    }
  };

  const progress = lesson.completed ? 100 : steps.length ? Math.round((checkedSteps.length / steps.length) * 75) : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <XpPopAnimation xp={xpGained} show={showXp} onComplete={() => setShowXp(false)} />
      <AchievementUnlockModal achievement={unlocked} show={!!unlocked} onClose={() => setUnlocked(null)} />

      <Link to={`/courses/${course.id}`}>
        <Button variant="ghost" size="sm"><ArrowLeft className="mr-2 h-4 w-4" /> {course.title}</Button>
      </Link>

      <div className="flex items-center gap-3 flex-wrap">
        <span className={cn(
          "rounded-full px-3 py-1 text-xs font-bold",
          lesson.type === "exam" ? "bg-accent/10 text-accent" : lesson.type === "quiz" ? "bg-xp/10 text-xp" : "bg-primary/10 text-primary",
        )}>
          {lesson.type === "exam" ? "📝 Prova" : lesson.type === "quiz" ? "❓ Quiz" : "📖 Atividade"}
        </span>
        {lesson.duration && <span className="text-sm text-muted-foreground">{lesson.duration}</span>}
        <span className="rounded-full bg-gradient-to-r from-xp/20 to-xp/10 px-3 py-1 text-xs font-bold text-xp">⚡ +{lesson.xpReward} XP</span>
        {lesson.completed && <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">✓ Concluída</span>}
      </div>

      <h1 className="text-3xl font-bold">{lesson.title}</h1>
      {lesson.description && <p className="text-muted-foreground">{lesson.description}</p>}

      <div className="flex items-center gap-3">
        <span className="text-xs font-medium text-muted-foreground">Progresso da atividade</span>
        <div className="flex-1 h-2.5 rounded-full bg-progress-track overflow-hidden">
          <motion.div className="h-full rounded-full bg-gradient-to-r from-primary to-success" animate={{ width: `${progress}%` }} transition={{ duration: 0.5 }} />
        </div>
        <span className="text-xs font-bold text-primary">{progress}%</span>
      </div>

      <div className="grid lg:grid-cols-[1fr_350px] gap-8">
        <div className="space-y-6">
          <VideoPlayer url={row.video_url} title={lesson.title} />

          {steps.length > 0 && (
            <div className="rounded-2xl border-2 bg-card p-6 space-y-4">
              <h2 className="font-display text-xl font-bold flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" /> Tutorial Passo a Passo
              </h2>
              <div className="space-y-3">
                {steps.map((step, i) => {
                  const done = checkedSteps.includes(i);
                  return (
                    <motion.button
                      type="button"
                      key={i}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-xl p-3 text-left transition-all border",
                        done ? "bg-primary/5 border-primary/20" : "bg-transparent border-transparent hover:bg-muted/50",
                      )}
                      onClick={() => setCheckedSteps((prev) => (prev.includes(i) ? prev.filter((s) => s !== i) : [...prev, i]))}
                      whileTap={{ scale: 0.98 }}
                    >
                      <span className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all",
                        done ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary",
                      )}>
                        {done ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                      </span>
                      <span className={cn("text-sm pt-1", done && "line-through text-muted-foreground")}>{step}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          {row.pdf_url && (
            <div className="rounded-2xl border-2 bg-card p-5">
              <h3 className="font-display font-bold mb-3">📄 Material de Apoio</h3>
              <a href={row.pdf_url} target="_blank" rel="noreferrer">
                <Button variant="outline" className="w-full justify-start gap-2 rounded-xl hover:border-primary/30">
                  <FileText className="h-4 w-4" /> Baixar PDF do Exercício
                </Button>
              </a>
            </div>
          )}

          {hasTask && (
            <div className="rounded-2xl border-2 bg-card p-5 space-y-4">
              <h3 className="font-display font-bold">📝 Tarefa {row.requires_submission && <span className="text-xs font-normal text-muted-foreground">(obrigatória)</span>}</h3>
              {row.task_prompt && <p className="whitespace-pre-wrap rounded-xl bg-muted/50 p-3 text-sm">{row.task_prompt}</p>}

              {latest && (
                <div className="space-y-2 rounded-xl border p-3 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Última entrega: {new Date(latest.submitted_at).toLocaleDateString("pt-BR")}</span>
                    <StatusBadge status={latest.status} />
                  </div>
                  {latest.grade != null && <p className="font-display font-bold text-accent">Nota: {Number(latest.grade)}/100</p>}
                  {latest.feedback && <p className="rounded-lg bg-primary/5 p-2"><b className="text-primary">Professor:</b> {latest.feedback}</p>}
                </div>
              )}

              <div>
                <label htmlFor="answer" className="text-sm font-medium mb-1.5 block">{latest ? "Enviar nova versão" : "Resposta em texto"}</label>
                <textarea
                  id="answer"
                  className="w-full rounded-xl border-2 bg-background px-3 py-2 text-sm min-h-[100px] resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/30 transition-all"
                  placeholder="Digite sua resposta aqui..."
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                />
              </div>
              <FileDrop accept={SUBMISSION_ACCEPT} maxMb={10} hint="PDF, DOC, XLS, PPT, PNG, JPG até 10MB" file={file} onChange={setFile} onError={(m) => toast.error(m)} disabled={busy} />
              <Button className="w-full rounded-xl font-display font-bold text-base shadow-lg shadow-primary/20" size="lg" onClick={sendTask} disabled={busy}>
                {submit.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />} Enviar Tarefa
              </Button>
            </div>
          )}

          <div className="rounded-2xl border-2 bg-card p-5 space-y-3">
            {lesson.completed ? (
              <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center space-y-3">
                <CheckCircle2 className="h-14 w-14 text-primary mx-auto" />
                <p className="font-display text-xl font-bold text-primary">Atividade concluída! 🎉</p>
                {next ? (
                  <Link to={`/lesson/${next.id}`}>
                    <Button className="w-full rounded-xl font-display font-bold">Próxima atividade <ArrowRight className="ml-2 h-4 w-4" /></Button>
                  </Link>
                ) : (
                  <p className="flex items-center justify-center gap-2 text-sm font-bold text-accent"><Trophy className="h-4 w-4" /> Você terminou o curso!</p>
                )}
              </motion.div>
            ) : row.requires_submission ? (
              <p className="text-sm text-muted-foreground text-center">Envie a tarefa acima para concluir a atividade e ganhar <b className="text-xp">+{lesson.xpReward} XP</b>.</p>
            ) : (
              <Button size="lg" className="w-full rounded-xl font-display font-bold text-base" onClick={finish} disabled={busy}>
                {complete.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-5 w-5" />}
                Concluir atividade (+{lesson.xpReward} XP)
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LessonPage;
