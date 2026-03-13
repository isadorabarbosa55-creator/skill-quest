import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { Achievement } from "@/data/mockData";

interface AchievementBadgeProps {
  achievement: Achievement;
  size?: 'sm' | 'md';
  onClick?: () => void;
}

export function AchievementBadge({ achievement, size = 'md', onClick }: AchievementBadgeProps) {
  const isMd = size === 'md';

  return (
    <motion.div
      whileHover={achievement.unlocked ? { scale: 1.08, y: -4 } : { scale: 1.02 }}
      whileTap={achievement.unlocked ? { scale: 0.95 } : undefined}
      onClick={achievement.unlocked ? onClick : undefined}
      className={cn(
        "flex flex-col items-center gap-2 rounded-2xl border-2 p-4 text-center transition-all cursor-pointer relative overflow-hidden",
        achievement.unlocked
          ? "bg-gradient-to-br from-achievement/5 to-transparent border-achievement/25 shadow-sm hover:shadow-lg hover:shadow-achievement/10"
          : "bg-muted/30 border-border/50 opacity-50",
        isMd && "p-6"
      )}
    >
      {/* Glow for unlocked */}
      {achievement.unlocked && (
        <div className="absolute -top-8 -right-8 h-16 w-16 rounded-full bg-achievement/10 blur-2xl" />
      )}

      <motion.div
        className={cn(
          "relative flex items-center justify-center rounded-2xl",
          isMd ? "h-18 w-18 text-4xl" : "h-12 w-12 text-2xl",
          achievement.unlocked
            ? "bg-gradient-to-br from-achievement/15 to-xp/10"
            : "bg-muted grayscale"
        )}
        animate={achievement.unlocked ? { rotate: [0, -3, 3, 0] } : {}}
        transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
        style={isMd ? { height: 72, width: 72 } : { height: 48, width: 48 }}
      >
        {achievement.icon}
      </motion.div>

      <div className="relative">
        <p className={cn("font-display font-bold", isMd ? "text-sm" : "text-xs")}>
          {achievement.title}
        </p>
        {isMd && (
          <p className="text-xs text-muted-foreground mt-1">{achievement.description}</p>
        )}
      </div>

      {achievement.unlocked && achievement.unlockedAt && isMd && (
        <span className="inline-flex items-center gap-1 rounded-full bg-achievement/10 px-2.5 py-0.5 text-[10px] font-medium text-achievement">
          ✅ {new Date(achievement.unlockedAt).toLocaleDateString('pt-BR')}
        </span>
      )}

      {!achievement.unlocked && (
        <span className="text-[10px] text-muted-foreground">🔒 Bloqueado</span>
      )}
    </motion.div>
  );
}
