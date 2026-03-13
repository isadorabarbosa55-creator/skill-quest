import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { Achievement } from "@/data/mockData";

interface AchievementBadgeProps {
  achievement: Achievement;
  size?: 'sm' | 'md';
}

export function AchievementBadge({ achievement, size = 'md' }: AchievementBadgeProps) {
  const isMd = size === 'md';

  return (
    <motion.div
      whileHover={achievement.unlocked ? { scale: 1.05 } : undefined}
      whileTap={achievement.unlocked ? { scale: 0.95 } : undefined}
      className={cn(
        "flex flex-col items-center gap-2 rounded-2xl border p-4 text-center transition-all",
        achievement.unlocked
          ? "bg-card border-achievement/20 shadow-sm"
          : "bg-muted/50 border-border opacity-60",
        isMd && "p-6"
      )}
    >
      <div
        className={cn(
          "flex items-center justify-center rounded-2xl",
          isMd ? "h-16 w-16 text-3xl" : "h-10 w-10 text-xl",
          achievement.unlocked ? "bg-achievement/10" : "bg-muted grayscale"
        )}
      >
        {achievement.icon}
      </div>
      <div>
        <p className={cn("font-display font-bold", isMd ? "text-sm" : "text-xs")}>
          {achievement.title}
        </p>
        {isMd && (
          <p className="text-xs text-muted-foreground mt-1">{achievement.description}</p>
        )}
      </div>
      {achievement.unlocked && achievement.unlockedAt && isMd && (
        <span className="text-[10px] text-muted-foreground">
          Desbloqueado em {new Date(achievement.unlockedAt).toLocaleDateString('pt-BR')}
        </span>
      )}
    </motion.div>
  );
}
