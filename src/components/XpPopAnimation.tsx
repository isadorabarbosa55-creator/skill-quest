import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

interface XpPopAnimationProps {
  xp: number;
  show: boolean;
  onComplete?: () => void;
}

export function XpPopAnimation({ xp, show, onComplete }: XpPopAnimationProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onAnimationComplete={() => {
            setTimeout(() => onComplete?.(), 1500);
          }}
        >
          {/* Burst particles */}
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute h-3 w-3 rounded-full bg-xp"
              initial={{ scale: 0, x: 0, y: 0 }}
              animate={{
                scale: [0, 1.5, 0],
                x: Math.cos((i * Math.PI * 2) / 8) * 120,
                y: Math.sin((i * Math.PI * 2) / 8) * 120,
                opacity: [1, 1, 0],
              }}
              transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
            />
          ))}

          {/* Star bursts */}
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={`star-${i}`}
              className="absolute text-2xl"
              initial={{ scale: 0, x: 0, y: 0, rotate: 0 }}
              animate={{
                scale: [0, 1, 0],
                x: Math.cos((i * Math.PI * 2) / 6 + 0.3) * 80,
                y: Math.sin((i * Math.PI * 2) / 6 + 0.3) * 80,
                rotate: 360,
                opacity: [1, 1, 0],
              }}
              transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
            >
              ✨
            </motion.div>
          ))}

          {/* Main XP badge */}
          <motion.div
            className="flex flex-col items-center"
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: [0, 1.3, 1], rotate: [10, -5, 0] }}
            transition={{ type: "spring", stiffness: 400, damping: 12 }}
          >
            <motion.div
              className="flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-xp to-primary shadow-2xl"
              animate={{ boxShadow: ["0 0 0px hsl(38 92% 50% / 0)", "0 0 60px hsl(38 92% 50% / 0.5)", "0 0 20px hsl(38 92% 50% / 0.2)"] }}
              transition={{ duration: 1 }}
            >
              <span className="text-4xl">⚡</span>
            </motion.div>
            <motion.p
              className="mt-4 font-display text-4xl font-black text-xp"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              +{xp} XP
            </motion.p>
            <motion.p
              className="font-display text-lg font-bold text-foreground"
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              Incrível! 🎉
            </motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
