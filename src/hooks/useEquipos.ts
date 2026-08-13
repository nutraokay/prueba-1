import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../context/AuthContext";
import type { DatosEquipo, Equipo } from "../types/temperature";

interface FilaEquipo {
  id: string;
  sede: string;
  nombre: string;
  tipo: Equipo["tipo"];
  ubicacion: string | null;
  temp_min: number;
  temp_max: number;
  archivado: boolean;
}

function desdeFila(fila: FilaEquipo): Equipo {
  return {
    id: fila.id,
    sede: fila.sede,
    nombre: fila.nombre,
    tipo: fila.tipo,
    ubicacion: fila.ubicacion ?? "",
    tempMin: Number(fila.temp_min),
    tempMax: Number(fila.temp_max),
    archivado: fila.archivado,
  };
}

const COLUMNAS = "id, sede, nombre, tipo, ubicacion, temp_min, temp_max, archivado";

export function useEquipos() {
  const { perfil } = useAuth();
  const [todos, setTodos] = useState<Equipo[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const recargar = useCallback(async () => {
    setCargando(true);
    setError(null);

    const { data, error } = await supabase
      .from("equipos")
      .select(COLUMNAS)
      .order("created_at", { ascending: true });

    if (error) {
      setError("No pudimos cargar los equipos. Intenta de nuevo.");
      setTodos([]);
    } else {
      setTodos((data ?? []).map(desdeFila));
    }
    setCargando(false);
  }, []);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  useEffect(() => {
    const canal = supabase
      .channel("equipos_cambios")
      .on("postgres_changes", { event: "*", schema: "public", table: "equipos" }, () => void recargar())
      .subscribe();

    return () => {
      void supabase.removeChannel(canal);
    };
  }, [recargar]);

  const equipos = useMemo(() => todos.filter((e) => !e.archivado), [todos]);
  const equiposArchivados = useMemo(() => todos.filter((e) => e.archivado), [todos]);

  const crearEquipo = useCallback(
    async (datos: DatosEquipo) => {
      if (!perfil?.sede) {
        return { error: "Tu cuenta no tiene una sede asignada; no puedes crear equipos." };
      }
      const { error } = await supabase.from("equipos").insert({
        sede: perfil.sede,
        nombre: datos.nombre,
        tipo: datos.tipo,
        ubicacion: datos.ubicacion || null,
        temp_min: datos.tempMin,
        temp_max: datos.tempMax,
      });
      if (error) return { error: "No se pudo crear el equipo. Revisa que el rango sea válido." };
      await recargar();
      return { error: null };
    },
    [perfil?.sede, recargar],
  );

  const editarEquipo = useCallback(
    async (id: string, datos: DatosEquipo) => {
      const { error } = await supabase
        .from("equipos")
        .update({
          nombre: datos.nombre,
          tipo: datos.tipo,
          ubicacion: datos.ubicacion || null,
          temp_min: datos.tempMin,
          temp_max: datos.tempMax,
        })
        .eq("id", id);
      if (error) return { error: "No se pudo guardar el cambio. Revisa que el rango sea válido." };
      await recargar();
      return { error: null };
    },
    [recargar],
  );

  const archivarEquipo = useCallback(
    async (id: string, archivado: boolean) => {
      const { error } = await supabase.from("equipos").update({ archivado }).eq("id", id);
      if (error) return { error: "No se pudo actualizar el equipo." };
      await recargar();
      return { error: null };
    },
    [recargar],
  );

  return { equipos, equiposArchivados, cargando, error, crearEquipo, editarEquipo, archivarEquipo };
}
