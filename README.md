# EnNormaHoy — Piloto

Panel de gestión sanitaria para restaurantes, con autenticación real y persistencia
en Supabase. Piloto para 3 sedes + 1 cuenta administradora.

## Qué incluye

- **Dashboard** con navegación a los 6 módulos del producto (5 son pantallas
  "Próximamente").
- **Control de Temperatura** — único módulo 100% funcional, conectado a Supabase:
  - Cada sede administra su propio catálogo de refrigeradores/congeladores
    (crear, editar, archivar) — no hay equipos predeterminados en el código.
  - Formulario de registro (equipo, temperatura, turno, hora automática).
  - Gráfico de historial por equipo (Recharts), con banda de rango seguro.
  - Alerta visual cuando hay 3 o más lecturas consecutivas fuera de rango.
  - Se actualiza en vivo (Realtime) cuando llega un registro nuevo.
- **Login** con email + contraseña (Supabase Auth).
- **Multi-sede**: cada cuenta de sede solo ve y registra los datos de su propia
  sede (Row Level Security). La cuenta admin ve las 3 sedes juntas y puede
  cambiar entre ellas para comparar.

No incluye: creación de sedes desde la interfaz, edición/borrado de registros,
ni los otros 5 módulos funcionales — este es un piloto para validar con 3
sedes reales, no un producto final.

## Configurar Supabase (una sola vez)

1. Crea un proyecto en [supabase.com](https://supabase.com) (plan gratuito).
2. En **SQL Editor**, pega y ejecuta el contenido completo de
   [`supabase/schema.sql`](./supabase/schema.sql). Crea las tablas
   `profiles` y `registros_temperatura`, sus políticas de seguridad (RLS) y
   dos funciones de apoyo.
3. Corre también [`supabase/002_equipos.sql`](./supabase/002_equipos.sql) —
   agrega la tabla `equipos` (el catálogo de refrigeradores/congeladores que
   cada sede administra desde la app).
4. En **Authentication → Users → Add user**, crea las 4 cuentas (marca
   "Auto Confirm User" para que puedan entrar sin verificar el correo):
   - `sede1@...`, `sede2@...`, `sede3@...` (una por sede)
   - `admin@...` (tu cuenta)
5. Por cada usuario creado, copia su **User UID** y en el SQL Editor corre
   (reemplazando los UID):
   ```sql
   insert into public.profiles (id, sede, role) values
     ('UID-SEDE-1', 'Sede 1', 'sede'),
     ('UID-SEDE-2', 'Sede 2', 'sede'),
     ('UID-SEDE-3', 'Sede 3', 'sede'),
     ('UID-ADMIN',  null,     'admin');
   ```
   Los nombres `'Sede 1'`, `'Sede 2'`, `'Sede 3'` deben coincidir con
   `src/data/sedes.ts` si los cambias.
6. En **Project Settings → API**, copia la **Project URL** y la **anon public
   key**.

## Correr localmente

```bash
cp .env.example .env      # pega ahí la URL y la anon key del paso anterior
npm install
npm run dev
```

Abre `http://localhost:5173` e inicia sesión con una de las 4 cuentas.

Si `.env` no existe o está incompleto, la app muestra una pantalla explicando
qué falta en vez de romperse.

## Stack

Vite + React + TypeScript + Tailwind CSS v4 + Recharts + React Router +
Supabase (Auth + Postgres + Realtime).
