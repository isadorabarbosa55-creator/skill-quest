-- =====================================================================
-- Skill Quest / EduQuest — esquema inicial
-- Rode este arquivo inteiro no Supabase: Dashboard → SQL Editor → Run.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Tipos
-- ---------------------------------------------------------------------
create type public.user_role         as enum ('student', 'admin');
create type public.lesson_type       as enum ('lesson', 'quiz', 'exam');
create type public.submission_type   as enum ('file', 'text', 'both');
create type public.submission_status as enum ('pending', 'reviewed', 'graded');
create type public.achievement_category as enum ('milestone', 'streak', 'mastery', 'special');

-- ---------------------------------------------------------------------
-- Perfis (alunos e professores) — 1:1 com auth.users
-- ---------------------------------------------------------------------
create table public.profiles (
  id               uuid primary key references auth.users (id) on delete cascade,
  name             text not null default '',
  avatar_url       text,
  role             public.user_role not null default 'student',
  xp               integer not null default 0 check (xp >= 0),
  level            integer not null default 1 check (level >= 1),
  streak           integer not null default 0 check (streak >= 0),
  last_study_date  date,
  created_at       timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Catálogo: domínios → cursos → módulos → aulas → atividades
-- ---------------------------------------------------------------------
create table public.skill_domains (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,
  icon        text,
  color       text,
  position    integer not null default 0
);

create table public.courses (
  id          uuid primary key default gen_random_uuid(),
  domain_id   uuid references public.skill_domains (id) on delete set null,
  title       text not null,
  description text,
  icon        text,
  published   boolean not null default true,
  position    integer not null default 0,
  created_at  timestamptz not null default now()
);

create table public.modules (
  id          uuid primary key default gen_random_uuid(),
  course_id   uuid not null references public.courses (id) on delete cascade,
  title       text not null,
  position    integer not null default 0
);

create table public.lessons (
  id               uuid primary key default gen_random_uuid(),
  module_id        uuid not null references public.modules (id) on delete cascade,
  title            text not null,
  description      text,
  video_url        text,
  tutorial         text,            -- passo a passo (markdown)
  pdf_url          text,            -- exercício em PDF para baixar
  duration_minutes integer,
  xp_reward        integer not null default 10 check (xp_reward >= 0),
  type             public.lesson_type not null default 'lesson',
  position         integer not null default 0
);

create table public.activities (
  id              uuid primary key default gen_random_uuid(),
  lesson_id       uuid not null references public.lessons (id) on delete cascade,
  title           text not null,
  description     text,
  tutorial        text,
  pdf_url         text,
  submission_type public.submission_type not null default 'both',
  xp_reward       integer not null default 10 check (xp_reward >= 0),
  position        integer not null default 0
);

-- ---------------------------------------------------------------------
-- Progresso, entregas, conquistas, pesquisas
-- ---------------------------------------------------------------------
create table public.lesson_progress (
  student_id   uuid not null references public.profiles (id) on delete cascade,
  lesson_id    uuid not null references public.lessons (id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (student_id, lesson_id)
);

create table public.submissions (
  id           uuid primary key default gen_random_uuid(),
  activity_id  uuid not null references public.activities (id) on delete cascade,
  student_id   uuid not null references public.profiles (id) on delete cascade,
  text_answer  text,
  file_path    text,                -- caminho no bucket "submissions"
  status       public.submission_status not null default 'pending',
  grade        numeric(5,2) check (grade between 0 and 100),
  feedback     text,
  reviewed_by  uuid references public.profiles (id) on delete set null,
  submitted_at timestamptz not null default now(),
  reviewed_at  timestamptz,
  check (text_answer is not null or file_path is not null)
);

create table public.achievements (
  id          uuid primary key default gen_random_uuid(),
  title       text not null unique,
  description text,
  icon        text,
  category    public.achievement_category not null
);

create table public.student_achievements (
  student_id     uuid not null references public.profiles (id) on delete cascade,
  achievement_id uuid not null references public.achievements (id) on delete cascade,
  unlocked_at    timestamptz not null default now(),
  primary key (student_id, achievement_id)
);

create table public.survey_responses (
  id           uuid primary key default gen_random_uuid(),
  student_id   uuid not null references public.profiles (id) on delete cascade,
  course_id    uuid references public.courses (id) on delete set null,
  difficulty   smallint check (difficulty between 1 and 5),
  interest     smallint check (interest between 1 and 5),
  satisfaction smallint check (satisfaction between 1 and 5),
  comment      text,
  created_at   timestamptz not null default now()
);

-- Índices para as chaves estrangeiras mais consultadas
create index on public.courses (domain_id);
create index on public.modules (course_id);
create index on public.lessons (module_id);
create index on public.activities (lesson_id);
create index on public.lesson_progress (lesson_id);
create index on public.submissions (student_id);
create index on public.submissions (activity_id);
create index on public.submissions (status);
create index on public.survey_responses (student_id);

-- ---------------------------------------------------------------------
-- Funções auxiliares e gatilhos
-- ---------------------------------------------------------------------

-- Diz se o usuário logado é professor/admin
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

-- Cria o perfil automaticamente quando alguém se cadastra
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Impede que um aluno altere o próprio papel, XP, nível ou sequência
create or replace function public.protect_profile_fields()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() and (select auth.uid()) is not null then
    new.role            := old.role;
    new.xp              := old.xp;
    new.level           := old.level;
    new.streak          := old.streak;
    new.last_study_date := old.last_study_date;
  end if;
  return new;
end;
$$;

create trigger protect_profile_fields
  before update on public.profiles
  for each row execute function public.protect_profile_fields();

-- ---------------------------------------------------------------------
-- Segurança por linha (RLS)
-- ---------------------------------------------------------------------
alter table public.profiles             enable row level security;
alter table public.skill_domains        enable row level security;
alter table public.courses              enable row level security;
alter table public.modules              enable row level security;
alter table public.lessons              enable row level security;
alter table public.activities           enable row level security;
alter table public.lesson_progress      enable row level security;
alter table public.submissions          enable row level security;
alter table public.achievements         enable row level security;
alter table public.student_achievements enable row level security;
alter table public.survey_responses     enable row level security;

-- Perfis: cada um vê e edita o seu; admin vê e edita todos
create policy "profiles: ler o próprio ou admin" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or public.is_admin());
create policy "profiles: editar o próprio ou admin" on public.profiles
  for update to authenticated using (id = (select auth.uid()) or public.is_admin());

-- Catálogo: qualquer usuário logado lê; só admin escreve
create policy "domains: ler"   on public.skill_domains for select to authenticated using (true);
create policy "domains: admin" on public.skill_domains for all    to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "courses: ler publicados" on public.courses for select to authenticated using (published or public.is_admin());
create policy "courses: admin"          on public.courses for all    to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "modules: ler"   on public.modules for select to authenticated using (true);
create policy "modules: admin" on public.modules for all    to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "lessons: ler"   on public.lessons for select to authenticated using (true);
create policy "lessons: admin" on public.lessons for all    to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "activities: ler"   on public.activities for select to authenticated using (true);
create policy "activities: admin" on public.activities for all    to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "achievements: ler"   on public.achievements for select to authenticated using (true);
create policy "achievements: admin" on public.achievements for all    to authenticated using (public.is_admin()) with check (public.is_admin());

-- Progresso: aluno lê e marca o seu; admin lê tudo
create policy "progress: ler o próprio ou admin" on public.lesson_progress
  for select to authenticated using (student_id = (select auth.uid()) or public.is_admin());
create policy "progress: marcar o próprio" on public.lesson_progress
  for insert to authenticated with check (student_id = (select auth.uid()));

-- Entregas: aluno envia e vê as suas; admin vê todas e corrige
create policy "submissions: ler a própria ou admin" on public.submissions
  for select to authenticated using (student_id = (select auth.uid()) or public.is_admin());
create policy "submissions: enviar a própria" on public.submissions
  for insert to authenticated
  with check (student_id = (select auth.uid()) and status = 'pending' and grade is null and feedback is null);
create policy "submissions: admin corrige" on public.submissions
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Conquistas do aluno: aluno lê as suas; só admin concede
create policy "student_achievements: ler a própria ou admin" on public.student_achievements
  for select to authenticated using (student_id = (select auth.uid()) or public.is_admin());
create policy "student_achievements: admin" on public.student_achievements
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Pesquisas: aluno responde; admin lê
create policy "surveys: responder" on public.survey_responses
  for insert to authenticated with check (student_id = (select auth.uid()));
create policy "surveys: ler a própria ou admin" on public.survey_responses
  for select to authenticated using (student_id = (select auth.uid()) or public.is_admin());

-- ---------------------------------------------------------------------
-- Storage: PDFs das aulas (públicos) e arquivos entregues (privados)
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public) values
  ('lesson-files', 'lesson-files', true),
  ('submissions',  'submissions',  false)
