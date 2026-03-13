import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { courses } from "@/data/mockData";
import { ArrowLeft, Play, FileText, Upload, CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const LessonPage = () => {
  const { id } = useParams();
  const allLessons = courses.flatMap((c) => c.modules.flatMap((m) => m.lessons));
  const lesson = allLessons.find((l) => l.id === id);
  const [submitted, setSubmitted] = useState(false);
  const [answer, setAnswer] = useState("");

  if (!lesson) return (
    <div className="text-center py-20">
      <p className="text-muted-foreground">Aula não encontrada</p>
      <Link to="/courses"><Button variant="ghost" className="mt-4">Voltar</Button></Link>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <Link to="/courses">
        <Button variant="ghost" size="sm">
          <ArrowLeft className="mr-2 h-4 w-4" /> Voltar ao curso
        </Button>
      </Link>

      <div className="flex items-center gap-3">
        <span className={cn(
          "rounded-full px-3 py-1 text-xs font-bold",
          lesson.type === 'exam' ? "bg-accent/10 text-accent" : lesson.type === 'quiz' ? "bg-xp/10 text-xp" : "bg-primary/10 text-primary"
        )}>
          {lesson.type === 'exam' ? 'Prova' : lesson.type === 'quiz' ? 'Quiz' : 'Aula'}
        </span>
        <span className="text-sm text-muted-foreground">{lesson.duration}</span>
        <span className="rounded-full bg-xp/10 px-2 py-0.5 text-xs font-bold text-xp">+{lesson.xpReward} XP</span>
      </div>

      <h1 className="text-3xl font-bold">{lesson.title}</h1>
      <p className="text-muted-foreground">{lesson.description}</p>

      <div className="grid lg:grid-cols-[1fr_350px] gap-8">
        {/* Main content */}
        <div className="space-y-6">
          {/* Video Player Placeholder */}
          <div className="aspect-video rounded-2xl bg-foreground/5 border flex items-center justify-center">
            <div className="text-center">
              <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-full bg-primary/10 mb-3">
                <Play className="h-8 w-8 text-primary" />
              </div>
              <p className="font-display font-bold">Vídeo Aula</p>
              <p className="text-sm text-muted-foreground">{lesson.title}</p>
            </div>
          </div>

          {/* Step by step tutorial */}
          <div className="rounded-2xl border bg-card p-6 space-y-4">
            <h2 className="font-display text-xl font-bold flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" /> Tutorial Passo a Passo
            </h2>
            <div className="space-y-3">
              {[
                "Abra o aplicativo e crie um novo documento",
                "Configure as propriedades conforme indicado no vídeo",
                "Aplique as fórmulas e funções aprendidas",
                "Verifique os resultados e salve o arquivo"
              ].map((step, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {i + 1}
                  </div>
                  <p className="text-sm pt-1">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* PDF Download */}
          <div className="rounded-2xl border bg-card p-5">
            <h3 className="font-display font-bold mb-3">📄 Material de Apoio</h3>
            <Button variant="outline" className="w-full justify-start gap-2 rounded-xl">
              <FileText className="h-4 w-4" />
              Baixar PDF do Exercício
            </Button>
          </div>

          {/* Task Submission */}
          <div className="rounded-2xl border bg-card p-5 space-y-4">
            <h3 className="font-display font-bold">📝 Enviar Tarefa</h3>

            {submitted ? (
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center py-6"
              >
                <CheckCircle2 className="h-12 w-12 text-primary mx-auto mb-3" />
                <p className="font-display font-bold text-primary">Tarefa Enviada!</p>
                <p className="text-sm text-muted-foreground mt-1">Aguardando avaliação do professor</p>
              </motion.div>
            ) : (
              <>
                {/* Text answer */}
                <div>
                  <label className="text-sm font-medium mb-1.5 block">Resposta em texto</label>
                  <textarea
                    className="w-full rounded-xl border bg-background px-3 py-2 text-sm min-h-[100px] resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                    placeholder="Digite sua resposta aqui..."
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                  />
                </div>

                {/* File upload */}
                <div className="rounded-xl border-2 border-dashed p-6 text-center hover:border-primary/40 transition-colors cursor-pointer">
                  <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm font-medium">Arraste um arquivo ou clique para enviar</p>
                  <p className="text-xs text-muted-foreground mt-1">PDF, DOC, XLS, PNG até 10MB</p>
                </div>

                <Button
                  className="w-full rounded-xl font-display font-bold"
                  size="lg"
                  onClick={() => setSubmitted(true)}
                >
                  <Send className="mr-2 h-4 w-4" /> Enviar Tarefa
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LessonPage;
