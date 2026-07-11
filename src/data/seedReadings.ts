import type { RegistroTemperatura, Turno } from "../types/temperature";
import { EQUIPOS, RESPONSABLES } from "./equipos";

const HORAS_TURNO: Record<Turno, [number, number]> = {
  Mañana: [8, 10],
  Tarde: [14, 16],
  Noche: [20, 22],
};

const EQUIPO_CON_FALLA = "refrigerador-barra";
const LECTURAS_FALLA_SOSTENIDA = 4;

let seedCounter = 0;
function nextId(): string {
  seedCounter += 1;
  return `seed-${seedCounter}`;
}

function pick<T>(arr: readonly T[], i: number): T {
  return arr[i % arr.length];
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/**
 * Genera un valor "normal" dentro del rango del equipo, con algo de variación
 * pero sin tocar los bordes, para que se vea como una operación sana.
 */
function valorNormal(min: number, max: number, jitterSeed: number): number {
  const centro = (min + max) / 2;
  const amplitud = (max - min) / 2 - 0.4;
  const onda = Math.sin(jitterSeed * 1.37) * amplitud * 0.6;
  return round1(centro + onda);
}

export function generarDatosDeEjemplo(): RegistroTemperatura[] {
  const registros: RegistroTemperatura[] = [];
  const ahora = new Date();
  const DIAS_HISTORIAL = 5;

  EQUIPOS.forEach((equipo, equipoIdx) => {
    let contadorTurno = 0;

    for (let diasAtras = DIAS_HISTORIAL; diasAtras >= 0; diasAtras--) {
      const fecha = new Date(ahora);
      fecha.setDate(fecha.getDate() - diasAtras);

      (Object.keys(HORAS_TURNO) as Turno[]).forEach((turno) => {
        const [horaInicio, horaFin] = HORAS_TURNO[turno];

        [horaInicio, horaFin].forEach((hora, idxRegistro) => {
          const timestamp = new Date(fecha);
          timestamp.setHours(hora, idxRegistro === 0 ? 5 : 40, 0, 0);

          // Nunca generamos registros con hora futura respecto al momento actual,
          // para que un registro nuevo cargado a mano siempre quede como el más reciente.
          if (timestamp.getTime() > ahora.getTime()) return;

          contadorTurno += 1;

          registros.push({
            id: nextId(),
            equipoId: equipo.id,
            temperatura: valorNormal(equipo.tempMin, equipo.tempMax, contadorTurno + equipoIdx * 7),
            turno,
            timestamp: timestamp.toISOString(),
            responsable: pick(RESPONSABLES, contadorTurno + equipoIdx),
          });
        });
      });
    }
  });

  registros.sort((a, b) => a.timestamp.localeCompare(b.timestamp));

  // Caso de demo: falla sostenida en el refrigerador de barra. Forzamos que
  // las últimas lecturas registradas de ese equipo (las más recientes en el
  // tiempo, sea cual sea la hora actual) queden fuera de rango, simulando
  // una puerta mal cerrada que dispara la temperatura.
  const equipoFalla = EQUIPOS.find((e) => e.id === EQUIPO_CON_FALLA);
  if (equipoFalla) {
    const indicesEquipoFalla = registros
      .map((r, i) => (r.equipoId === EQUIPO_CON_FALLA ? i : -1))
      .filter((i) => i !== -1);

    const ultimosIndices = indicesEquipoFalla.slice(-LECTURAS_FALLA_SOSTENIDA);
    ultimosIndices.forEach((idx, orden) => {
      registros[idx] = {
        ...registros[idx],
        temperatura: round1(equipoFalla.tempMax + 2.2 + orden * 0.6),
      };
    });
  }

  return registros;
}
