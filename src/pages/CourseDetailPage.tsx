import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { LearningPath } from "@/components/LearningPath";
import { Button } from "@/components/ui/button";
import { EmptyState, PageError, PageLoading } from "@/components/PageState";
import { useCatalog } from "@/lib/api";

const CourseDetailPage = () => {
  const { id } = useParams();
  const catalog = useCatalog();
  if (catalog.isLoading) return <PageLoading />;
  if (catalog.error) return <PageError error={catalog.error} />;
  const course = catalog.data!.courses.find((c) => c.id === id);

  if (!course)
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Curso não encontrado</p>
        <Link to="/courses"><Button variant="ghost" className="mt-4">Voltar aos cursos</Button></Link>
      </div>
    );

  const totalLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const completedLessons = course.modules.reduce((acc, m) => acc + m.lessons.filter((l) => l.completed).length, 0);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Link to="/courses">
        <Button variant="ghost" size="sm"><ArrowLeft className="mr-2 h-4 w-4" /> Voltar</Button>
      </Link>

      <div className="flex items-center gap-5">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-4xl">{course.icon}</div>
        <div>
          <h1 className="text-3xl font-bold">{course.title}</h1>
          <p className="text-muted-foreground">{course.description}</p>
          <p className="text-sm text-primary font-bold mt-1">{completedLessons}/{totalLessons} atividades completas</p>
        </div>
      </div>

      <div className="h-3 w-full overflow-hidden rounded-full bg-progress-track">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${course.progress}%` }} />
      </div>

      {totalLessons === 0 ? (
        <EmptyState icon="🚧" title="Este curso ainda não tem atividades" />
      ) : (
        <LearningPath course={course} />
      )}
    </div>
  );
};

export default CourseDetailPage;
