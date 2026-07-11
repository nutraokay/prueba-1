import type { Equipo } from "../types/temperature";

export const EQUIPOS: Equipo[] = [
  {
    id: "camara-refrigeracion",
    nombre: "Cámara de Refrigeración Principal",
    tipo: "Refrigerador",
    ubicacion: "Cocina fría",
    tempMin: 0,
    tempMax: 5,
  },
  {
    id: "congelador-vertical",
    nombre: "Congelador Vertical",
    tipo: "Congelador",
    ubicacion: "Bodega",
    tempMin: -18,
    tempMax: -15,
  },
  {
    id: "refrigerador-barra",
    nombre: "Refrigerador Barra / Bebidas",
    tipo: "Refrigerador",
    ubicacion: "Salón",
    tempMin: 1,
    tempMax: 6,
  },
  {
    id: "congelador-insumos",
    nombre: "Congelador Horizontal Insumos",
    tipo: "Congelador",
    ubicacion: "Bodega",
    tempMin: -20,
    tempMax: -16,
  },
];

export const TURNOS = ["Mañana", "Tarde", "Noche"] as const;

export const RESPONSABLES = ["María Torres", "Juan Pérez", "Camila Soto", "Diego Ramírez"];
