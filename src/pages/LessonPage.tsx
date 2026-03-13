import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { courses } from "@/data/mockData";
import { ArrowLeft, Play, FileText, Upload, CheckCircle2, Send, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { XpPopAnimation } from "@/components/XpPopAnimation";

const LessonPage = () => {
  const { id } = useParams();
  const allLessons = courses.flatMap((c) => c.modules.flatMap((m) => m.lessons));
  const lesson = allLessons.find((l) => l.id === id);
  const [submitted, setSubmitted] = useState(false);
  const [showXp, setShowXp] = useState(false);
  const [answer, setAnswer] = useState("");
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  if (!lesson) return (
    <div className="text-center py-20">
      <p className="text-muted-foreground">Aula não encontrada</p>
      <Link to="/courses"><Button variant="ghost" className="mt-4">Voltar</Button></Link>
    </div>
  );

  const steps = [
    "Abra o aplicativo e crie um novo documento",
    "Configure as propriedades conforme indicado no vídeo",
    "Aplique as fórmulas e funções aprendidas",
    "Verifique os resultados e salve o arquivo"
  ];

  const handleSubmit = () => {
    setSubmitted(true);
    setShowXp(true);
  };

  const toggleStep = (i: number) => {
    setCompletedSteps(prev =>
      prev.includes(i) ? prev.filter(s => s !== i) : [...prev, i]
    );
  };

  const lessonIndex = allLessons.findIndex(l => l.id === id);
  const nextLesson = allLessons[lessonIndex + 1];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <XpPopAnimation xp={lesson.xpReward} show={showXp} onComplete={() => setShowXp(false)} />

      <Link to="/courses">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="mr-2 h-4 w-4" /> Voltar ao curso
        </Button>
      </Link>

      {/* Lesson header with progress */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className={cn(
          "rounded-full px-3 py-1 text-xs font-bold",
          lesson.type === 'exam' ? "bg-accent/10 text-accent" : lesson.type === 'quiz' ? "bg-xp/10 text-xp" : "bg-primary/10 text-primary"
        )}>
          {lesson.type === 'exam' ? '📝 Prova' : lesson.type === 'quiz' ? '❓ Quiz' : '📖 Aula'}
        </span>
        <span className="text-sm text-muted-foreground">{lesson.duration}</span>
        <motion.span
          className="rounded-full bg-gradient-to-r from-xp/20 to-xp/10 px-3 py-1 text-xs font-bold text-xp"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          ⚡ +{lesson.xpReward} XP
        </motion.span>
      </div>

      <h1 className="text-3xl font-bold">{lesson.title}</h1>
      <p className="text-muted-foreground">{lesson.description}</p>

      {/* Lesson progress bar */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-medium text-muted-foreground">Progresso da aula</span>
        <div className="flex-1 h-2.5 rounded-full bg-progress-track overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-primary to-success"
            animate={{ width: `${submitted ? 100 : (completedSteps.length / steps.length) * 75}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <span className="text-xs font-bold text-primary">
          {submitted ? '100%' : `${Math.round((completedSteps.length / steps.length) * 75)}%`}
        </span>
      </div>

      <div className="grid lg:grid-cols-[1fr_350px] gap-8">
        {/* Main content */}
        <div className="space-y-6">
          {/* Video Player */}
          <motion.div
            className="aspect-video rounded-2xl bg-gradient-to-br from-foreground/5 to-foreground/10 border-2 border-border flex items-center justify-center relative overflow-hidden group cursor-pointer"
            whileHover={{ borderColor: 'hsl(var(--primary) / 0.3)' }}
          >
            <motion.div
              className="absolute inset-0 bg-gradient-to-t from-foreground/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"
            />
            <div className="text-center relative z-10">
              <motion.div
                className="flex h-20 w-20 mx-auto items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/70 mb-3 shadow-xl shadow-primary/20"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <Play className="h-10 w-10 text-primary-foreground ml-1" />
              </motion.div>
              <p className="font-display font-bold text-lg">Vídeo Aula</p>
              <p className="text-sm text-muted-foreground">{lesson.title}</p>
            </div>
          </motion.div>

          {/* Step by step tutorial with checkable steps */}
          <div className="rounded-2xl border-2 bg-card p-6 space-y-4">
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" /> Tutorial Passo a Passo
            </h2>
            <div className="space-y-3">
              {steps.map((step, i) => {
                const done = completedSteps.includes(i);
                return (
                  <motion.div
                    key={i}
                    className={cn(
                      "flex items-start gap-3 rounded-xl p-3 cursor-pointer transition-all border",
                      done ? "bg-primary/5 border-primary/20" : "bg-transparent border-transparent hover:bg-muted/50"
                    )}
                    onClick={() => toggleStep(i)}
                    whileTap={{ scale: 0.98 }}
                  >
                    <motion.div
                      className={cn(
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all",
                        done ? "bg-primary text-primary-foreground" : "bg-primary/10 text-primary"
                      )}
                      animate={done ? { scale: [1, 1.2, 1] } : {}}
                    >
                      {done ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                    </motion.div>
                    <p className={cn("text-sm pt-1", done && "line-through text-muted-foreground")}>{step}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* PDF Download */}
          <div className="rounded-2xl border-2 bg-card p-5">
            <h3 className="font-display font-bold mb-3">📄 Material de Apoio</h3>
            <Button variant="outline" className="w-full justify-start gap-2 rounded-xl hover:border-primary/30 transition-all">
              <FileText className="h-4 w-4" />
              Baixar PDF do Exercício
            </Button>
          </div>

          {/* Task Submission */}
          <div className="rounded-2xl border-2 bg-card p-5 space-y-4">
            <h3 className="font-display font-bold">📝 Enviar Tarefa</h3>

            {submitted ? (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center py-6"
              >
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 0.5 }}
                >
                  <CheckCircle2 className="h-16 w-16 text-primary mx-auto mb-3" />
                </motion.div>
                <p className="font-display text-xl font-bold text-primary">Tarefa Enviada! 🎉</p>
                <p className="text-sm text-muted-foreground mt-1">Aguardando avaliação do professor</p>
                <motion.div
                  className="mt-3 inline-flex items-center gap-1 rounded-full bg-xp/10 px-4 py-2 text-sm font-bold text-xp"
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  ⚡ +{lesson.xpReward} XP ganhos!
                </motion.div>

                {nextLesson && !nextLesson.locked && (
                  <motion.div
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="mt-4"
                  >
                    <Link to={`/lesson/${nextLesson.id}`}>
                      <Button className="rounded-xl font-display font-bold w-full">
                        Próxima Aula <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </Link>
                  </motion.div>
                )}
              </motion.div>
            ) : (
              <>
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Resposta em texto</label>
                  <textarea
                    className="w-full rounded-xl border-2 bg-background px-3 py-2 text-sm min-h-[100px] resize-none focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/30 transition-all"
                    placeholder="Digite sua resposta aqui..."
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                  />
                </div>

                <motion.div
                  className="rounded-xl border-2 border-dashed p-6 text-center hover:border-primary/40 hover:bg-primary/5 transition-all cursor-pointer"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm font-medium">Arraste ou clique para enviar</p>
                  <p className="text-xs text-muted-foreground mt-1">PDF, DOC, XLS, PNG até 10MB</p>
                </motion.div>

                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    className="w-full rounded-xl font-display font-bold text-base shadow-lg shadow-primary/20"
                    size="lg"
                    onClick={handleSubmit}
                  >
                    <Send className="mr-2 h-4 w-4" /> Enviar Tarefa
                  </Button>
                </motion.div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LessonPage;
