-- ============================================================================
-- EnNormaHoy — esquema de Supabase para el piloto (Control de Temperatura)
-- ============================================================================
-- Cómo usar este archivo:
--   1. Entra a tu proyecto de Supabase → SQL Editor → New query.
--   2. Pega todo este archivo y presiona "Run". Se puede correr una sola vez
--      de punta a punta (usa "if not exists" / "or replace" donde aplica).
--   3. Sigue las instrucciones al final del archivo para crear las 4 cuentas
--      y sus perfiles (sede/rol).
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. profiles — a qué sede pertenece cada cuenta, y si es "sede" o "admin"
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  sede text,
  role text not null default 'sede' check (role in ('sede', 'admin')),
  created_at timestamptz not null default now(),
  constraint sede_requerida_si_no_es_admin
    check (role = 'admin' or sede is not null)
);

comment on table public.profiles is
  'Un perfil por cuenta de auth.users: a qué sede pertenece y su rol (sede/admin).';

alter table public.profiles enable row level security;

drop policy if exists "profiles: cada usuario ve su propio perfil" on public.profiles;
create policy "profiles: cada usuario ve su propio perfil"
  on public.profiles
  for select
  using (auth.uid() = id);

-- ----------------------------------------------------------------------------
-- 2. Funciones de apoyo para las políticas RLS de más abajo.
--    security definer: se ejecutan con permisos para leer public.profiles
--    directamente (sin depender de la política de arriba), evitando
--    recursión y dejando la lectura del propio perfil como algo confiable
--    en cualquier tabla que las use.
-- ----------------------------------------------------------------------------
create or replace function public.mi_sede()
returns text
language sql
security definer
stable
set search_path = public
as $$
  select sede from public.profiles where id = auth.uid();
$$;

create or replace function public.es_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select coalesce(
    (select role from public.profiles where id = auth.uid()) = 'admin',
    false
  );
$$;

-- ----------------------------------------------------------------------------
-- 3. registros_temperatura — cada lectura de temperatura registrada
-- ----------------------------------------------------------------------------
create table if not exists public.registros_temperatura (
  id uuid primary key default gen_random_uuid(),
  sede text not null,
  equipo_id text not null,
  temperatura numeric(5, 1) not null,
  turno text not null check (turno in ('Mañana', 'Tarde', 'Noche')),
  responsable text not null,
  user_id uuid not null default auth.uid() references auth.users (id),
  created_at timestamptz not null default now()
);

comment on table public.registros_temperatura is
  'Cada registro manual de temperatura de un refrigerador/congelador, asociado a una sede.';
comment on column public.registros_temperatura.equipo_id is
  'Id del equipo del catálogo fijo en el frontend (src/data/equipos.ts), no hay tabla de equipos en la base.';

create index if not exists registros_temperatura_sede_fecha_idx
  on public.registros_temperatura (sede, created_at desc);
create index if not exists registros_temperatura_equipo_fecha_idx
  on public.registros_temperatura (equipo_id, created_at desc);

alter table public.registros_temperatura enable row level security;

drop policy if exists "registros: leer propia sede o todas si admin" on public.registros_temperatura;
create policy "registros: leer propia sede o todas si admin"
  on public.registros_temperatura
  for select
  using (public.es_admin() or sede = public.mi_sede());

drop policy if exists "registros: insertar solo en la propia sede" on public.registros_temperatura;
create policy "registros: insertar solo en la propia sede"
  on public.registros_temperatura
  for insert
  with check (user_id = auth.uid() and sede = public.mi_sede());

-- No se agregan políticas de update/delete: por defecto, con RLS activo y sin
-- política, esos comandos quedan bloqueados para todos (ni sede ni admin
-- pueden editar/borrar registros desde la app). Suficiente para el piloto.

-- ----------------------------------------------------------------------------
-- 4. Realtime (opcional pero recomendado): permite que el panel se actualice
--    solo cuando llega un registro nuevo, sin recargar la página.
-- ----------------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'registros_temperatura'
  ) then
    alter publication supabase_realtime add table public.registros_temperatura;
  end if;
end $$;

-- ============================================================================
-- CONFIGURACIÓN MANUAL QUE TE TOCA A TI (no se puede hacer desde este script)
-- ============================================================================
-- Paso A — Crear las 4 cuentas:
--   Dashboard → Authentication → Users → Add user → Create new user.
--   Crea 4 usuarios con email + contraseña, por ejemplo:
--     sede1@ennormahoy.cl
--     sede2@ennormahoy.cl
--     sede3@ennormahoy.cl
--     admin@ennormahoy.cl
--   (Puedes usar los correos que prefieras, no tienen que ser estos.)
--   Marca "Auto Confirm User" al crearlos para que puedan iniciar sesión
--   de inmediato sin flujo de verificación por correo.
--
-- Paso B — Crear su perfil (sede/rol). Para cada usuario creado, copia su
--   "User UID" desde Authentication → Users, y corre (reemplazando el UID
--   y, si quieres, el nombre de sede):
--
--   insert into public.profiles (id, sede, role) values
--     ('UID-DEL-USUARIO-SEDE-1', 'Sede 1', 'sede'),
--     ('UID-DEL-USUARIO-SEDE-2', 'Sede 2', 'sede'),
--     ('UID-DEL-USUARIO-SEDE-3', 'Sede 3', 'sede'),
--     ('UID-DEL-USUARIO-ADMIN',  null,     'admin');
--
-- Con eso, cada cuenta de sede solo verá/insertará sus propios registros de
-- temperatura, y la cuenta admin verá las 3 sedes juntas.
-- ============================================================================
