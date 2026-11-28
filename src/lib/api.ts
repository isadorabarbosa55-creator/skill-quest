import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import type {
  Achievement,
  AchievementRow,
  Course,
  CourseRow,
  DomainRow,
  LessonRow,
  ModuleRow,
  ProfileRow,
  SkillDomain,
  SubmissionRow,
} from "@/lib/types";

// ---------------------------------------------------------------------------
// Utilitários
// ---------------------------------------------------------------------------

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

const byPosition = <T extends { position: number; id: string }>(a: T, b: T) =>
  a.position - b.position || a.id.localeCompare(b.id);

export function safeFileName(name: string) {
  const dot = name.lastIndexOf(".");
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .slice(0, 60);
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "") : "";
  return `${Date.now()}-${base || "arquivo"}${ext ? "." + ext : ""}`;
}

// ---------------------------------------------------------------------------
// Catálogo + progresso do aluno
// ---------------------------------------------------------------------------

type CatalogCourse = CourseRow & {
  skill_domains: Pick<DomainRow, "name" | "icon"> | null;
  modules: (ModuleRow & { lessons: LessonRow[] })[];
};

export interface Catalog {
  courses: Course[];
  lessons: Map<string, LessonRow>;
  lessonCourse: Map<string, string>;
}

async function fetchCatalog(): Promise<CatalogCourse[]> {
  const data = check(
    await supabase
      .from("courses")
      .select("*, skill_domains(name, icon), modules(*, lessons(*))")
      .order("position"),
  ) as CatalogCourse[];
  for (const c of data) {
    c.modules.sort(byPosition);
    for (const m of c.modules) m.lessons.sort(byPosition);
  }
  return data.sort(byPosition);
}

async function fetchCompleted(userId: string): Promise<Set<string>> {
  const rows = check(
    await supabase.from("lesson_progress").select("lesson_id").eq("student_id", userId),
  ) as { lesson_id: string }[];
  return new Set(rows.map((r) => r.lesson_id));
}

function buildCourses(raw: CatalogCourse[], done: Set<string>, unlockAll: boolean): Catalog {
  const lessons = new Map<string, LessonRow>();
  const lessonCourse = new Map<string, string>();

  const courses: Course[] = raw.map((c) => {
    let previousDone = true;
    let total = 0;
    let completed = 0;
    const modules = c.modules.map((m) => ({
      id: m.id,
      title: m.title,
      lessons: m.lessons.map((l) => {
        lessons.set(l.id, l);
        lessonCourse.set(l.id, c.id);
        const isDone = done.has(l.id);
        const locked = !unlockAll && !previousDone;
        previousDone = isDone;
        total++;
        if (isDone) completed++;
        return {
          id: l.id,
          moduleId: m.id,
          title: l.title,
          description: l.description ?? "",
          videoUrl: l.video_url ?? "",
          duration: l.duration_minutes ? `${l.duration_minutes}min` : "",
          completed: isDone,
          locked,
          xpReward: l.xp_reward,
          type: l.type,
        };
      }),
    }));
    return {
      id: c.id,
      title: c.title,
      description: c.description ?? "",
      icon: c.icon ?? "📘",
      domain: c.skill_domains?.name ?? "",
      domainId: c.domain_id,
      published: c.published,
      progress: total ? Math.round((completed / total) * 100) : 0,
      modules,
    };
  });

  return { courses, lessons, lessonCourse };
}

/** Cursos publicados com o progresso do aluno logado (aulas travadas/destravadas). */
export function useCatalog() {
  const { user, isAdmin } = useAuth();
  return useQuery({
    queryKey: ["catalog", user?.id, isAdmin],
    enabled: !!user,
    queryFn: async () => {
      const [raw, done] = await Promise.all([fetchCatalog(), fetchCompleted(user!.id)]);
      const visible = isAdmin ? raw : raw.filter((c) => c.published);
      return buildCourses(visible, done, isAdmin);
    },
  });
}

export function useDomains() {
  return useQuery({
    queryKey: ["domains"],
    queryFn: async () =>
      (check(await supabase.from("skill_domains").select("*").order("position")) as DomainRow[]),
  });
}

export function useSkills() {
  const catalog = useCatalog();
  const domains = useDomains();
  const data: SkillDomain[] | undefined =
    catalog.data && domains.data
      ? domains.data.map((d) => {
          let total = 0;
          let done = 0;
          for (const c of catalog.data.courses.filter((c) => c.domainId === d.id)) {
            for (const m of c.modules) for (const l of m.lessons) {
              total++;
              if (l.completed) done++;
            }
          }
          return {
            id: d.id,
            name: d.name,
            icon: d.icon ?? "📘",
            color: d.color ?? "primary",
            progress: total ? Math.round((done / total) * 100) : 0,
          };
        })
      : undefined;
  return { data, isLoading: catalog.isLoading || domains.isLoading };
}