on conflict (id) do nothing;

create policy "lesson-files: admin envia" on storage.objects
  for insert to authenticated with check (bucket_id = 'lesson-files' and public.is_admin());
create policy "lesson-files: admin altera" on storage.objects
  for update to authenticated using (bucket_id = 'lesson-files' and public.is_admin());
create policy "lesson-files: admin apaga" on storage.objects
  for delete to authenticated using (bucket_id = 'lesson-files' and public.is_admin());

-- Arquivos de entrega ficam em submissions/<id-do-aluno>/...
create policy "submissions: aluno envia na própria pasta" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'submissions' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "submissions: aluno lê a própria pasta ou admin" on storage.objects
  for select to authenticated
  using (bucket_id = 'submissions' and ((storage.foldername(name))[1] = (select auth.uid())::text or public.is_admin()));

-- ---------------------------------------------------------------------
-- Dados iniciais (os mesmos cursos e conquistas do app de demonstração)
-- ---------------------------------------------------------------------
insert into public.skill_domains (name, icon, color, position) values
  ('Excel',              '📊', 'primary',     1),
  ('Informática',        '💻', 'success',     2),
  ('Digitação',          '⌨️', 'xp',          3),
  ('Ferramentas Office', '📝', 'achievement', 4);

insert into public.courses (domain_id, title, description, icon, position)
select d.id, c.title, c.description, c.icon, c.position
from (values
  ('Excel',       'Excel Avançado',         'Domine fórmulas, tabelas dinâmicas e gráficos profissionais', '📊', 1),
  ('Informática', 'Informática Básica',     'Fundamentos de computação e sistemas operacionais',          '💻', 2),
  ('Digitação',   'Digitação Profissional', 'Aumente sua velocidade e precisão de digitação',              '⌨️', 3)
) as c(domain, title, description, icon, position)
join public.skill_domains d on d.name = c.domain;

