export type EntryType = "positiva" | "craving";

export type Intensity = "baja" | "media" | "alta";

export type CravingResult = "funcionó" | "parcial" | "no funcionó";

export interface Entry {
  id: string;
  /** YYYY-MM-DD, local date */
  date: string;
  /** HH:mm, local time */
  time: string;
  type: EntryType;
  intensity: Intensity;
  /** positiva: qué pasó / qué sentí — craving: qué hice para resolverlo */
  text: string;
  /** lugar, actividad, con quién, disparador, estado de ánimo previo, etc. */
  context?: string;
  /** only meaningful for type === "craving" */
  result?: CravingResult;
  createdAt: number;
}

export type NewEntry = Omit<Entry, "id" | "createdAt">;
