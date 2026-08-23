import { createContext, useContext, useState, type ReactNode } from "react";

interface SidebarState {
  abierto: boolean;
  abrir: () => void;
  cerrar: () => void;
}

const SidebarContext = createContext<SidebarState | null>(null);

/**
 * Estado del menú lateral en pantallas chicas (celular/tablet), donde el
 * sidebar se muestra como un panel deslizante en vez de estar siempre fijo.
 * En pantallas grandes el sidebar ignora este estado y queda siempre visible.
 */
export function SidebarProvider({ children }: { children: ReactNode }) {
  const [abierto, setAbierto] = useState(false);

  return (
    <SidebarContext.Provider
      value={{ abierto, abrir: () => setAbierto(true), cerrar: () => setAbierto(false) }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const ctx = useContext(SidebarContext);
  if (!ctx) throw new Error("useSidebar debe usarse dentro de <SidebarProvider>");
  return ctx;
}