insert into public.modules (course_id, title, position)
select co.id, m.title, m.position
from (values
  ('Excel Avançado',         'Fundamentos do Excel',     1),
  ('Excel Avançado',         'Fórmulas Avançadas',       2),
  ('Excel Avançado',         'Tabelas Dinâmicas',        3),
  ('Informática Básica',     'Introdução ao Computador', 1),
  ('Digitação Profissional', 'Posição dos Dedos',        1)
) as m(course, title, position)
join public.courses co on co.title = m.course;

insert into public.lessons (module_id, title, description, duration_minutes, xp_reward, type, position)
select mo.id, l.title, l.description, l.minutes, l.xp, l.type::public.lesson_type, l.position
from (values
  ('Fundamentos do Excel',     'Interface e Navegação',     'Conheça a interface do Excel',     12,  10, 'lesson', 1),
  ('Fundamentos do Excel',     'Fórmulas Básicas',          'SOMA, MÉDIA, CONT.SE',             18,  10, 'lesson', 2),
  ('Fundamentos do Excel',     'Quiz: Fundamentos',         'Teste seus conhecimentos',         10,  25, 'quiz',   3),
  ('Fórmulas Avançadas',       'PROCV e PROCH',             'Funções de busca e referência',    20,  10, 'lesson', 1),
  ('Fórmulas Avançadas',       'SE Aninhado',               'Fórmulas condicionais complexas',  15,  10, 'lesson', 2),
  ('Fórmulas Avançadas',       'Prova: Fórmulas',           'Avaliação de fórmulas avançadas',  30, 100, 'exam',   3),
  ('Tabelas Dinâmicas',        'Criando Tabelas Dinâmicas', 'Organize e analise dados',         22,  10, 'lesson', 1),
  ('Tabelas Dinâmicas',        'Gráficos Dinâmicos',        'Visualizações interativas',        18,  10, 'lesson', 2),
  ('Introdução ao Computador', 'Hardware e Software',       'Componentes do computador',        15,  10, 'lesson', 1),
  ('Introdução ao Computador', 'Sistema Operacional',       'Windows e funcionalidades',        20,  10, 'lesson', 2),
  ('Posição dos Dedos',        'Fileira Central',           'ASDF e JKL;',                      10,  10, 'lesson', 1),
  ('Posição dos Dedos',        'Fileira Superior',          'QWERT e YUIOP',                    10,  10, 'lesson', 2)
) as l(module, title, description, minutes, xp, type, position)
join public.modules mo on mo.title = l.module;

insert into public.achievements (title, description, icon, category) values
  ('Primeira Aula',        'Complete sua primeira aula',             '🎯', 'milestone'),
  ('Sequência de 5 Dias',  'Estude por 5 dias seguidos',             '🔥', 'streak'),
  ('Mestre do Excel',      'Complete o curso de Excel',              '📊', 'mastery'),
  ('Nota Perfeita',        'Tire 100% em uma prova',                 '⭐', 'special'),
  ('Sequência de 30 Dias', 'Estude por 30 dias seguidos',            '💎', 'streak'),
  ('Velocista',            'Complete 10 aulas em um dia',            '⚡', 'special'),
  ('Explorador',           'Inicie cursos em 3 domínios diferentes', '🗺️', 'milestone'),
  ('Mestre da Digitação',  'Complete o curso de Digitação',          '⌨️', 'mastery');
