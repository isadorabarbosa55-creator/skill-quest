import { motion, AnimatePresence } from "framer-motion";
import type { Achievement } from "@/data/mockData";

interface AchievementUnlockModalProps {
  achievement: Achievement | null;
  show: boolean;
  onClose: () => void;
}

export function AchievementUnlockModal({ achievement, show, onClose }: AchievementUnlockModalProps) {
  if (!achievement) return null;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />

          {/* Confetti particles */}
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute h-2 w-2 rounded-full"
              style={{
                background: ['hsl(263 70% 50%)', 'hsl(38 92% 50%)', 'hsl(142 71% 45%)', 'hsl(0 84% 60%)'][i % 4],
              }}
              initial={{
                x: 0,
                y: 0,
                scale: 0,
              }}
              animate={{
                x: (Math.random() - 0.5) * 400,
                y: (Math.random() - 0.5) * 400,
                scale: [0, 1, 0.5],
                rotate: Math.random() * 720,
                opacity: [0, 1, 0],
              }}
              transition={{
                duration: 1.5 + Math.random(),
                delay: Math.random() * 0.3,
                ease: "easeOut",
              }}
            />
          ))}

          {/* Modal content */}
          <motion.div
            className="relative z-10 flex flex-col items-center rounded-3xl bg-background border-2 border-achievement/30 p-10 shadow-2xl max-w-sm mx-4"
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 10 }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
          >
            {/* Glow ring */}
            <motion.div
              className="absolute -top-1 -left-1 -right-1 -bottom-1 rounded-3xl bg-gradient-to-br from-achievement via-xp to-primary opacity-20 blur-xl"
              animate={{ opacity: [0.1, 0.3, 0.1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />

            <motion.div
              className="relative flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-achievement/20 to-achievement/5"
              animate={{ rotate: [0, 5, -5, 0] }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <span className="text-5xl">{achievement.icon}</span>
            </motion.div>

            <motion.div
              className="mt-2 rounded-full bg-achievement px-4 py-1"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.4, type: "spring", stiffness: 500 }}
            >
              <span className="font-display text-xs font-bold text-achievement-foreground uppercase tracking-wider">
                Conquista Desbloqueada!
              </span>
            </motion.div>

            <motion.h3
              className="mt-4 font-display text-2xl font-black text-foreground"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              {achievement.title}
            </motion.h3>

            <motion.p
              className="mt-2 text-center text-sm text-muted-foreground"
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              {achievement.description}
            </motion.p>

            <motion.button
              className="mt-6 rounded-xl bg-achievement px-8 py-3 font-display font-bold text-achievement-foreground hover:opacity-90 transition-opacity"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.7 }}
              onClick={onClose}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Continuar 🚀
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
