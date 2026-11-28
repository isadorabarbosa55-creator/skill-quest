import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import { StatCard } from "@/components/StatCard";
import { XpProgressBar } from "@/components/XpProgressBar";
import { LearningPath } from "@/components/LearningPath";
import { AchievementBadge } from "@/components/AchievementBadge";
import { SkillCard } from "@/components/SkillCard";
import { StreakCalendar } from "@/components/StreakCalendar";
import { AchievementUnlockModal } from "@/components/AchievementUnlockModal";
import { Button } from "@/components/ui/button";
import { EmptyState, PageError, PageLoading } from "@/components/PageState";
import { useAuth } from "@/lib/auth";
import { useAchievements, useCatalog, useMySubmissionHistory, useSkills } from "@/lib/api";
import { XP_PER_LEVEL, type Achievement } from "@/lib/types";

const Dashboard = () => {
  const { profile, isAdmin } = useAuth();
  const catalog = useCatalog();
  const achievements = useAchievements();
  const skills = useSkills();
  const history = useMySubmissionHistory();
  const [selected, setSelected] = useState<Achievement | null>(null);

  if (!profile || catalog.isLoading) return <PageLoading />;
  if (catalog.error) return <PageError error={catalog.error} />;

  const courses = catalog.data!.courses.filter((c) => c.modules.some((m) => m.lessons.length));
  if (isAdmin && courses.length === 0) return <Navigate to="/admin" replace />;

  const currentCourse = courses.find((c) => c.progress > 0 && c.progress < 100) ?? courses.find((c) => c.progress < 100) ?? courses[0];
  const nextLesson = currentCourse?.modules.flatMap((m) => m.lessons).find((l) => !l.completed && !l.locked);
  const recentAchievements = (achievements.data ?? []).filter((a) => a.unlocked).slice(0, 4);
  const graded = (history.data ?? []).filter((s) => s.grade != null);
  const average = graded.length ? Math.round(graded.reduce((a, s) => a + Number(s.grade), 0) / graded.length) : null;
  const firstName = (profile.name || "aluno").split(" ")[0];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <AchievementUnlockModal achievement={selected} show={!!selected} onClose={() => setSelected(null)} />

      <motion.div initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <h1 className="text-3xl font-bold">Olá, {firstName}! 👋</h1>
        <p className="text-muted-foreground mt-1">
          {profile.streak > 0 ? `Você está há ${profile.streak} dia(s) estudando sem parar. Não quebre a sequência! 🔥` : "Conclua uma atividade hoje para começar sua sequência 🔥"}
        </p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="🏆" label="Nível" value={profile.level} subtitle={`${XP_PER_LEVEL - (profile.xp % XP_PER_LEVEL)} XP para o próximo`} variant="level" delay={0} />
        <StatCard icon="⚡" label="XP Total" value={`${profile.xp}`} subtitle="pontos de experiência" variant="xp" delay={0.05} />
        <StatCard icon="🔥" label="Sequência" value={`${profile.streak} dias`} subtitle={profile.streak ? "Continue assim!" : "Comece hoje"} variant="streak" delay={0.1} />
        <StatCard icon="🎯" label="Média" value={average != null ? `${average}` : "—"} subtitle={`${graded.length} tarefa(s) avaliada(s)`} variant="accuracy" delay={0.15} />
      </div>

      <XpProgressBar current={profile.xp % XP_PER_LEVEL} max={XP_PER_LEVEL} level={profile.level} />

      {!currentCourse ? (
        <EmptyState icon="📚" title="Nenhum curso disponível ainda">Assim que o professor publicar um curso, ele aparece aqui.</EmptyState>
      ) : (
        <>
          {nextLesson && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              whileHover={{ scale: 1.01 }}
              className="rounded-2xl border-2 border-primary bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6 relative overflow-hidden"
            >
              <Link to={`/lesson/${nextLesson.id}`} className="flex flex-wrap items-center justify-between gap-4 relative">
                <div>
                  <p className="text-xs font-bold text-primary uppercase tracking-wider">▶ Próxima Atividade</p>
                  <p className="font-display text-xl font-bold mt-1">{nextLesson.title}</p>
                  <p className="text-sm text-muted-foreground">{nextLesson.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    {nextLesson.duration && <span className="text-xs text-muted-foreground">{nextLesson.duration}</span>}
                    <span className="rounded-full bg-xp/10 px-2 py-0.5 text-xs font-bold text-xp">+{nextLesson.xpReward} XP</span>
                  </div>
                </div>
                <Button size="lg" className="shrink-0 rounded-xl font-display font-bold shadow-lg shadow-primary/20 text-base px-6" tabIndex={-1}>
                  Começar <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </motion.div>
          )}

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold flex items-center gap-2"><span className="text-2xl">{currentCourse.icon}</span>{currentCourse.title}</h2>
                <Link to={`/courses/${currentCourse.id}`}><Button variant="ghost" size="sm">Ver curso <ArrowRight className="ml-1 h-4 w-4" /></Button></Link>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-2 rounded-full bg-progress-track overflow-hidden">
                  <motion.div className="h-full rounded-full bg-primary" initial={{ width: 0 }} animate={{ width: `${currentCourse.progress}%` }} transition={{ duration: 1 }} />
                </div>
                <span className="text-sm font-bold text-primary">{currentCourse.progress}%</span>
              </div>
              <LearningPath course={currentCourse} />
            </div>

            <div className="space-y-6">
              <StreakCalendar currentStreak={profile.streak} />

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display text-lg font-bold">🏅 Conquistas</h3>
                  <Link to="/achievements"><Button variant="ghost" size="sm">Ver todas</Button></Link>
                </div>
                {recentAchievements.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Conclua sua primeira atividade para desbloquear a primeira! 🎯</p>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {recentAchievements.map((a) => (
                      <AchievementBadge key={a.id} achievement={a} size="sm" onClick={() => setSelected(a)} />
                    ))}
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display text-lg font-bold">📊 Habilidades</h3>
                  <Link to="/skills"><Button variant="ghost" size="sm">Ver todas</Button></Link>
                </div>
                <div className="space-y-3">
                  {(skills.data ?? []).filter((s) => s.progress > 0).map((s) => (
                    <SkillCard key={s.id} name={s.name} icon={s.icon} progress={s.progress} />
                  ))}
                  {skills.data && skills.data.every((s) => s.progress === 0) && (
                    <p className="text-sm text-muted-foreground">Seu progresso por área aparece aqui.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
