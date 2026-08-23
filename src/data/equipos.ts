// El catálogo de equipos (refrigeradores/congeladores) ya no es fijo: cada
// sede lo administra desde la app (ver src/hooks/useEquipos.ts), guardado en
// la tabla public.equipos de Supabase.

export const TURNOS = ["Mañana", "Tarde", "Noche"] as const;

export const RESPONSABLES = ["María Torres", "Juan Pérez", "Camila Soto", "Diego Ramírez"];
