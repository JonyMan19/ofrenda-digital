-- =====================================================================
--  OFRENDA DIGITAL · configuración de Supabase (se ejecuta UNA sola vez)
--  Supabase → SQL Editor → New query → pega TODO esto → Run
--
--  ⚠ ANTES de ejecutar: cambia  admin@ejemplo.com  por el correo con el
--     que vas a entrar al panel de administrador (solo ese correo podrá
--     aprobar, rechazar y borrar fotos).
-- =====================================================================

-- 1) Función que dice quién es el administrador
create or replace function public.es_admin() returns boolean
language sql stable as $$
  select coalesce(auth.jwt() ->> 'email', '') = lower('admin@ejemplo.com');
$$;

-- 2) Tabla de recuerdos
create table if not exists public.recuerdos (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  estado        text not null default 'pendiente' check (estado in ('pendiente','aprobada','rechazada')),
  tipo          text not null default 'persona'   check (tipo in ('persona','mascota')),
  nombre        text not null check (char_length(nombre) between 1 and 60),
  nacimiento    text not null default '' check (char_length(nacimiento) <= 30),
  fallecimiento text not null default '' check (char_length(fallecimiento) <= 30),
  dedicatoria   text not null default '' check (char_length(dedicatoria) <= 200),
  archivo       text not null check (archivo ~ '^[0-9a-fA-F-]{36}\.jpg$')
);

alter table public.recuerdos enable row level security;

grant usage on schema public to anon, authenticated;
grant insert, select on public.recuerdos to anon;
grant select, insert, update, delete on public.recuerdos to authenticated;

drop policy if exists "publico envia"        on public.recuerdos;
drop policy if exists "publico ve aprobadas" on public.recuerdos;
drop policy if exists "admin todo"           on public.recuerdos;

-- Cualquiera puede ENVIAR un recuerdo, pero siempre entra como "pendiente"
create policy "publico envia" on public.recuerdos
  for insert to anon with check (estado = 'pendiente');
-- El público (la pantalla) solo puede VER las aprobadas
create policy "publico ve aprobadas" on public.recuerdos
  for select to anon using (estado = 'aprobada');
-- El administrador puede todo
create policy "admin todo" on public.recuerdos
  for all to authenticated using (public.es_admin()) with check (public.es_admin());

-- 3) Carpeta (bucket) de fotos: pública para leer, máx. 5 MB, solo JPG
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ofrendas', 'ofrendas', true, 5242880, array['image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg'];

drop policy if exists "publico sube fotos"  on storage.objects;
drop policy if exists "admin borra fotos"   on storage.objects;

create policy "publico sube fotos" on storage.objects
  for insert to anon with check (bucket_id = 'ofrendas');
create policy "admin borra fotos" on storage.objects
  for delete to authenticated using (bucket_id = 'ofrendas' and public.es_admin());
