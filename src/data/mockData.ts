export interface StudentProfile {
  id: string;
  name: string;
  avatar: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  streak: number;
  coursesCompleted: number;
  tasksCompleted: number;
  accuracy: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
  category: 'milestone' | 'streak' | 'mastery' | 'special';
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  duration: string;
  completed: boolean;
  locked: boolean;
  xpReward: number;
  type: 'lesson' | 'quiz' | 'exam';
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
  modules: Module[];
  domain: string;
}

export interface Submission {
  id: string;
  studentName: string;
  lessonTitle: string;
  courseName: string;
  submittedAt: string;
  status: 'pending' | 'reviewed' | 'graded';
  grade?: number;
  feedback?: string;
  type: 'file' | 'text';
}

export interface SkillDomain {
  id: string;
  name: string;
  icon: string;
  progress: number;
  color: string;
}

export const studentProfile: StudentProfile = {
  id: '1',
  name: 'Ana Silva',
  avatar: 'AS',
  level: 7,
  xp: 1250,
  xpToNextLevel: 2000,
  streak: 12,
  coursesCompleted: 3,
  tasksCompleted: 47,
  accuracy: 92,
};

export const achievements: Achievement[] = [
  { id: '1', title: 'Primeira Aula', description: 'Complete sua primeira aula', icon: '🎯', unlocked: true, unlockedAt: '2024-01-15', category: 'milestone' },
  { id: '2', title: 'Sequência de 5 Dias', description: 'Estude por 5 dias seguidos', icon: '🔥', unlocked: true, unlockedAt: '2024-01-20', category: 'streak' },
  { id: '3', title: 'Mestre do Excel', description: 'Complete o curso de Excel', icon: '📊', unlocked: true, unlockedAt: '2024-02-01', category: 'mastery' },
  { id: '4', title: 'Nota Perfeita', description: 'Tire 100% em uma prova', icon: '⭐', unlocked: true, unlockedAt: '2024-02-10', category: 'special' },
  { id: '5', title: 'Sequência de 30 Dias', description: 'Estude por 30 dias seguidos', icon: '💎', unlocked: false, category: 'streak' },
  { id: '6', title: 'Velocista', description: 'Complete 10 aulas em um dia', icon: '⚡', unlocked: false, category: 'special' },
  { id: '7', title: 'Explorador', description: 'Inicie cursos em 3 domínios diferentes', icon: '🗺️', unlocked: false, category: 'milestone' },
  { id: '8', title: 'Mestre da Digitação', description: 'Complete o curso de Digitação', icon: '⌨️', unlocked: false, category: 'mastery' },
];

