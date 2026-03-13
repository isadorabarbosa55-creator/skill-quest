import { motion } from "framer-motion";
import { Check, Lock, Play, FileQuestion, GraduationCap, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";
import type { Course } from "@/data/mockData";

interface LearningPathProps {
  course: Course;
}

export function LearningPath({ course }: LearningPathProps) {
  return (
    <div className="relative flex flex-col items-center">
      {course.modules.map((module, mi) => (
        <div key={module.id} className="w-full max-w-md">
          {/* Module header */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: mi * 0.1 }}
            className="flex items-center gap-3 mb-6 mt-8 first:mt-0"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-accent to-accent/70 text-xs font-bold text-accent-foreground shadow-md">
              {mi + 1}
            </div>
            <h3 className="font-display text-sm font-bold text-muted-foreground uppercase tracking-wider">
              {module.title}
            </h3>
            <div className="flex-1 h-px bg-border" />
          </motion.div>

          {/* Lesson nodes - Duolingo-style zigzag */}
          <div className="relative flex flex-col items-center gap-4">
            {/* Connecting line */}
            <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-gradient-to-b from-primary/20 via-border to-border -translate-x-px" />

            {module.lessons.map((lesson, li) => {
              const Icon = lesson.completed
                ? Check
                : lesson.locked
                ? Lock
                : lesson.type === 'quiz'
                ? FileQuestion
                : lesson.type === 'exam'
                ? GraduationCap
                : Play;

              // Zigzag offset: alternate left and right
              const offset = li % 2 === 0 ? -60 : 60;

              return (
                <motion.div
                  key={lesson.id}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: (mi * 3 + li) * 0.08, type: "spring", stiffness: 300 }}
                  style={{ transform: `translateX(${offset}px)` }}
                  className="relative z-10"
                >
                  <Link
                    to={lesson.locked ? '#' : `/lesson/${lesson.id}`}
                    className={cn(
                      "group relative flex flex-col items-center",
                      lesson.locked && "pointer-events-none"
                    )}
                  >
                    {/* Node circle */}
                    <motion.div
                      whileHover={!lesson.locked ? { scale: 1.15 } : undefined}
                      whileTap={!lesson.locked ? { scale: 0.9 } : undefined}
                      className={cn(
                        "flex h-16 w-16 items-center justify-center rounded-full border-4 transition-all",
                        lesson.completed && "bg-gradient-to-br from-primary to-primary/80 border-primary/30 shadow-lg shadow-primary/20",
                        !lesson.completed && !lesson.locked && "bg-background border-xp/40 shadow-lg shadow-xp/10 group-hover:border-xp group-hover:shadow-xl group-hover:shadow-xp/20",
                        lesson.locked && "bg-muted border-border opacity-40"
                      )}
                    >
                      {lesson.completed ? (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", delay: 0.2 }}
                        >
                          <Check className="h-7 w-7 text-primary-foreground" />
                        </motion.div>
                      ) : lesson.locked ? (
                        <Lock className="h-5 w-5 text-muted-foreground" />
                      ) : (
                        <Icon className={cn(
                          "h-6 w-6",
                          lesson.type === 'exam' ? "text-accent" : "text-xp"
                        )} />
                      )}
                    </motion.div>

                    {/* Lesson info card */}
                    <motion.div
                      className={cn(
                        "mt-2 rounded-xl px-3 py-1.5 text-center max-w-[160px]",
                        lesson.completed && "bg-primary/10",
                        !lesson.completed && !lesson.locked && "bg-card border",
                        lesson.locked && "opacity-40"
                      )}
                    >
                      <p className={cn(
                        "font-display text-xs font-bold leading-tight",
                        lesson.completed && "text-primary"
                      )}>
                        {lesson.title}
                      </p>
                      <div className="flex items-center justify-center gap-1.5 mt-1">
                        <span className="text-[10px] text-muted-foreground">{lesson.duration}</span>
                        <span className={cn(
                          "text-[10px] font-bold",
                          lesson.type === 'exam' ? "text-accent" : "text-xp"
                        )}>
                          +{lesson.xpReward}XP
                        </span>
                      </div>
                    </motion.div>

                    {/* Star decoration for completed */}
                    {lesson.completed && (
                      <motion.div
                        className="absolute -top-1 -right-1"
                        initial={{ scale: 0, rotate: -90 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", delay: 0.4 }}
                      >
                        <Star className="h-5 w-5 fill-xp text-xp" />
                      </motion.div>
                    )}
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
