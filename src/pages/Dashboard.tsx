import { useState } from "react";
import { motion } from "framer-motion";
import { StatCard } from "@/components/StatCard";
import { XpProgressBar } from "@/components/XpProgressBar";
import { LearningPath } from "@/components/LearningPath";
import { AchievementBadge } from "@/components/AchievementBadge";
import { SkillCard } from "@/components/SkillCard";
import { StreakCalendar } from "@/components/StreakCalendar";
import { AchievementUnlockModal } from "@/components/AchievementUnlockModal";
import { studentProfile, achievements, courses, skillDomains, type Achievement } from "@/data/mockData";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const Dashboard = () => {
  const currentCourse = courses.find((c) => c.progress > 0 && c.progress < 100) || courses[0];
  const recentAchievements = achievements.filter((a) => a.unlocked).slice(0, 4);
  const nextLesson = currentCourse.modules
    .flatMap((m) => m.lessons)
    .find((l) => !l.completed && !l.locked);

  const [showAchievement, setShowAchievement] = useState(false);
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);

  const handleAchievementClick = (a: Achievement) => {
    setSelectedAchievement(a);
    setShowAchievement(true);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <AchievementUnlockModal
        achievement={selectedAchievement}
        show={showAchievement}
        onClose={() => setShowAchievement(false)}
      />

      {/* Greeting */}
      <motion.div
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold">
            Olá, {studentProfile.name.split(" ")[0]}! 👋
          </h1>
          <p className="text-muted-foreground mt-1">Continue sua jornada de aprendizado</p>
        </div>
        <motion.div
          className="flex items-center gap-2 rounded-full bg-gradient-to-r from-accent/10 to-xp/10 border border-accent/20 px-4 py-2"
          animate={{ scale: [1, 1.02, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <span className="text-lg">⚡</span>
          <span className="font-display text-sm font-bold text-accent">{studentProfile.xp} XP</span>
        </motion.div>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="🏆" label="Nível" value={studentProfile.level} subtitle={`${studentProfile.xp} XP total`} variant="level" delay={0} />
        <StatCard icon="⚡" label="XP Atual" value={`${studentProfile.xp}`} subtitle="pontos de experiência" variant="xp" delay={0.05} />
        <StatCard icon="🔥" label="Sequência" value={`${studentProfile.streak} dias`} subtitle="Continue assim!" variant="streak" delay={0.1} />
        <StatCard icon="🎯" label="Precisão" value={`${studentProfile.accuracy}%`} subtitle={`${studentProfile.tasksCompleted} tarefas`} variant="accuracy" delay={0.15} />
      </div>

      {/* XP Progress */}
      <XpProgressBar current={studentProfile.xp} max={studentProfile.xpToNextLevel} level={studentProfile.level} />

      {/* Next lesson CTA - PROMINENT */}
      {nextLesson && (
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
          whileHover={{ scale: 1.01 }}
          className="rounded-2xl border-2 border-primary bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-6 relative overflow-hidden"
        >
          <motion.div
            className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/10 blur-3xl"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
          />
          <Link to={`/lesson/${nextLesson.id}`} className="flex items-center justify-between relative">
            <div>
              <motion.p
                className="text-xs font-bold text-primary uppercase tracking-wider"
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                ▶ Próxima Aula
              </motion.p>
              <p className="font-display text-xl font-bold mt-1">{nextLesson.title}</p>
              <p className="text-sm text-muted-foreground">{nextLesson.description}</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs text-muted-foreground">{nextLesson.duration}</span>
                <span className="rounded-full bg-xp/10 px-2 py-0.5 text-xs font-bold text-xp">+{nextLesson.xpReward} XP</span>
              </div>
            </div>
            <Button size="lg" className="shrink-0 rounded-xl font-display font-bold shadow-lg shadow-primary/20 text-base px-6">
              Começar <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </motion.div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Current Course - Learning Path */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <span className="text-2xl">{currentCourse.icon}</span>
              {currentCourse.title}
            </h2>
            <Link to={`/courses/${currentCourse.id}`}>
              <Button variant="ghost" size="sm">
                Ver curso <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>

          {/* Course progress mini bar */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 rounded-full bg-progress-track overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-primary"
                initial={{ width: 0 }}
                animate={{ width: `${currentCourse.progress}%` }}
                transition={{ duration: 1 }}
              />
            </div>
            <span className="text-sm font-bold text-primary">{currentCourse.progress}%</span>
          </div>

          <LearningPath course={currentCourse} />
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Streak Calendar */}
          <StreakCalendar currentStreak={studentProfile.streak} />

          {/* Recent Achievements */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg font-bold">🏅 Conquistas</h3>
              <Link to="/achievements">
                <Button variant="ghost" size="sm">Ver todas</Button>
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {recentAchievements.map((a) => (
                <AchievementBadge key={a.id} achievement={a} size="sm" onClick={() => handleAchievementClick(a)} />
              ))}
            </div>
          </div>

          {/* Skills */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg font-bold">📊 Habilidades</h3>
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