export const courses: Course[] = [
  {
    id: '1',
    title: 'Excel Avançado',
    description: 'Domine fórmulas, tabelas dinâmicas e gráficos profissionais',
    icon: '📊',
    progress: 65,
    domain: 'Excel',
    modules: [
      {
        id: 'm1',
        title: 'Fundamentos do Excel',
        lessons: [
          { id: 'l1', title: 'Interface e Navegação', description: 'Conheça a interface do Excel', videoUrl: '', duration: '12min', completed: true, locked: false, xpReward: 10, type: 'lesson' },
          { id: 'l2', title: 'Fórmulas Básicas', description: 'SOMA, MÉDIA, CONT.SE', videoUrl: '', duration: '18min', completed: true, locked: false, xpReward: 10, type: 'lesson' },
          { id: 'l3', title: 'Quiz: Fundamentos', description: 'Teste seus conhecimentos', videoUrl: '', duration: '10min', completed: true, locked: false, xpReward: 25, type: 'quiz' },
        ],
      },
      {
        id: 'm2',
        title: 'Fórmulas Avançadas',
        lessons: [
          { id: 'l4', title: 'PROCV e PROCH', description: 'Funções de busca e referência', videoUrl: '', duration: '20min', completed: true, locked: false, xpReward: 10, type: 'lesson' },
          { id: 'l5', title: 'SE Aninhado', description: 'Fórmulas condicionais complexas', videoUrl: '', duration: '15min', completed: false, locked: false, xpReward: 10, type: 'lesson' },
          { id: 'l6', title: 'Prova: Fórmulas', description: 'Avaliação de fórmulas avançadas', videoUrl: '', duration: '30min', completed: false, locked: true, xpReward: 100, type: 'exam' },
        ],
      },
      {
        id: 'm3',
        title: 'Tabelas Dinâmicas',
        lessons: [
          { id: 'l7', title: 'Criando Tabelas Dinâmicas', description: 'Organize e analise dados', videoUrl: '', duration: '22min', completed: false, locked: true, xpReward: 10, type: 'lesson' },
          { id: 'l8', title: 'Gráficos Dinâmicos', description: 'Visualizações interativas', videoUrl: '', duration: '18min', completed: false, locked: true, xpReward: 10, type: 'lesson' },
        ],
      },
    ],
  },
  {
    id: '2',
    title: 'Informática Básica',
    description: 'Fundamentos de computação e sistemas operacionais',
    icon: '💻',
    progress: 100,
    domain: 'Computer Basics',
    modules: [
      {
        id: 'm4',
        title: 'Introdução ao Computador',
        lessons: [
          { id: 'l9', title: 'Hardware e Software', description: 'Componentes do computador', videoUrl: '', duration: '15min', completed: true, locked: false, xpReward: 10, type: 'lesson' },
          { id: 'l10', title: 'Sistema Operacional', description: 'Windows e funcionalidades', videoUrl: '', duration: '20min', completed: true, locked: false, xpReward: 10, type: 'lesson' },
        ],
      },
    ],
  },
  {
    id: '3',
    title: 'Digitação Profissional',
    description: 'Aumente sua velocidade e precisão de digitação',
    icon: '⌨️',
    progress: 30,
    domain: 'Typing',
    modules: [
      {
        id: 'm5',
        title: 'Posição dos Dedos',
        lessons: [
          { id: 'l11', title: 'Fileira Central', description: 'ASDF e JKL;', videoUrl: '', duration: '10min', completed: true, locked: false, xpReward: 10, type: 'lesson' },
          { id: 'l12', title: 'Fileira Superior', description: 'QWERT e YUIOP', videoUrl: '', duration: '10min', completed: false, locked: false, xpReward: 10, type: 'lesson' },
        ],
      },
    ],
  },
];

export const skillDomains: SkillDomain[] = [
  { id: '1', name: 'Excel', icon: '📊', progress: 65, color: 'primary' },
  { id: '2', name: 'Informática', icon: '💻', progress: 100, color: 'success' },
  { id: '3', name: 'Digitação', icon: '⌨️', progress: 30, color: 'xp' },
  { id: '4', name: 'Ferramentas Office', icon: '📝', progress: 0, color: 'achievement' },
];

export const pendingSubmissions: Submission[] = [
  { id: 's1', studentName: 'Ana Silva', lessonTitle: 'PROCV e PROCH', courseName: 'Excel Avançado', submittedAt: '2024-03-10', status: 'pending', type: 'file' },
  { id: 's2', studentName: 'Carlos Lima', lessonTitle: 'Sistema Operacional', courseName: 'Informática Básica', submittedAt: '2024-03-10', status: 'pending', type: 'text' },
  { id: 's3', studentName: 'Maria Santos', lessonTitle: 'Fórmulas Básicas', courseName: 'Excel Avançado', submittedAt: '2024-03-09', status: 'reviewed', grade: 85, feedback: 'Bom trabalho!', type: 'file' },
  { id: 's4', studentName: 'João Souza', lessonTitle: 'Fileira Central', courseName: 'Digitação Profissional', submittedAt: '2024-03-09', status: 'graded', grade: 95, feedback: 'Excelente precisão!', type: 'text' },
];
