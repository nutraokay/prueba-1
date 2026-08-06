import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/AuthContext";
import type { RegistroTemperatura, Turno } from "../types/temperature";

interface FilaRegistroTemperatura {
  id: string;
  sede: string;
  equipo_id: string;
  temperatura: number;
  turno: Turno;
  responsable: string;
  created_at: string;
}

function desdeFila(fila: FilaRegistroTemperatura): RegistroTemperatura {
  return {
    id: fila.id,
    sede: fila.sede,
    equipoId: fila.equipo_id,
    temperatura: Number(fila.temperatura),
    turno: fila.turno,
    responsable: fila.responsable,
    timestamp: fila.created_at,
  };
}

export function useTemperatureReadings() {
  const { perfil } = useAuth();
  const [registros, setRegistros] = useState<RegistroTemperatura[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const recargar = useCallback(async () => {
    setCargando(true);
    setError(null);

    // RLS ya limita lo que devuelve Supabase a la sede de la cuenta (o a
    // todas las sedes si es admin), así que no hace falta filtrar acá.
    const { data, error } = await supabase
      .from("registros_temperatura")
      .select("id, sede, equipo_id, temperatura, turno, responsable, created_at")
      .order("created_at", { ascending: true });

    if (error) {
      setError("No pudimos cargar los registros de temperatura. Intenta de nuevo.");
      setRegistros([]);
    } else {
      setRegistros((data ?? []).map(desdeFila));
    }
    setCargando(false);
  }, []);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  // Realtime: cuando llega un registro nuevo (de esta sede o, si eres admin,
  // de cualquiera), refresca la lista sin que el usuario tenga que recargar.
  useEffect(() => {
    const canal = supabase
      .channel("registros_temperatura_cambios")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "registros_temperatura" },
        () => void recargar(),
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(canal);
    };
  }, [recargar]);

  const agregarRegistro = useCallback(
    async (datos: { equipoId: string; temperatura: number; turno: Turno; responsable: string }) => {
      if (!perfil?.sede) {
        return { error: "Tu cuenta no tiene una sede asignada; no puedes registrar lecturas." };
      }

      const { error } = await supabase.from("registros_temperatura").insert({
        sede: perfil.sede,
        equipo_id: datos.equipoId,
        temperatura: datos.temperatura,
        turno: datos.turno,
        responsable: datos.responsable,
      });

      if (error) {
        return { error: "No se pudo guardar el registro. Intenta de nuevo." };
      }

      await recargar();
      return { error: null };
    },
    [perfil?.sede, recargar],
  );

  return { registros, cargando, error, agregarRegistro, recargar };
}
