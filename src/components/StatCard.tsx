import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface StatCardProps {
  icon: string;
  label: string;
  value: string | number;
  subtitle?: string;
  variant: 'level' | 'xp' | 'streak' | 'accuracy';
  delay?: number;
}

const variantStyles = {
  level: 'border-accent/30 bg-gradient-to-br from-accent/10 via-accent/5 to-transparent',
  xp: 'border-xp/30 bg-gradient-to-br from-xp/10 via-xp/5 to-transparent',
  streak: 'border-streak/30 bg-gradient-to-br from-streak/10 via-streak/5 to-transparent',
  accuracy: 'border-primary/30 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent',
};

const iconBgStyles = {
  level: 'bg-gradient-to-br from-accent to-accent/70 text-accent-foreground shadow-lg shadow-accent/25',
  xp: 'bg-gradient-to-br from-xp to-xp/70 text-xp-foreground shadow-lg shadow-xp/25',
  streak: 'bg-gradient-to-br from-streak to-destructive text-xp-foreground shadow-lg shadow-streak/25',
  accuracy: 'bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-lg shadow-primary/25',
};

export function StatCard({ icon, label, value, subtitle, variant, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 20, delay }}
      whileHover={{ scale: 1.03, y: -2 }}
      className={cn("rounded-2xl border-2 p-5 cursor-default", variantStyles[variant])}
    >
      <div className="flex items-center gap-4">
        <motion.div
          className={cn("flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl", iconBgStyles[variant])}
          whileHover={{ rotate: [0, -10, 10, 0] }}
          transition={{ duration: 0.4 }}
        >
          {icon}
        </motion.div>
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{label}</p>
          <motion.p
            className="font-display text-3xl font-black"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: delay + 0.2 }}
          >
            {value}
          </motion.p>
          {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
        </div>
      </div>
    </motion.div>
  );
}