export function useAchievements() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["achievements", user?.id],
    enabled: !!user,
    queryFn: async (): Promise<Achievement[]> => {
      const [all, mine] = await Promise.all([
        supabase.from("achievements").select("*").order("title"),
        supabase.from("student_achievements").select("achievement_id, unlocked_at").eq("student_id", user!.id),
      ]);
      const unlocked = new Map(
        (check(mine) as { achievement_id: string; unlocked_at: string }[]).map((r) => [r.achievement_id, r.unlocked_at]),
      );
      return (check(all) as AchievementRow[]).map((a) => ({
        id: a.id,
        title: a.title,
        description: a.description ?? "",
        icon: a.icon ?? "🏅",
        category: a.category,
        unlocked: unlocked.has(a.id),
        unlockedAt: unlocked.get(a.id),
      }));
    },
  });
}

// ---------------------------------------------------------------------------
// Aula: entrega e conclusão
// ---------------------------------------------------------------------------

export function useMySubmissions(lessonId: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["my-submissions", user?.id, lessonId],
    enabled: !!user && !!lessonId,
    queryFn: async () =>
      check(
        await supabase
          .from("submissions")
          .select("*")
          .eq("student_id", user!.id)
          .eq("lesson_id", lessonId!)
          .order("submitted_at", { ascending: false }),
      ) as SubmissionRow[],
  });
}

export function useMySubmissionHistory() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["my-submissions", user?.id, "all"],
    enabled: !!user,
    queryFn: async () =>
      check(
        await supabase
          .from("submissions")
          .select("*, lessons(title, modules(courses(title)))")
          .eq("student_id", user!.id)
          .order("submitted_at", { ascending: false }),
      ) as (SubmissionRow & { lessons: { title: string; modules: { courses: { title: string } } } | null })[],
  });
}

export interface CompleteResult {
  xp_gained: number;
  already_completed: boolean;
  achievements: string[];
}

function useInvalidateStudent() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ["catalog"] });
    queryClient.invalidateQueries({ queryKey: ["profile"] });
    queryClient.invalidateQueries({ queryKey: ["achievements"] });
    queryClient.invalidateQueries({ queryKey: ["my-submissions"] });
  };
}

export function useCompleteLesson() {
  const invalidate = useInvalidateStudent();
  return useMutation({
    mutationFn: async (lessonId: string) =>
      check(await supabase.rpc("complete_lesson", { p_lesson: lessonId })) as CompleteResult,
    onSuccess: invalidate,
  });
}

export function useSubmitTask() {
  const { user } = useAuth();
  const invalidate = useInvalidateStudent();
  return useMutation({
    mutationFn: async ({ lessonId, text, file }: { lessonId: string; text: string; file: File | null }) => {
      let filePath: string | null = null;
      if (file) {
        filePath = `${user!.id}/${lessonId}/${safeFileName(file.name)}`;
        const up = await supabase.storage.from("submissions").upload(filePath, file, { contentType: file.type });
        if (up.error) throw new Error(up.error.message);
      }
      check(
        await supabase.from("submissions").insert({
          lesson_id: lessonId,
          student_id: user!.id,
          text_answer: text.trim() || null,
          file_path: filePath,
        }),
      );
    },
    onSuccess: invalidate,
  });
}

export async function getSubmissionFileUrl(path: string) {
  const res = await supabase.storage.from("submissions").createSignedUrl(path, 600);
  if (res.error) throw new Error(res.error.message);
  return res.data.signedUrl;
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export function useAdminCourses() {
  return useQuery({
    queryKey: ["admin-courses"],
    queryFn: async () => fetchCatalog(),
  });
}

export type AdminCourse = CatalogCourse;

type Table = "courses" | "modules" | "lessons" | "skill_domains";

export function useSaveRow(table: Table) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (row: Record<string, unknown>) => {
      const { id, ...fields } = row;
      if (id) {
        return check(await supabase.from(table).update(fields).eq("id", id as string).select().single());
      }
      return check(await supabase.from(table).insert(fields).select().single());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-courses"] });
      queryClient.invalidateQueries({ queryKey: ["catalog"] });
      queryClient.invalidateQueries({ queryKey: ["domains"] });
    },
  });
}

export function useDeleteRow(table: Table) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      check(await supabase.from(table).delete().eq("id", id));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-courses"] });
      queryClient.invalidateQueries({ queryKey: ["catalog"] });
    },
  });
}

