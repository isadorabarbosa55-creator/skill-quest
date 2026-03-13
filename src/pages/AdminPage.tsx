import { useState } from "react";
import { pendingSubmissions, courses } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CheckCircle2, Clock, Eye, MessageSquare, Users, BookOpen, BarChart3 } from "lucide-react";
import { motion } from "framer-motion";

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'submissions'>('overview');

  const stats = [
    { label: 'Alunos Ativos', value: '24', icon: Users, color: 'text-primary' },
    { label: 'Cursos', value: `${courses.length}`, icon: BookOpen, color: 'text-accent' },
    { label: 'Submissões Pendentes', value: `${pendingSubmissions.filter(s => s.status === 'pending').length}`, icon: Clock, color: 'text-xp' },
    { label: 'Taxa de Conclusão', value: '78%', icon: BarChart3, color: 'text-primary' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Painel Administrativo 🛡️</h1>
        <p className="text-muted-foreground mt-1">Gerencie cursos, alunos e submissões</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-2xl border bg-card p-5"
          >
            <stat.icon className={cn("h-5 w-5 mb-2", stat.color)} />
            <p className="font-display text-2xl font-bold">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b">
        {(['overview', 'submissions'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px",
              activeTab === tab ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {tab === 'overview' ? 'Visão Geral' : 'Submissões'}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <h2 className="font-display text-xl font-bold">Cursos Ativos</h2>
          <div className="space-y-3">
            {courses.map((course) => (
              <div key={course.id} className="flex items-center gap-4 rounded-xl border bg-card p-4">
                <span className="text-2xl">{course.icon}</span>
                <div className="flex-1">
                  <p className="font-display font-bold">{course.title}</p>
                  <p className="text-sm text-muted-foreground">{course.modules.length} módulos · {course.modules.reduce((a, m) => a + m.lessons.length, 0)} aulas</p>
                </div>
                <Button variant="outline" size="sm" className="rounded-xl">Editar</Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'submissions' && (
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold">Submissões Recentes</h2>
          <div className="rounded-xl border overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left text-xs font-medium text-muted-foreground p-3">Aluno</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-3">Aula</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-3">Data</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-3">Status</th>
                  <th className="text-left text-xs font-medium text-muted-foreground p-3">Ações</th>
                </tr>
              </thead>
              <tbody>
                {pendingSubmissions.map((sub) => (
                  <tr key={sub.id} className="border-t">
                    <td className="p-3 text-sm font-medium">{sub.studentName}</td>
                    <td className="p-3 text-sm text-muted-foreground">{sub.lessonTitle}</td>
                    <td className="p-3 text-sm text-muted-foreground">{new Date(sub.submittedAt).toLocaleDateString('pt-BR')}</td>
                    <td className="p-3">
                      <span className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold",
                        sub.status === 'pending' && "bg-xp/10 text-xp",
                        sub.status === 'reviewed' && "bg-accent/10 text-accent",
                        sub.status === 'graded' && "bg-primary/10 text-primary"
                      )}>
                        {sub.status === 'pending' && <><Clock className="h-3 w-3" /> Pendente</>}
                        {sub.status === 'reviewed' && <><Eye className="h-3 w-3" /> Revisado</>}
                        {sub.status === 'graded' && <><CheckCircle2 className="h-3 w-3" /> Avaliado</>}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" className="h-8 rounded-lg">
                          <Eye className="h-3.5 w-3.5 mr-1" /> Ver
                        </Button>
                        {sub.status === 'pending' && (
                          <Button size="sm" className="h-8 rounded-lg">
                            <MessageSquare className="h-3.5 w-3.5 mr-1" /> Avaliar
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPage;
