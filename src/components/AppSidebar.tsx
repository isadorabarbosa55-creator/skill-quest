import {
  LayoutDashboard,
  BookOpen,
  Trophy,
  BarChart3,
  Shield,
  GraduationCap,
  Flame,
  History,
  Users,
  LogOut,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { LevelRing } from "@/components/LevelRing";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth";
import { XP_PER_LEVEL } from "@/lib/types";

const studentItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Meus Cursos", url: "/courses", icon: BookOpen },
  { title: "Conquistas", url: "/achievements", icon: Trophy },
  { title: "Habilidades", url: "/skills", icon: BarChart3 },
  { title: "Notas e Tarefas", url: "/history", icon: History },
];

const adminItems = [
  { title: "Painel Admin", url: "/admin", icon: Shield },
  { title: "Gerenciar Cursos", url: "/admin/courses", icon: BookOpen },
  { title: "Submissões", url: "/admin/submissions", icon: GraduationCap },
  { title: "Alunos", url: "/admin/students", icon: Users },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const { profile, isAdmin, signOut } = useAuth();
  const isActive = (path: string) =>
    path === "/" || path === "/admin" ? location.pathname === path : location.pathname.startsWith(path);

  const groups = [{ label: "Estudante", items: studentItems }];
  if (isAdmin) groups.push({ label: "Administração", items: adminItems });

  const xpInLevel = (profile?.xp ?? 0) % XP_PER_LEVEL;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <motion.div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/70 font-display text-lg font-bold text-primary-foreground shadow-lg shadow-primary/20"
            whileHover={{ rotate: [0, -5, 5, 0] }}
          >
            E
          </motion.div>
          {!collapsed && (
            <div>
              <h2 className="font-display text-lg font-bold text-foreground">EduQuest</h2>
              <p className="text-xs text-muted-foreground">Plataforma de Ensino</p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        {groups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
                      <NavLink to={item.url} end={item.url === "/" || item.url === "/admin"} className="hover:bg-sidebar-accent" activeClassName="bg-sidebar-accent text-primary font-medium">
                        <item.icon className="mr-2 h-4 w-4" />
                        {!collapsed && <span>{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-4 space-y-2">
        {profile &&
          (!collapsed ? (
            <div className="rounded-2xl bg-gradient-to-br from-accent/10 to-primary/5 border border-accent/15 p-4">
              <div className="flex items-center gap-3">
                <LevelRing level={profile.level} xp={xpInLevel} xpToNextLevel={XP_PER_LEVEL} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold font-display">{profile.name || "Aluno"}</p>
                  <p className="text-xs text-muted-foreground">
                    Nível {profile.level}
                    {isAdmin && " · Professor"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 mt-3 text-xs">
                <span className="flex items-center gap-1 font-bold text-xp">⚡ {profile.xp} XP</span>
                <span className="flex items-center gap-1 font-bold text-destructive">
                  <Flame className="h-3 w-3" /> {profile.streak}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <LevelRing level={profile.level} xp={xpInLevel} xpToNextLevel={XP_PER_LEVEL} size="sm" />
            </div>
          ))}
        <Button variant="ghost" size={collapsed ? "icon" : "sm"} className="w-full justify-start text-muted-foreground" onClick={signOut} title="Sair">
          <LogOut className="h-4 w-4" />
          {!collapsed && <span className="ml-2">Sair</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
