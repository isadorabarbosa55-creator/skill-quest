-- =====================================================================
-- Skill Quest — núcleo do EAD: tarefas por aula, XP, níveis, sequência,
-- conquistas automáticas, primeiro admin e upload de vídeos.
-- Rode depois de 20261127000000_initial_schema.sql.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Aulas: enunciado da tarefa e se exige entrega para concluir
-- ---------------------------------------------------------------------
alter table public.lessons
  add column task_prompt         text,
  add column requires_submission boolean not null default false;

-- Entregas passam a ser por aula (atividade vira opcional)
alter table public.submissions
  add column lesson_id uuid references public.lessons (id) on delete cascade,
  alter column activity_id drop not null;
alter table public.submissions
  add constraint submissions_target check (lesson_id is not null or activity_id is not null);
create index on public.submissions (lesson_id);

-- ---------------------------------------------------------------------
-- Primeiro usuário cadastrado vira admin; os demais, alunos
-- ---------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name, avatar_url, role)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url',
    case when exists (select 1 from public.profiles where role = 'admin')
         then 'student'::public.user_role
         else 'admin'::public.user_role end
  );
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- Ordem das aulas dentro de um curso (para travar/destravar)
-- ---------------------------------------------------------------------
create or replace function public.previous_lesson_id(p_lesson uuid)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  with ordered as (
    select l.id,
           lag(l.id) over (order by m.position, m.id, l.position, l.id) as prev_id
    from public.lessons l
    join public.modules m on m.id = l.module_id
    where m.course_id = (
      select m2.course_id from public.lessons l2
      join public.modules m2 on m2.id = l2.module_id
      where l2.id = p_lesson
    )
  )
  select prev_id from ordered where id = p_lesson;
$$;

