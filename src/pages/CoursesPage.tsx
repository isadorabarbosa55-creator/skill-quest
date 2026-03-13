import { motion } from "framer-motion";
import { courses } from "@/data/mockData";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const CoursesPage = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Meus Cursos</h1>
        <p className="text-muted-foreground mt-1">Continue aprendendo e ganhe XP</p>
      </div>

      <div className="grid gap-4">
        {courses.map((course, i) => (
          <motion.div
            key={course.id}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.1 }}
          >
            <Link to={`/courses/${course.id}`}>
              <div className="flex items-center gap-5 rounded-2xl border bg-card p-6 transition-all hover:border-primary/30 hover:shadow-md">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-3xl">
                  {course.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display text-lg font-bold">{course.title}</h3>
                  <p className="text-sm text-muted-foreground">{course.description}</p>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex-1 h-2.5 rounded-full bg-progress-track overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-primary"
                        initial={{ width: 0 }}
                        animate={{ width: `${course.progress}%` }}
                        transition={{ duration: 0.8, delay: 0.3 + i * 0.1 }}
                      />
                    </div>
                    <span className="text-sm font-bold text-primary shrink-0">{course.progress}%</span>
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="shrink-0">
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default CoursesPage;
