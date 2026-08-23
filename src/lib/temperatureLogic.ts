import type { Equipo, RegistroConEstado, RegistroTemperatura } from "../types/temperature";

export const UMBRAL_ALERTA_SOSTENIDA = 3;

export function estaFueraDeRango(equipo: Equipo, temperatura: number): boolean {
  return temperatura < equipo.tempMin || temperatura > equipo.tempMax;
}

/**
 * Historial de un equipo, opcionalmente acotado a una sede (necesario en la
 * vista admin: el mismo `equipoId` existe físicamente en cada sede, así que
 * sin filtrar por sede se mezclarían lecturas de refrigeradores distintos).
 */
export function conEstado(
  equipo: Equipo,
  registros: RegistroTemperatura[],
  sede?: string,
): RegistroConEstado[] {
  return registros
    .filter((r) => r.equipoId === equipo.id && (sede === undefined || r.sede === sede))
    .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
    .map((r) => ({ ...r, fueraDeRango: estaFueraDeRango(equipo, r.temperatura) }));
}

/**
 * Alerta sostenida: las últimas N lecturas consecutivas del equipo están
 * fuera de rango (no basta una lectura aislada fuera de rango).
 */
export function tieneAlertaSostenida(
  registrosOrdenados: RegistroConEstado[],
  umbral = UMBRAL_ALERTA_SOSTENIDA,
): boolean {
  if (registrosOrdenados.length < umbral) return false;
  const ultimos = registrosOrdenados.slice(-umbral);
  return ultimos.every((r) => r.fueraDeRango);
}

export type EstadoEquipo = "ok" | "atencion" | "alerta";

export function estadoDeEquipo(registrosOrdenados: RegistroConEstado[]): EstadoEquipo {
  if (registrosOrdenados.length === 0) return "ok";
  if (tieneAlertaSostenida(registrosOrdenados)) return "alerta";
  const ultimo = registrosOrdenados[registrosOrdenados.length - 1];
  if (ultimo.fueraDeRango) return "atencion";
  return "ok";
}