/** Troca a posição de dois itens irmãos (módulos ou aulas). */
export function useSwapPositions(table: "modules" | "lessons") {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ([a, b]: [{ id: string; position: number }, { id: string; position: number }]) => {
      // Se as posições forem iguais, separa-as antes de trocar
      const posA = a.position === b.position ? b.position + 1 : a.position;
      check(await supabase.from(table).update({ position: b.position }).eq("id", a.id));
      check(await supabase.from(table).update({ position: posA }).eq("id", b.id));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-courses"] });
      queryClient.invalidateQueries({ queryKey: ["catalog"] });
    },
  });
}

export async function uploadPublicFile(bucket: "lesson-videos" | "lesson-files", file: File) {
  const path = `${crypto.randomUUID()}/${safeFileName(file.name)}`;
  const up = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type });
  if (up.error) throw new Error(up.error.message);
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

export type StudentWithStats = ProfileRow & { lessons_done: number; submissions: number };

export function useStudents() {
  return useQuery({
    queryKey: ["admin-students"],
    queryFn: async (): Promise<StudentWithStats[]> => {
      const [profiles, progress, subs] = await Promise.all([
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("lesson_progress").select("student_id"),
        supabase.from("submissions").select("student_id"),
      ]);
      const count = (rows: { student_id: string }[]) => {
        const m = new Map<string, number>();
        for (const r of rows) m.set(r.student_id, (m.get(r.student_id) ?? 0) + 1);
        return m;
      };
      const done = count(check(progress) as { student_id: string }[]);
      const sent = count(check(subs) as { student_id: string }[]);
      return (check(profiles) as ProfileRow[]).map((p) => ({
        ...p,
        lessons_done: done.get(p.id) ?? 0,
        submissions: sent.get(p.id) ?? 0,
      }));
    },
  });
}

/** Chama a Edge Function de contas e devolve a mensagem de erro em português, se houver. */
async function callAccountsFunction<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke("create-user", { body });
  if (error) {
    // A função devolve { error: "mensagem" } no corpo; tenta mostrar essa mensagem
    const ctx = (error as { context?: Response }).context;
    let message = error.message;
    try {
      const parsed = ctx ? await ctx.json() : null;
      if (parsed?.error) message = parsed.error;
    } catch {
      /* mantém a mensagem original */
    }
    throw new Error(message);
  }
  return data as T;
}

/** O professor define uma nova senha para um aluno (única forma de redefinir senha). */
export function useAdminSetPassword() {
  return useMutation({
    mutationFn: async (input: { userId: string; password: string }) =>
      callAccountsFunction<{ ok: true }>({ action: "set_password", ...input }),
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { name: string; username: string; email?: string; password: string; role: "student" | "admin" }) =>
      callAccountsFunction<{ id: string; username: string; name: string; role: string }>(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-students"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
  });
}

/** Professor edita nome e e-mail de contato do aluno (o e-mail recebe a confirmação de envio das tarefas). */
export function useUpdateStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, name, contactEmail }: { id: string; name: string; contactEmail: string }) => {
      const email = contactEmail.trim().toLowerCase();
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("E-mail inválido");
      if (!name.trim()) throw new Error("Informe o nome");
      check(
        await supabase
          .from("profiles")
          .update({ name: name.trim(), contact_email: email || null })
          .eq("id", id),
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-students"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });
}

export function useSetRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, role }: { id: string; role: "student" | "admin" }) => {
      check(await supabase.from("profiles").update({ role }).eq("id", id));
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-students"] }),
  });
}

export type AdminSubmission = SubmissionRow & {
  student: { name: string } | null;
  lessons: { title: string; task_prompt: string | null; modules: { courses: { title: string } } } | null;
};

export function useAdminSubmissions() {
  return useQuery({
    queryKey: ["admin-submissions"],
    queryFn: async () =>
      check(
        await supabase
          .from("submissions")
          .select("*, student:profiles!submissions_student_id_fkey(name), lessons(title, task_prompt, modules(courses(title)))")
          .order("submitted_at", { ascending: false }),
      ) as AdminSubmission[],
  });
}

export function useGradeSubmission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, grade, feedback }: { id: string; grade: number; feedback: string }) => {
      check(
        await supabase
          .from("submissions")
          .update({ grade, feedback: feedback.trim() || null, status: "graded" })
          .eq("id", id),
      );
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-submissions"] }),
  });
}

export function useAdminStats() {
  return useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const head = { count: "exact" as const, head: true };
      const [students, courses, pending, progress] = await Promise.all([
        supabase.from("profiles").select("id", head).eq("role", "student"),
        supabase.from("courses").select("id", head),
        supabase.from("submissions").select("id", head).eq("status", "pending"),
        supabase.from("lesson_progress").select("lesson_id", head),
      ]);
      return {
        students: students.count ?? 0,
        courses: courses.count ?? 0,
        pending: pending.count ?? 0,
        lessonsCompleted: progress.count ?? 0,
      };
    },
  });
}
