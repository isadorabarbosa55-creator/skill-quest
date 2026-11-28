-- =====================================================================
-- Aviso ao n8n a cada nova entrega (n8n → Gmail para o professor)
-- Workflow no n8n: "EduQuest — Nova entrega (aviso ao professor)"
-- =====================================================================

create extension if not exists pg_net with schema extensions;

-- Configurações privadas (sem políticas RLS: nenhum usuário do app consegue ler)
create table if not exists public.app_settings (
  key   text primary key,
  value text not null
);
alter table public.app_settings enable row level security;
revoke all on public.app_settings from anon, authenticated;

-- Os valores reais NÃO ficam no Git. Rode no SQL Editor:
--   insert into public.app_settings (key, value) values
--     ('n8n_submission_webhook', 'https://<instancia>.app.n8n.cloud/webhook/eduquest-entrega'),
--     ('n8n_secret', '<código secreto igual ao do nó IF do n8n>'),
--     ('app_url', 'https://ead.huminn.com.br')
--   on conflict (key) do update set value = excluded.value;

create or replace function public.notify_n8n_new_submission()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url    text;
  v_secret text;
  v_app    text;
  v_body   jsonb;
begin
  select value into v_url    from public.app_settings where key = 'n8n_submission_webhook';
  select value into v_secret from public.app_settings where key = 'n8n_secret';
  select value into v_app    from public.app_settings where key = 'app_url';
  if v_url is null then
    return new; -- automação ainda não configurada: não bloqueia a entrega
  end if;

  select jsonb_build_object(
           'evento',      'nova_entrega',
           'entrega_id',  new.id,
           'aluno',       p.name,
           'usuario',     coalesce(p.username, ''),
           'atividade',   l.title,
           'curso',       c.title,
           'resposta',    left(coalesce(new.text_answer, ''), 2000),
           'tem_arquivo', new.file_path is not null,
           'enviado_em',  to_char(new.submitted_at at time zone 'America/Sao_Paulo', 'DD/MM/YYYY HH24:MI'),
           'link',        coalesce(v_app, '') || '/admin/submissions'
         )
    into v_body
    from public.profiles p
    left join public.lessons l on l.id = new.lesson_id
    left join public.modules m on m.id = l.module_id
    left join public.courses c on c.id = m.course_id
   where p.id = new.student_id;

  perform net.http_post(
    url     := v_url,
    body    := coalesce(v_body, '{}'::jsonb),
    headers := jsonb_build_object(
                 'Content-Type', 'application/json',
                 'x-eduquest-secret', coalesce(v_secret, '')
               ),
    timeout_milliseconds := 5000
  );
  return new;
exception when others then
  -- Falha no aviso nunca impede o aluno de entregar
  raise warning 'notify_n8n_new_submission falhou: %', sqlerrm;
  return new;
end;
$$;

drop trigger if exists on_submission_created_notify on public.submissions;
create trigger on_submission_created_notify
  after insert on public.submissions
  for each row execute function public.notify_n8n_new_submission();
