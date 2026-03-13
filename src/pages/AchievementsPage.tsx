import { achievements } from "@/data/mockData";
import { AchievementBadge } from "@/components/AchievementBadge";
import { motion } from "framer-motion";

const AchievementsPage = () => {
  const unlocked = achievements.filter((a) => a.unlocked);
  const locked = achievements.filter((a) => !a.unlocked);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Conquistas 🏆</h1>
        <p className="text-muted-foreground mt-1">
          {unlocked.length} de {achievements.length} desbloqueadas
        </p>
      </div>

      <div className="h-3 w-full overflow-hidden rounded-full bg-progress-track">
        <motion.div
          className="h-full rounded-full bg-achievement"
          initial={{ width: 0 }}
          animate={{ width: `${(unlocked.length / achievements.length) * 100}%` }}
          transition={{ duration: 0.8 }}
        />
      </div>

      <div>
        <h2 className="font-display text-xl font-bold mb-4">✅ Desbloqueadas</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {unlocked.map((a) => (
            <AchievementBadge key={a.id} achievement={a} />
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-display text-xl font-bold mb-4">🔒 Para Desbloquear</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {locked.map((a) => (
            <AchievementBadge key={a.id} achievement={a} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default AchievementsPage;
