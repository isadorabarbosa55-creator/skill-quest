import { motion } from "framer-motion";
import { LevelRing } from "./LevelRing";

interface XpProgressBarProps {
  current: number;
  max: number;
  level: number;
}

export function XpProgressBar({ current, max, level }: XpProgressBarProps) {
  const percentage = (current / max) * 100;

  return (
    <div className="rounded-2xl border-2 border-accent/20 bg-gradient-to-r from-accent/5 via-transparent to-primary/5 p-6">
      <div className="flex items-center gap-5">
        <LevelRing level={level} xp={current} xpToNextLevel={max} size="md" />
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <span className="font-display font-bold text-sm">Progresso para o Nível {level + 1}</span>
            <motion.span
              className="text-sm font-bold text-accent"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              {current} / {max} XP
            </motion.span>
          </div>
          <div className="h-5 w-full overflow-hidden rounded-full bg-progress-track relative">
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-accent via-xp to-primary relative"
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
            >
              {/* Shimmer effect */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-background/30 to-transparent"
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear", delay: 1.5 }}
              />
            </motion.div>
            {/* Percentage label */}
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-foreground mix-blend-difference">
              {Math.round(percentage)}%
            </span>
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">
            ✨ Faltam <span className="font-bold text-accent">{max - current} XP</span> para o próximo nível
          </p>
        </div>
      </div>
    </div>
  );
}
