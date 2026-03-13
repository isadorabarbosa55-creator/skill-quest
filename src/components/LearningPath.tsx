import { motion } from "framer-motion";
import { Check, Lock, Play, FileQuestion, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";
import type { Course } from "@/data/mockData";

interface LearningPathProps {
  course: Course;
}

export function LearningPath({ course }: LearningPathProps) {
  const allLessons = course.modules.flatMap((m) => m.lessons);

  return (
    <div className="relative">
      {/* Vertical line */}
      <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />

      <div className="space-y-4">
        {course.modules.map((module, mi) => (
          <div key={module.id}>
            <div className="relative mb-4 pl-16">
              <div className="absolute left-3 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-muted text-xs font-bold text-muted-foreground">
                {mi + 1}
              </div>
              <h3 className="font-display text-sm font-bold text-muted-foreground uppercase tracking-wide">
                {module.title}
              </h3>
            </div>

            <div className="space-y-3">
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

                return (
                  <motion.div
                    key={lesson.id}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: (mi * 3 + li) * 0.05 }}
                  >
                    <Link
                      to={lesson.locked ? '#' : `/lesson/${lesson.id}`}
                      className={cn(
                        "relative flex items-center gap-4 rounded-xl border p-4 pl-16 transition-all",
                        lesson.completed && "bg-primary/5 border-primary/20",
                        !lesson.completed && !lesson.locked && "bg-card hover:border-primary/40 hover:shadow-md cursor-pointer",
                        lesson.locked && "opacity-50 cursor-not-allowed"
                      )}
                    >
                      <div
                        className={cn(
                          "absolute left-3 flex h-7 w-7 items-center justify-center rounded-full",
                          lesson.completed && "bg-primary text-primary-foreground",
                          !lesson.completed && !lesson.locked && "bg-xp/20 text-xp",
                          lesson.locked && "bg-muted text-muted-foreground"
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className={cn(
                          "font-display text-sm font-bold",
                          lesson.completed && "text-primary"
                        )}>
                          {lesson.title}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {lesson.description}
                        </p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-xs text-muted-foreground">{lesson.duration}</span>
                        <span className={cn(
                          "rounded-full px-2 py-0.5 text-xs font-bold",
                          lesson.type === 'exam' ? "bg-accent/10 text-accent" : "bg-xp/10 text-xp"
                        )}>
                          +{lesson.xpReward} XP
                        </span>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
