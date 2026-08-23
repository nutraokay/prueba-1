/**
 * Catálogo fijo de sedes del piloto. No hay creación de sedes desde la
 * interfaz — las cuentas y su sede se configuran a mano en Supabase
 * (ver supabase/schema.sql). Si más adelante agregas o renombras una sede,
 * actualiza esta lista para que coincida con la columna `sede` usada en los
 * perfiles de Supabase.
 */
export const SEDES = ["Sede 1", "Sede 2", "Sede 3"] as const;
