# SeguriChef — Demo

Demo clickeable de un SaaS multi-tenant de seguridad alimentaria para restaurantes en Chile.

## Alcance de esta demo

- **Dashboard** con navegación a los 6 módulos del producto (estructura visual).
- **Control de Temperatura** — único módulo 100% funcional:
  - Formulario de registro (equipo, temperatura, turno, hora automática).
  - Gráfico de línea de tiempo por equipo (Recharts), con banda de rango seguro.
  - Alerta visual cuando hay 3 o más lecturas consecutivas fuera de rango.
  - Datos de ejemplo precargados (persisten en `localStorage` del navegador).
- Los otros 5 módulos (Higiene del personal, Limpieza y desinfección, Control de
  plagas, Mantención de equipos, Capacitación) se muestran como pantallas
  "Próximamente".

No incluye: autenticación real, base de datos persistente, multi-tenant, ni
fotos reales.

## Correr localmente

```bash
npm install
npm run dev
```

Luego abre `http://localhost:5173`.

## Stack

Vite + React + TypeScript + Tailwind CSS v4 + Recharts + React Router.
