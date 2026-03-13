import {
  LayoutDashboard,
  BookOpen,
  Trophy,
  BarChart3,
  Shield,
  GraduationCap,
  Flame,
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
import { studentProfile } from "@/data/mockData";
import { LevelRing } from "@/components/LevelRing";
import { motion } from "framer-motion";

const studentItems = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Meus Cursos", url: "/courses", icon: BookOpen },
  { title: "Conquistas", url: "/achievements", icon: Trophy },
  { title: "Habilidades", url: "/skills", icon: BarChart3 },
];

const adminItems = [
  { title: "Painel Admin", url: "/admin", icon: Shield },
  { title: "Gerenciar Cursos", url: "/admin/courses", icon: BookOpen },
  { title: "Submissões", url: "/admin/submissions", icon: GraduationCap },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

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
        <SidebarGroup>
          <SidebarGroupLabel>Estudante</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {studentItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)}>
                    <NavLink to={item.url} end className="hover:bg-sidebar-accent" activeClassName="bg-sidebar-accent text-primary font-medium">
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Administração</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {adminItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)}>
                    <NavLink to={item.url} end className="hover:bg-sidebar-accent" activeClassName="bg-sidebar-accent text-primary font-medium">
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        {!collapsed ? (
          <div className="rounded-2xl bg-gradient-to-br from-accent/10 to-primary/5 border border-accent/15 p-4">
            <div className="flex items-center gap-3">
              <LevelRing level={studentProfile.level} xp={studentProfile.xp} xpToNextLevel={studentProfile.xpToNextLevel} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold font-display">{studentProfile.name}</p>
                <p className="text-xs text-muted-foreground">Nível {studentProfile.level}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 mt-3 text-xs">
              <span className="flex items-center gap-1 font-bold text-xp">⚡ {studentProfile.xp} XP</span>
              <span className="flex items-center gap-1 font-bold text-destructive">
                <Flame className="h-3 w-3" /> {studentProfile.streak}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <LevelRing level={studentProfile.level} xp={studentProfile.xp} xpToNextLevel={studentProfile.xpToNextLevel} size="sm" />
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
