import { useCallback, useEffect, useState } from "react";
import type { RegistroTemperatura, Turno } from "../types/temperature";
import { generarDatosDeEjemplo } from "../data/seedReadings";

const STORAGE_KEY = "control-temp-registros";

function cargarInicial(): RegistroTemperatura[] {
  try {
    const guardado = localStorage.getItem(STORAGE_KEY);
    if (guardado) return JSON.parse(guardado) as RegistroTemperatura[];
  } catch {
    // localStorage no disponible o datos corruptos: seguimos con datos de ejemplo
  }
  return generarDatosDeEjemplo();
}

export function useTemperatureReadings() {
  const [registros, setRegistros] = useState<RegistroTemperatura[]>(cargarInicial);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(registros));
    } catch {
      // demo: si falla el guardado local no es crítico
    }
  }, [registros]);

  const agregarRegistro = useCallback(
    (datos: { equipoId: string; temperatura: number; turno: Turno; responsable: string }) => {
      const nuevo: RegistroTemperatura = {
        id: `manual-${Date.now()}`,
        timestamp: new Date().toISOString(),
        ...datos,
      };
      setRegistros((prev) => [...prev, nuevo]);
      return nuevo;
    },
    [],
  );

  const reiniciarDatos = useCallback(() => {
    const nuevos = generarDatosDeEjemplo();
    setRegistros(nuevos);
  }, []);

  return { registros, agregarRegistro, reiniciarDatos };
}
