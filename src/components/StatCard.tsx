import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface StatCardProps {
  icon: string;
  label: string;
  value: string | number;
  subtitle?: string;
  variant: 'level' | 'xp' | 'streak' | 'accuracy';
}

const variantStyles = {
  level: 'bg-accent/10 border-accent/20',
  xp: 'bg-xp/10 border-xp/20',
  streak: 'bg-streak/10 border-streak/20',
  accuracy: 'bg-primary/10 border-primary/20',
};

const iconBgStyles = {
  level: 'bg-accent text-accent-foreground',
  xp: 'bg-xp text-xp-foreground',
  streak: 'bg-streak text-xp-foreground',
  accuracy: 'bg-primary text-primary-foreground',
};

export function StatCard({ icon, label, value, subtitle, variant }: StatCardProps) {
  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={cn("rounded-2xl border-2 p-5", variantStyles[variant])}
    >
      <div className="flex items-center gap-4">
        <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl", iconBgStyles[variant])}>
          {icon}
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="font-display text-2xl font-bold">{value}</p>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
    </motion.div>
  );
}
