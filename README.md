# Mi registro diario — Piloto

Aplicación web personal, de un solo usuario, para acompañar el proceso de
dejar de consumir marihuana registrando sensaciones (positivas y cravings)
hora a hora, y para ir viendo patrones a lo largo de las semanas.

## Funcionalidad de este piloto

- **Calendario mensual** navegable, con un punto de color por día que resume
  el balance (más calma, más cravings, o mixto).
- **Registro rápido** (botón "+" flotante, o desde el detalle de un día):
  elegís entre "sensación positiva" o "craving", intensidad, hora (automática
  y editable), texto libre y contexto opcional.
- **Detalle diario**: todas las entradas de un día, ordenadas por hora,
  editables y eliminables con un toque.
- **Resumen semanal**: conteo de positivas vs. cravings, intensidad
  promedio, franja horaria con más cravings.
- **Tendencia** de las últimas 8 semanas (gráfico).
- **Ranking de estrategias** para resolver cravings, ordenado por qué tan
  seguido funcionaron.
- **Muro de logros**: las sensaciones positivas más intensas registradas.
- **Exportar** todos los datos a JSON o CSV para respaldo externo.

Los datos se guardan solo en `localStorage` del navegador — no hay backend,
login ni sincronización en la nube.

## Correr localmente

```bash
npm install
npm run dev
```

Luego abre `http://localhost:5173`.

## Stack

Vite + React + TypeScript + Tailwind CSS v4 + Recharts.