-- Concede uma conquista pelo título (ignora se já tiver)
create or replace function public.grant_achievement(p_student uuid, p_title text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_rows int;
begin
  select id into v_id from public.achievements where title = p_title;
  if v_id is null then return null; end if;
  insert into public.student_achievements (student_id, achievement_id)
  values (p_student, v_id)
  on conflict do nothing;
  get diagnostics v_rows = row_count;
  return case when v_rows > 0 then p_title else null end;
end;
$$;

-- ---------------------------------------------------------------------
-- Concluir aula: registra progresso, dá XP, atualiza nível e sequência
-- e libera conquistas. É a ÚNICA forma de o aluno ganhar XP.
-- ---------------------------------------------------------------------
create or replace function public.complete_lesson(p_lesson uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user      uuid := auth.uid();
  v_lesson    public.lessons%rowtype;
  v_prev      uuid;
  v_profile   public.profiles%rowtype;
  v_today     date := (now() at time zone 'America/Sao_Paulo')::date;
  v_streak    int;
  v_xp        int;
  v_new       text[] := '{}';
  v_got       text;
  v_course    uuid;
  v_total     int;
  v_done      int;
  v_domains   int;
  v_today_cnt int;
begin
  if v_user is null then
    raise exception 'Faça login para concluir aulas';
  end if;

  select * into v_lesson from public.lessons where id = p_lesson;
  if not found then
    raise exception 'Aula não encontrada';
  end if;

  -- Já concluída: nada a fazer
  if exists (select 1 from public.lesson_progress where student_id = v_user and lesson_id = p_lesson) then
    return jsonb_build_object('xp_gained', 0, 'already_completed', true, 'achievements', '[]'::jsonb);
  end if;

  -- Aula anterior precisa estar concluída
  v_prev := public.previous_lesson_id(p_lesson);
  if v_prev is not null and not exists (
    select 1 from public.lesson_progress where student_id = v_user and lesson_id = v_prev
  ) then
    raise exception 'Conclua a aula anterior primeiro';
  end if;

  -- Se a aula exige entrega, precisa existir uma
  if v_lesson.requires_submission and not exists (
    select 1 from public.submissions where student_id = v_user and lesson_id = p_lesson
  ) then
    raise exception 'Envie a tarefa para concluir esta aula';
  end if;

  insert into public.lesson_progress (student_id, lesson_id) values (v_user, p_lesson);

  -- Sequência de estudos
  select * into v_profile from public.profiles where id = v_user for update;
  v_streak := case
    when v_profile.last_study_date = v_today     then v_profile.streak
    when v_profile.last_study_date = v_today - 1 then v_profile.streak + 1
    else 1
  end;
  v_xp := v_profile.xp + v_lesson.xp_reward;

  update public.profiles
     set xp = v_xp,
         level = (v_xp / 100) + 1,
         streak = v_streak,
         last_study_date = v_today
   where id = v_user;

  -- Conquistas
  v_got := public.grant_achievement(v_user, 'Primeira Aula');
  if v_got is not null then v_new := v_new || v_got; end if;

  if v_streak >= 5 then
    v_got := public.grant_achievement(v_user, 'Sequência de 5 Dias');
    if v_got is not null then v_new := v_new || v_got; end if;
  end if;
  if v_streak >= 30 then
    v_got := public.grant_achievement(v_user, 'Sequência de 30 Dias');
    if v_got is not null then v_new := v_new || v_got; end if;
  end if;

  select count(*) into v_today_cnt
    from public.lesson_progress
   where student_id = v_user
     and (completed_at at time zone 'America/Sao_Paulo')::date = v_today;
  if v_today_cnt >= 10 then
    v_got := public.grant_achievement(v_user, 'Velocista');
    if v_got is not null then v_new := v_new || v_got; end if;
  end if;

  select count(distinct c.domain_id) into v_domains
    from public.lesson_progress lp
    join public.lessons l on l.id = lp.lesson_id
    join public.modules m on m.id = l.module_id
    join public.courses c on c.id = m.course_id
   where lp.student_id = v_user and c.domain_id is not null;
  if v_domains >= 3 then
    v_got := public.grant_achievement(v_user, 'Explorador');
    if v_got is not null then v_new := v_new || v_got; end if;
  end if;

  -- Curso concluído → conquista de maestria do domínio
  select m.course_id into v_course from public.modules m where m.id = v_lesson.module_id;
  select count(*) into v_total
    from public.lessons l join public.modules m on m.id = l.module_id
   where m.course_id = v_course;
  select count(*) into v_done
    from public.lesson_progress lp
    join public.lessons l on l.id = lp.lesson_id
    join public.modules m on m.id = l.module_id
   where lp.student_id = v_user and m.course_id = v_course;
  if v_total > 0 and v_done = v_total then
    if exists (select 1 from public.courses c join public.skill_domains d on d.id = c.domain_id
               where c.id = v_course and d.name = 'Excel') then
      v_got := public.grant_achievement(v_user, 'Mestre do Excel');
      if v_got is not null then v_new := v_new || v_got; end if;
    elsif exists (select 1 from public.courses c join public.skill_domains d on d.id = c.domain_id
                  where c.id = v_course and d.name = 'Digitação') then
      v_got := public.grant_achievement(v_user, 'Mestre da Digitação');
      if v_got is not null then v_new := v_new || v_got; end if;
    end if;
  end if;

  return jsonb_build_object(
    'xp_gained', v_lesson.xp_reward,
    'already_completed', false,
    'achievements', to_jsonb(v_new)
  );
end;
$$;

revoke all on function public.complete_lesson(uuid) from public, anon;
grant execute on function public.complete_lesson(uuid) to authenticated;
revoke all on function public.grant_achievement(uuid, text) from public, anon, authenticated;
revoke all on function public.previous_lesson_id(uuid) from public, anon;
grant execute on function public.previous_lesson_id(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- Correção do professor: nota 100 → conquista "Nota Perfeita"
-- ---------------------------------------------------------------------
create or replace function public.on_submission_graded()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.grade = 100 and (old.grade is distinct from new.grade) then
    perform public.grant_achievement(new.student_id, 'Nota Perfeita');
  end if;
  if new.status <> 'pending' and old.status = 'pending' then
    new.reviewed_at := now();
    new.reviewed_by := coalesce(new.reviewed_by, auth.uid());
  end if;
  return new;
end;
$$;

create trigger on_submission_graded
  before update on public.submissions
  for each row execute function public.on_submission_graded();

-- Aluno só pode entregar em aula que exista; a política de envio continua a mesma.

-- ---------------------------------------------------------------------
-- Storage: vídeos das aulas e limites de tamanho/tipo
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lesson-videos', 'lesson-videos', true, 52428800,
        array['video/mp4', 'video/webm', 'video/quicktime'])
on conflict (id) do update
  set file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

update storage.buckets
   set file_size_limit = 20971520,
       allowed_mime_types = array['application/pdf']
 where id = 'lesson-files';

update storage.buckets
   set file_size_limit = 10485760,
       allowed_mime_types = array[
         'application/pdf',
         'application/msword',
         'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
         'application/vnd.ms-excel',
         'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
         'application/vnd.ms-powerpoint',
         'application/vnd.openxmlformats-officedocument.presentationml.presentation',
         'text/plain',
         'image/png',
         'image/jpeg'
       ]
 where id = 'submissions';

create policy "lesson-videos: admin envia" on storage.objects
  for insert to authenticated with check (bucket_id = 'lesson-videos' and public.is_admin());
create policy "lesson-videos: admin altera" on storage.objects
  for update to authenticated using (bucket_id = 'lesson-videos' and public.is_admin());
create policy "lesson-videos: admin apaga" on storage.objects
  for delete to authenticated using (bucket_id = 'lesson-videos' and public.is_admin());
