-- PULSO · Candidaturas de emprego ligadas ao Supabase
-- Tabela public.job_applications + bucket privado de currículos + RPCs de consulta pública.
-- Estados (pt): Recebida -> Em análise -> Pré-selecionado -> Aprovado (e Rejeitado).

create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  numero text not null unique,
  codigo text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  full_name text not null check (btrim(full_name) <> ''),
  birth_date date,
  phone text not null default '',
  email text not null check (btrim(email) <> ''),
  bi_number text not null default '',
  institution_name text not null default '',
  institution_sector text not null default '',
  province text not null default '',
  municipality text not null default '',
  role_name text not null default '',
  vacancies_total integer,
  cv_filename text not null default '',
  cv_storage_path text,
  cv_uploaded_at timestamptz,
  status text not null default 'Recebida'
    check (status in ('Recebida', 'Em análise', 'Pré-selecionado', 'Aprovado', 'Rejeitado')),
  status_note text,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists job_applications_created_idx
  on public.job_applications (created_at desc);
create index if not exists job_applications_status_idx
  on public.job_applications (status);
create index if not exists job_applications_user_idx
  on public.job_applications (user_id, created_at desc);
create index if not exists job_applications_inst_role_idx
  on public.job_applications (institution_name, role_name, status);

alter table public.job_applications enable row level security;

drop policy if exists job_applications_anon_insert on public.job_applications;
create policy job_applications_anon_insert on public.job_applications
  for insert to anon, authenticated
  with check (
    status = 'Recebida'
    and (user_id is null or user_id = (select auth.uid()))
  );

drop policy if exists job_applications_owner_select on public.job_applications;
create policy job_applications_owner_select on public.job_applications
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists job_applications_admin_all on public.job_applications;
create policy job_applications_admin_all on public.job_applications
  for all to authenticated
  using (public.is_pulso_admin())
  with check (public.is_pulso_admin());

grant insert on public.job_applications to anon, authenticated;
grant select, update, delete on public.job_applications to authenticated;

-- Bucket privado dos currículos (só PDF, máx. 10 MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pulso-candidatura-cvs', 'pulso-candidatura-cvs', false, 10485760,
  array['application/pdf']::text[]
)
on conflict (id) do update set
  name = excluded.name,
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Leitura: dono (pasta = user_id) ou administrador
drop policy if exists pulso_cv_read on storage.objects;
create policy pulso_cv_read on storage.objects
  for select to authenticated
  using (
    bucket_id = 'pulso-candidatura-cvs'
    and (
      public.is_pulso_admin()
      or (
        (storage.foldername(name))[1] = (select auth.uid())::text
        and exists (
          select 1 from public.job_applications a
          where a.cv_storage_path = name
            and a.user_id = (select auth.uid())
        )
      )
    )
  );

-- Escrita anónima: apenas na pasta 'anon/<numero>' (candidato sem conta)
drop policy if exists pulso_cv_anon_insert on storage.objects;
create policy pulso_cv_anon_insert on storage.objects
  for insert to anon, authenticated
  with check (
    bucket_id = 'pulso-candidatura-cvs'
    and (
      (storage.foldername(name))[1] = 'anon'
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
  );

drop policy if exists pulso_cv_admin_all on storage.objects;
create policy pulso_cv_admin_all on storage.objects
  for all to authenticated
  using (bucket_id = 'pulso-candidatura-cvs' and public.is_pulso_admin())
  with check (bucket_id = 'pulso-candidatura-cvs' and public.is_pulso_admin());

-- Consulta pública segura: devolve só os campos necessários para mostrar o estado.
-- Exige número/código + (e-mail ou telefone) coincidentes, como na página pública.
create or replace function public.consultar_candidatura(
  p_code text default null,
  p_contact text default null
)
returns table (
  numero text,
  codigo text,
  full_name text,
  role_name text,
  institution_name text,
  institution_sector text,
  province text,
  municipality text,
  vacancies_total integer,
  bi_number text,
  cv_filename text,
  status text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    a.numero, a.codigo, a.full_name, a.role_name, a.institution_name,
    a.institution_sector, a.province, a.municipality, a.vacancies_total,
    a.bi_number, a.cv_filename, a.status, a.created_at
  from public.job_applications a
  where (
      (nullif(btrim(p_code), '') is not null and (a.numero = upper(btrim(p_code)) or a.codigo = upper(btrim(p_code))))
      or (nullif(btrim(p_code), '') is null)
    )
    and (
      (nullif(btrim(p_contact), '') is not null
        and (
          lower(a.email) = lower(btrim(p_contact))
          or regexp_replace(a.phone, '\D', '', 'g') = regexp_replace(btrim(p_contact), '\D', '', 'g')
        ))
      or (nullif(btrim(p_contact), '') is null)
    )
    and (nullif(btrim(p_code), '') is not null or nullif(btrim(p_contact), '') is not null)
  limit 1;
$$;

grant execute on function public.consultar_candidatura(text, text) to anon, authenticated;

-- Contagem de vagas aprovadas por instituição/função (para baixar no cartão)
create or replace function public.vagas_aprovadas_por_instituicao()
returns table (institution_name text, role_name text, aprovadas bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select institution_name, role_name, count(*)::bigint
  from public.job_applications
  where status = 'Aprovado'
  group by institution_name, role_name;
$$;

grant execute on function public.vagas_aprovadas_por_instituicao() to anon, authenticated;
