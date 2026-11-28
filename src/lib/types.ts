// Linhas do banco (Supabase) ------------------------------------------------

export type UserRole = "student" | "admin";
export type LessonType = "lesson" | "quiz" | "exam";
export type SubmissionStatus = "pending" | "reviewed" | "graded";
export type AchievementCategory = "milestone" | "streak" | "mastery" | "special";

export interface ProfileRow {
  id: string;
  name: string;
  avatar_url: string | null;
  role: UserRole;
  xp: number;
  level: number;
  streak: number;
  last_study_date: string | null;
  created_at: string;
  username: string | null;
  contact_email: string | null;
}

export interface DomainRow {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
  position: number;
}

export interface CourseRow {
  id: string;
  domain_id: string | null;
  title: string;
  description: string | null;
  icon: string | null;
  published: boolean;
  position: number;
  created_at: string;
}

export interface ModuleRow {
  id: string;
  course_id: string;
  title: string;
  position: number;
}

export interface LessonRow {
  id: string;
  module_id: string;
  title: string;
  description: string | null;
  video_url: string | null;
  tutorial: string | null;
  pdf_url: string | null;
  duration_minutes: number | null;
  xp_reward: number;
  type: LessonType;
  position: number;
  task_prompt: string | null;
  requires_submission: boolean;
}

export interface SubmissionRow {
  id: string;
  lesson_id: string | null;
  activity_id: string | null;
  student_id: string;
  text_answer: string | null;
  file_path: string | null;
  status: SubmissionStatus;
  grade: number | null;
  feedback: string | null;
  reviewed_by: string | null;
  submitted_at: string;
  reviewed_at: string | null;
}

export interface AchievementRow {
  id: string;
  title: string;
  description: string | null;
  icon: string | null;
  category: AchievementCategory;
}

// Formas usadas pelas telas -------------------------------------------------

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  description: string;
  videoUrl: string;
  duration: string;
  completed: boolean;
  locked: boolean;
  xpReward: number;
  type: LessonType;
}

export interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  icon: string;
  progress: number;
  domain: string;
  domainId: string | null;
  published: boolean;
  modules: Module[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
  category: AchievementCategory;
}

export interface SkillDomain {
  id: string;
  name: string;
  icon: string;
  progress: number;
  color: string;
}

export const XP_PER_LEVEL = 100;
export const XP_BY_TYPE: Record<LessonType, number> = { lesson: 10, quiz: 25, exam: 100 };
export const LESSON_TYPE_LABEL: Record<LessonType, string> = { lesson: "Atividade", quiz: "Quiz", exam: "Prova" };
