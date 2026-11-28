import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Outlet, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/Layout";
import { RequireAdmin, RequireAuth } from "@/components/RequireAuth";
import { AuthProvider } from "@/lib/auth";
import Dashboard from "@/pages/Dashboard";
import CoursesPage from "@/pages/CoursesPage";
import CourseDetailPage from "@/pages/CourseDetailPage";
import LessonPage from "@/pages/LessonPage";
import AchievementsPage from "@/pages/AchievementsPage";
import SkillsPage from "@/pages/SkillsPage";
import HistoryPage from "@/pages/HistoryPage";
import AdminPage from "@/pages/AdminPage";
import AdminCoursesPage from "@/pages/admin/AdminCoursesPage";
import AdminCourseEditorPage from "@/pages/admin/AdminCourseEditorPage";
import AdminSubmissionsPage from "@/pages/admin/AdminSubmissionsPage";
import AdminStudentsPage from "@/pages/admin/AdminStudentsPage";
import LoginPage from "@/pages/LoginPage";
import ResetPasswordPage from "@/pages/ResetPasswordPage";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1 } },
});

const AppShell = () => (
  <Layout>
    <Outlet />
  </Layout>
);

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem storageKey="eduquest-theme">
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              <Route element={<RequireAuth />}>
                <Route element={<AppShell />}>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/courses" element={<CoursesPage />} />
                  <Route path="/courses/:id" element={<CourseDetailPage />} />
                  <Route path="/lesson/:id" element={<LessonPage />} />
                  <Route path="/achievements" element={<AchievementsPage />} />
                  <Route path="/skills" element={<SkillsPage />} />
                  <Route path="/history" element={<HistoryPage />} />

                  <Route element={<RequireAdmin />}>
                    <Route path="/admin" element={<AdminPage />} />
                    <Route path="/admin/courses" element={<AdminCoursesPage />} />
                    <Route path="/admin/courses/:id" element={<AdminCourseEditorPage />} />
                    <Route path="/admin/submissions" element={<AdminSubmissionsPage />} />
                    <Route path="/admin/students" element={<AdminStudentsPage />} />
                  </Route>

                  <Route path="*" element={<NotFound />} />
                </Route>
              </Route>
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
