import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface LevelRingProps {
  level: number;
  xp: number;
  xpToNextLevel: number;
  size?: 'sm' | 'md' | 'lg';
}

export function LevelRing({ level, xp, xpToNextLevel, size = 'md' }: LevelRingProps) {
  const percentage = (xp / xpToNextLevel) * 100;
  const sizes = {
    sm: { outer: 48, stroke: 3, text: 'text-sm', icon: 'text-xs' },
    md: { outer: 72, stroke: 4, text: 'text-2xl', icon: 'text-sm' },
    lg: { outer: 100, stroke: 5, text: 'text-4xl', icon: 'text-base' },
  };
  const s = sizes[size];
  const radius = (s.outer - s.stroke * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: s.outer, height: s.outer }}>
      {/* Background ring */}
      <svg className="absolute inset-0 -rotate-90" width={s.outer} height={s.outer}>
        <circle
          cx={s.outer / 2}
          cy={s.outer / 2}
          r={radius}
          fill="none"
          stroke="hsl(var(--progress-track))"
          strokeWidth={s.stroke}
        />
        <motion.circle
          cx={s.outer / 2}
          cy={s.outer / 2}
          r={radius}
          fill="none"
          stroke="url(#levelGradient)"
          strokeWidth={s.stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
        />
        <defs>
          <linearGradient id="levelGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(263 70% 50%)" />
            <stop offset="100%" stopColor="hsl(142 71% 45%)" />
          </linearGradient>
        </defs>
      </svg>

      {/* Level number */}
      <div className="relative flex flex-col items-center">
        <span className={cn("font-display font-black text-foreground", s.text)}>{level}</span>
      </div>
    </div>
  );
}
