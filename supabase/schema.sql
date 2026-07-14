-- Esquema de la plataforma de cursos.
-- Correr una sola vez en: Supabase -> tu proyecto -> SQL Editor -> New query -> pegar todo -> Run.

-- Perfil de cada usuario (extiende auth.users). is_admin controla quién puede gestionar contenido.
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Secciones/módulos del curso.
create table if not exists sections (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  position int not null default 0,
  created_at timestamptz not null default now()
);

-- Videos dentro de cada sección.
create table if not exists videos (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references sections(id) on delete cascade,
  title text not null,
  description text not null default '',
  video_url text not null,
  position int not null default 0,
  created_at timestamptz not null default now()
);

-- Recursos (archivos o links) adjuntos a una sección: documentos, planillas, tableros de Miro, etc.
create table if not exists resources (
  id uuid primary key default gen_random_uuid(),
  section_id uuid not null references sections(id) on delete cascade,
  title text not null,
  type text not null check (type in ('file', 'link')),
  url text not null,
  storage_path text,
  position int not null default 0,
  created_at timestamptz not null default now()
);

-- Progreso de cada usuario por video.
create table if not exists progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  video_id uuid not null references videos(id) on delete cascade,
  completed boolean not null default true,
  completed_at timestamptz not null default now(),
  primary key (user_id, video_id)
);

-- Crea el perfil automáticamente cuando alguien se registra.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Row Level Security
alter table profiles enable row level security;
alter table sections enable row level security;
alter table videos enable row level security;
alter table resources enable row level security;
alter table progress enable row level security;

-- profiles: cada usuario ve/edita solo su propia fila.
drop policy if exists "profiles_select_own" on profiles;
create policy "profiles_select_own" on profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_update_own" on profiles;
create policy "profiles_update_own" on profiles
  for update using (auth.uid() = id);

-- sections: cualquier usuario autenticado puede leer; solo admins escriben.
drop policy if exists "sections_select_authenticated" on sections;
create policy "sections_select_authenticated" on sections
  for select using (auth.role() = 'authenticated');

drop policy if exists "sections_write_admin" on sections;
create policy "sections_write_admin" on sections
  for all using (
    exists (select 1 from profiles where profiles.id = auth.uid() and profiles.is_admin = true)
  ) with check (
    exists (select 1 from profiles where profiles.id = auth.uid() and profiles.is_admin = true)
  );

-- videos: mismo criterio que sections.
drop policy if exists "videos_select_authenticated" on videos;
create policy "videos_select_authenticated" on videos
  for select using (auth.role() = 'authenticated');

drop policy if exists "videos_write_admin" on videos;
create policy "videos_write_admin" on videos
  for all using (
    exists (select 1 from profiles where profiles.id = auth.uid() and profiles.is_admin = true)
  ) with check (
    exists (select 1 from profiles where profiles.id = auth.uid() and profiles.is_admin = true)
  );

-- resources: mismo criterio que sections/videos.
drop policy if exists "resources_select_authenticated" on resources;
create policy "resources_select_authenticated" on resources
  for select using (auth.role() = 'authenticated');

drop policy if exists "resources_write_admin" on resources;
create policy "resources_write_admin" on resources
  for all using (
    exists (select 1 from profiles where profiles.id = auth.uid() and profiles.is_admin = true)
  ) with check (
    exists (select 1 from profiles where profiles.id = auth.uid() and profiles.is_admin = true)
  );

-- Storage: bucket público para los archivos adjuntos (Word, Excel, PDF, etc.).
insert into storage.buckets (id, name, public)
values ('resources', 'resources', true)
on conflict (id) do nothing;

drop policy if exists "resources_bucket_public_read" on storage.objects;
create policy "resources_bucket_public_read" on storage.objects
  for select using (bucket_id = 'resources');

drop policy if exists "resources_bucket_admin_write" on storage.objects;
create policy "resources_bucket_admin_write" on storage.objects
  for insert with check (
    bucket_id = 'resources'
    and exists (select 1 from profiles where profiles.id = auth.uid() and profiles.is_admin = true)
  );

drop policy if exists "resources_bucket_admin_delete" on storage.objects;
create policy "resources_bucket_admin_delete" on storage.objects
  for delete using (
    bucket_id = 'resources'
    and exists (select 1 from profiles where profiles.id = auth.uid() and profiles.is_admin = true)
  );

-- progress: cada usuario lee/escribe solo sus propias filas.
drop policy if exists "progress_select_own" on progress;
create policy "progress_select_own" on progress
  for select using (auth.uid() = user_id);

drop policy if exists "progress_insert_own" on progress;
create policy "progress_insert_own" on progress
  for insert with check (auth.uid() = user_id);

drop policy if exists "progress_update_own" on progress;
create policy "progress_update_own" on progress
  for update using (auth.uid() = user_id);

drop policy if exists "progress_delete_own" on progress;
create policy "progress_delete_own" on progress
  for delete using (auth.uid() = user_id);
