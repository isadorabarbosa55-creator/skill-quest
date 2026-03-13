import { motion } from "framer-motion";

interface XpProgressBarProps {
  current: number;
  max: number;
  level: number;
}

export function XpProgressBar({ current, max, level }: XpProgressBarProps) {
  const percentage = (current / max) * 100;

  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">⭐</span>
          <span className="font-display font-bold text-sm">Progresso para o Nível {level + 1}</span>
        </div>
        <span className="text-sm font-medium text-muted-foreground">
          {current} / {max} XP
        </span>
      </div>
      <div className="h-4 w-full overflow-hidden rounded-full bg-progress-track">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-xp to-primary"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
        />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Faltam {max - current} XP para o próximo nível
      </p>
    </div>
  );
}
