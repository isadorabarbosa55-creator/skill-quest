import { motion } from "framer-motion";
import { StatCard } from "@/components/StatCard";
import { XpProgressBar } from "@/components/XpProgressBar";
import { LearningPath } from "@/components/LearningPath";
import { AchievementBadge } from "@/components/AchievementBadge";
import { SkillCard } from "@/components/SkillCard";
import { studentProfile, achievements, courses, skillDomains } from "@/data/mockData";
import { ArrowRight, Flame } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const Dashboard = () => {
  const currentCourse = courses.find((c) => c.progress > 0 && c.progress < 100) || courses[0];
  const recentAchievements = achievements.filter((a) => a.unlocked).slice(0, 4);
  const nextLesson = currentCourse.modules
    .flatMap((m) => m.lessons)
    .find((l) => !l.completed && !l.locked);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Greeting */}
      <motion.div
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
      >
        <h1 className="text-3xl font-bold">
          Olá, {studentProfile.name.split(" ")[0]}! 👋
        </h1>
        <p className="text-muted-foreground mt-1">Continue sua jornada de aprendizado</p>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="🏆" label="Nível" value={studentProfile.level} subtitle={`${studentProfile.xp} XP total`} variant="level" />
        <StatCard icon="⚡" label="XP Atual" value={`${studentProfile.xp}`} subtitle="pontos de experiência" variant="xp" />
        <StatCard icon="🔥" label="Sequência" value={`${studentProfile.streak} dias`} subtitle="Continue assim!" variant="streak" />
        <StatCard icon="🎯" label="Precisão" value={`${studentProfile.accuracy}%`} subtitle={`${studentProfile.tasksCompleted} tarefas`} variant="accuracy" />
      </div>

      {/* XP Progress */}
      <XpProgressBar current={studentProfile.xp} max={studentProfile.xpToNextLevel} level={studentProfile.level} />

      {/* Streak banner */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex items-center gap-4 rounded-2xl border-2 border-streak/20 bg-streak/5 p-5"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-streak text-xp-foreground">
          <Flame className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <p className="font-display font-bold">🔥 Sequência de {studentProfile.streak} dias!</p>
          <p className="text-sm text-muted-foreground">Estude hoje para manter sua sequência ativa</p>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Current Course - Learning Path */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Curso Atual: {currentCourse.title}</h2>
            <Link to={`/courses/${currentCourse.id}`}>
              <Button variant="ghost" size="sm">
                Ver curso <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>

          {/* Next lesson CTA */}
          {nextLesson && (
            <motion.div
              whileHover={{ scale: 1.01 }}
              className="rounded-2xl border-2 border-primary bg-primary/5 p-5"
            >
              <Link to={`/lesson/${nextLesson.id}`} className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-primary uppercase tracking-wide">Próxima Aula</p>
                  <p className="font-display text-lg font-bold mt-1">{nextLesson.title}</p>
                  <p className="text-sm text-muted-foreground">{nextLesson.description}</p>
                </div>
                <Button size="lg" className="shrink-0 rounded-xl font-display font-bold">
                  Começar <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </motion.div>
          )}

          <LearningPath course={currentCourse} />
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Recent Achievements */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg font-bold">Conquistas</h3>
              <Link to="/achievements">
                <Button variant="ghost" size="sm">Ver todas</Button>
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {recentAchievements.map((a) => (
                <AchievementBadge key={a.id} achievement={a} size="sm" />
              ))}
            </div>
          </div>

          {/* Skills */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg font-bold">Habilidades</h3>
              <Link to="/skills">
                <Button variant="ghost" size="sm">Ver todas</Button>
              </Link>
            </div>
            <div className="space-y-3">
              {skillDomains.filter(s => s.progress > 0).map((s) => (
                <SkillCard key={s.id} name={s.name} icon={s.icon} progress={s.progress} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
