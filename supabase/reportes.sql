-- Tabla de reportes del campus y sus politicas de seguridad (RLS).
-- Ejecutar completo en Supabase: SQL Editor > New query > Run.

create table if not exists public.reportes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,

  -- Reporte
  categoria text not null check (categoria in ('Obstáculo', 'Infraestructura', 'Otro')),
  descripcion text not null check (char_length(descripcion) between 5 and 160),

  -- Ubicacion
  latitud double precision not null check (latitud between -90 and 90),
  longitud double precision not null check (longitud between -180 and 180),

  -- Acelerometro (m/s2)
  accel_x double precision not null,
  accel_y double precision not null,
  accel_z double precision not null,

  -- Clima y elevacion (Open-Meteo)
  temperatura_c double precision not null,
  humedad_pct double precision not null,
  elevacion_m double precision not null
);

create index if not exists reportes_created_at_idx on public.reportes (created_at desc);

alter table public.reportes enable row level security;

-- Cualquier usuario con sesion ve todos los reportes del campus en el mapa.
drop policy if exists "ver reportes" on public.reportes;
create policy "ver reportes"
  on public.reportes for select
  to authenticated
  using (true);

-- Cada usuario solo puede crear reportes a su nombre.
drop policy if exists "crear mis reportes" on public.reportes;
create policy "crear mis reportes"
  on public.reportes for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- Cada usuario solo puede borrar sus propios reportes.
drop policy if exists "borrar mis reportes" on public.reportes;
create policy "borrar mis reportes"
  on public.reportes for delete
  to authenticated
  using ((select auth.uid()) = user_id);
