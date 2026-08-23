-- ============================================================================
-- EnNormaHoy — equipos configurables por sede
-- ============================================================================
-- Esto se AGREGA a lo que ya corriste en supabase/schema.sql, no lo reemplaza.
-- Cómo usar: SQL Editor → New query → pega todo este archivo → Run.
--
-- Qué hace: reemplaza el catálogo fijo de 4 refrigeradores/congeladores
-- (que antes vivía en el código) por una tabla real. Cada sede puede crear,
-- renombrar y editar sus propios equipos. "Eliminar" un equipo en realidad
-- lo archiva (no lo borra), para no perder el historial de temperaturas
-- que ya se registró en él — importante para una eventual fiscalización.
-- ============================================================================

create table if not exists public.equipos (
  id uuid primary key default gen_random_uuid(),
  sede text not null,
  nombre text not null,
  tipo text not null check (tipo in ('Refrigerador', 'Congelador')),
  ubicacion text,
  temp_min numeric(5, 1) not null,
  temp_max numeric(5, 1) not null,
  archivado boolean not null default false,
  user_id uuid not null default auth.uid() references auth.users (id),
  created_at timestamptz not null default now(),
  constraint rango_valido check (temp_min < temp_max)
);

comment on table public.equipos is
  'Refrigeradores/congeladores configurados por cada sede. archivado=true significa que ya no se usa, pero se conserva por el historial de registros_temperatura asociado.';
comment on column public.registros_temperatura.equipo_id is
  'Id de una fila en public.equipos (guardado como texto, sin foreign key formal para no romper registros de pruebas anteriores).';

create index if not exists equipos_sede_idx on public.equipos (sede, archivado);

alter table public.equipos enable row level security;

drop policy if exists "equipos: leer propia sede o todas si admin" on public.equipos;
create policy "equipos: leer propia sede o todas si admin"
  on public.equipos
  for select
  using (public.es_admin() or sede = public.mi_sede());

drop policy if exists "equipos: crear en la propia sede" on public.equipos;
create policy "equipos: crear en la propia sede"
  on public.equipos
  for insert
  with check (user_id = auth.uid() and sede = public.mi_sede());

drop policy if exists "equipos: editar los de la propia sede" on public.equipos;
create policy "equipos: editar los de la propia sede"
  on public.equipos
  for update
  using (sede = public.mi_sede())
  with check (sede = public.mi_sede());

-- A propósito no hay política de "delete": desde la app solo se archiva
-- (update archivado = true). El admin no tiene política de insert/update,
-- así que solo puede ver, igual que con los registros de temperatura.

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'equipos'
  ) then
    alter publication supabase_realtime add table public.equipos;
  end if;
end $$;
