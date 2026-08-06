export type Rol = "sede" | "admin";

export interface Perfil {
  id: string;
  sede: string | null;
  role: Rol;
}
