import { SkillCard } from "@/components/SkillCard";
import { PageLoading } from "@/components/PageState";
import { useSkills } from "@/lib/api";

const SkillsPage = () => {
  const skills = useSkills();
  if (skills.isLoading || !skills.data) return <PageLoading />;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Habilidades 📊</h1>
        <p className="text-muted-foreground mt-1">Acompanhe seu domínio em cada área</p>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {skills.data.map((s) => (
          <SkillCard key={s.id} name={s.name} icon={s.icon} progress={s.progress} />
        ))}
      </div>
    </div>
  );
};

export default SkillsPage;
