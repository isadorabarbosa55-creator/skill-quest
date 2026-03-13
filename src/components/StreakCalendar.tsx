import { motion } from "framer-motion";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

interface StreakCalendarProps {
  currentStreak: number;
}

export function StreakCalendar({ currentStreak }: StreakCalendarProps) {
  const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  const today = new Date().getDay(); // 0=Sun
  // Map to Mon=0 format
  const todayIdx = today === 0 ? 6 : today - 1;

  return (
    <div className="rounded-2xl border-2 border-streak/20 bg-gradient-to-br from-streak/5 to-primary/5 p-5">
      <div className="flex items-center gap-3 mb-4">
        <motion.div
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-streak to-destructive"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <Flame className="h-6 w-6 text-xp-foreground" />
        </motion.div>
        <div>
          <p className="font-display text-2xl font-black text-foreground">{currentStreak} dias</p>
          <p className="text-xs text-muted-foreground">de sequência de estudos</p>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {days.map((day, i) => {
          const isActive = i <= todayIdx && i >= todayIdx - (currentStreak % 7) + 1;
          const isToday = i === todayIdx;

          return (
            <motion.div
              key={day}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.05, type: "spring", stiffness: 400 }}
              className="flex flex-col items-center gap-1.5"
            >
              <span className="text-[10px] font-medium text-muted-foreground">{day}</span>
              <div
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold transition-all",
                  isActive && "bg-gradient-to-br from-streak to-destructive text-xp-foreground shadow-md",
                  !isActive && "bg-muted text-muted-foreground",
                  isToday && "ring-2 ring-streak ring-offset-2 ring-offset-background"
                )}
              >
                {isActive ? '🔥' : '·'}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
