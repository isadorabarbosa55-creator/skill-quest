import { motion } from "framer-motion";

interface SkillCardProps {
  name: string;
  icon: string;
  progress: number;
}

export function SkillCard({ name, icon, progress }: SkillCardProps) {
  return (
    <div className="rounded-2xl border bg-card p-5">
      <div className="flex items-center gap-3 mb-3">
        <span className="text-2xl">{icon}</span>
        <div className="flex-1">
          <p className="font-display text-sm font-bold">{name}</p>
          <p className="text-xs text-muted-foreground">{progress}% completo</p>
        </div>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-progress-track">
        <motion.div
          className="h-full rounded-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
        />
      </div>
    </div>
  );
}
