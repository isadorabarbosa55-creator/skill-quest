import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, BarChart3, BookOpen, Clock, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageError, PageLoading } from "@/components/PageState";
import { StatusBadge } from "@/pages/admin/AdminSubmissionsPage";
import { useAdminStats, useAdminSubmissions } from "@/lib/api";
import { cn } from "@/lib/utils";

const AdminPage = () => {
  const stats = useAdminStats();
  const subs = useAdminSubmissions();

  if (stats.isLoading) return <PageLoading />;
  if (stats.error) return <PageError error={stats.error} />;
  const s = stats.data!;

  const cards = [
    { label: "Alunos", value: s.students, icon: Users, color: "text-primary", to: "/admin/students" },
    { label: "Cursos", value: s.courses, icon: BookOpen, color: "text-accent", to: "/admin/courses" },
    { label: "Entregas pendentes", value: s.pending, icon: Clock, color: "text-xp", to: "/admin/submissions" },
    { label: "Atividades concluídas", value: s.lessonsCompleted, icon: BarChart3, color: "text-primary", to: "/admin/students" },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Painel do Professor 🛡️</h1>
        <p className="text-muted-foreground mt-1">Gerencie cursos, alunos e correções</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c, i) => (
          <motion.div key={c.label} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.05 }}>
            <Link to={c.to} className="block rounded-2xl border bg-card p-5 transition hover:border-primary/40">
              <c.icon className={cn("h-5 w-5 mb-2", c.color)} />
              <p className="font-display text-2xl font-bold">{c.value}</p>
              <p className="text-sm text-muted-foreground">{c.label}</p>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Link to="/admin/courses" className="group rounded-2xl border-2 border-primary/30 bg-gradient-to-br from-primary/10 to-transparent p-6">
          <p className="text-3xl">📚</p>
          <p className="mt-2 font-display text-lg font-bold">Criar ou editar cursos</p>
          <p className="text-sm text-muted-foreground">Módulos, atividades, vídeos (YouTube ou upload), PDFs e tarefas</p>
          <span className="mt-3 inline-flex items-center text-sm font-bold text-primary">Abrir <ArrowRight className="ml-1 h-4 w-4 transition group-hover:translate-x-1" /></span>
        </Link>
        <Link to="/admin/submissions" className="group rounded-2xl border-2 border-xp/30 bg-gradient-to-br from-xp/10 to-transparent p-6">
          <p className="text-3xl">📝</p>
          <p className="mt-2 font-display text-lg font-bold">Corrigir entregas</p>
          <p className="text-sm text-muted-foreground">{s.pending} tarefa(s) aguardando sua nota</p>
          <span className="mt-3 inline-flex items-center text-sm font-bold text-xp">Abrir <ArrowRight className="ml-1 h-4 w-4 transition group-hover:translate-x-1" /></span>
        </Link>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Entregas recentes</h2>
          <Link to="/admin/submissions"><Button variant="ghost" size="sm">Ver todas</Button></Link>
        </div>
        {(subs.data ?? []).slice(0, 5).map((sub) => (
          <div key={sub.id} className="flex items-center gap-3 rounded-xl border bg-card p-3 text-sm">
            <div className="min-w-0 flex-1">
              <p className="font-medium">{sub.student?.name}</p>
              <p className="truncate text-xs text-muted-foreground">{sub.lessons?.title}</p>
            </div>
            <StatusBadge status={sub.status} />
          </div>
        ))}
        {subs.data?.length === 0 && <p className="text-sm text-muted-foreground">Nenhuma entrega ainda.</p>}
      </div>
    </div>
  );
};

export default AdminPage;
