-- Inclui o e-mail de contato do aluno (opcional) no aviso enviado ao n8n,
-- para o n8n mandar ao aluno a confirmação de que a tarefa foi enviada.
-- Alunos sem e-mail cadastrado recebem email_aluno = "" e o n8n não envia nada a eles.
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
    return new;
  end if;

  select jsonb_build_object(
           'evento',      'nova_entrega',
           'entrega_id',  new.id,
           'aluno',       p.name,
           'usuario',     coalesce(p.username, ''),
           'email_aluno', coalesce(p.contact_email, ''),
           'atividade',   l.title,
           'curso',       c.title,
           'resposta',    left(coalesce(new.text_answer, ''), 2000),
           'tem_arquivo', new.file_path is not null,
           'enviado_em',  to_char(new.submitted_at at time zone 'America/Sao_Paulo', 'DD/MM/YYYY HH24:MI'),
           'link',        coalesce(v_app, '') || '/admin/submissions',
           'link_aluno',  coalesce(v_app, '') || '/history'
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
  raise warning 'notify_n8n_new_submission falhou: %', sqlerrm;
  return new;
end;
$$;
