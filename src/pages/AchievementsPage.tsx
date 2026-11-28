import { useState } from "react";
import { motion } from "framer-motion";
import { AchievementBadge } from "@/components/AchievementBadge";
import { AchievementUnlockModal } from "@/components/AchievementUnlockModal";
import { PageError, PageLoading } from "@/components/PageState";
import { useAchievements } from "@/lib/api";
import type { Achievement } from "@/lib/types";

const AchievementsPage = () => {
  const query = useAchievements();
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState<Achievement | null>(null);

  if (query.isLoading) return <PageLoading />;
  if (query.error) return <PageError error={query.error} />;
  const achievements = query.data!;
  const unlocked = achievements.filter((a) => a.unlocked);
  const locked = achievements.filter((a) => !a.unlocked);

  const handleClick = (a: Achievement) => {
    setSelected(a);
    setShowModal(true);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <AchievementUnlockModal achievement={selected} show={showModal} onClose={() => setShowModal(false)} />

      <div>
        <h1 className="text-3xl font-bold">Conquistas 🏆</h1>
        <p className="text-muted-foreground mt-1">
          <span className="font-bold text-achievement">{unlocked.length}</span> de {achievements.length} desbloqueadas
        </p>
      </div>

      <div className="h-4 w-full overflow-hidden rounded-full bg-progress-track relative">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-achievement via-xp to-primary relative"
          initial={{ width: 0 }}
          animate={{ width: `${achievements.length ? (unlocked.length / achievements.length) * 100 : 0}%` }}
          transition={{ duration: 1 }}
        />
      </div>

      <div>
        <h2 className="font-display text-xl font-bold mb-4">✅ Desbloqueadas</h2>
        {unlocked.length === 0 ? (
          <p className="text-sm text-muted-foreground">Conclua sua primeira atividade para ganhar a primeira conquista! 🎯</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {unlocked.map((a, i) => (
              <motion.div key={a.id} initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: i * 0.08, type: "spring" }}>
                <AchievementBadge achievement={a} onClick={() => handleClick(a)} />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="font-display text-xl font-bold mb-4">🔒 Para Desbloquear</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {locked.map((a, i) => (
            <motion.div key={a.id} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 + i * 0.08 }}>
              <AchievementBadge achievement={a} />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AchievementsPage;
