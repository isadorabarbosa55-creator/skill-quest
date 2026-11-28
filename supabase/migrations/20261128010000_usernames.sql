-- Login por nome de usuário (alunos não precisam de e-mail).
-- O e-mail técnico de quem não tem e-mail é <usuario>@alunos.ead.huminn.com.br (nunca recebe mensagens).
alter table public.profiles
  add column username text;

alter table public.profiles
  add constraint profiles_username_format
  check (username is null or username ~ '^[a-z0-9._-]{3,30}$');

create unique index profiles_username_key on public.profiles (username);

-- E-mail de contato opcional (não é usado para login)
alter table public.profiles add column contact_email text;

-- Aluno não pode trocar o próprio usuário (o login depende dele)
create or replace function public.protect_profile_fields()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_admin() and (select auth.uid()) is not null then
    new.role := old.role; new.xp := old.xp; new.level := old.level;
    new.streak := old.streak; new.last_study_date := old.last_study_date;
    new.username := old.username;
  end if;
  return new;
end;
$$;
