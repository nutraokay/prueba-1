import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabaseClient";
import type { Perfil } from "../types/auth";

interface AuthState {
  session: Session | null;
  user: User | null;
  perfil: Perfil | null;
  /** true mientras se resuelve la sesión inicial o el perfil tras login */
  cargando: boolean;
  errorPerfil: string | null;
  iniciarSesion: (email: string, password: string) => Promise<{ error: string | null }>;
  cerrarSesion: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [cargando, setCargando] = useState(true);
  const [errorPerfil, setErrorPerfil] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!activo) return;
      setSession(data.session);
      if (!data.session) setCargando(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nuevaSesion) => {
      if (!activo) return;
      setSession(nuevaSesion);
      if (!nuevaSesion) {
        setPerfil(null);
        setCargando(false);
      }
    });

    return () => {
      activo = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session?.user) return;

    let activo = true;
    setCargando(true);
    setErrorPerfil(null);

    supabase
      .from("profiles")
      .select("id, sede, role")
      .eq("id", session.user.id)
      .single()
      .then(({ data, error }) => {
        if (!activo) return;
        if (error || !data) {
          setErrorPerfil(
            "No encontramos un perfil (sede/rol) para esta cuenta. Pide al administrador que revise la tabla profiles en Supabase.",
          );
          setPerfil(null);
        } else {
          setPerfil(data);
        }
        setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [session?.user]);

  async function iniciarSesion(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: traducirErrorLogin(error.message) };
    return { error: null };
  }

  async function cerrarSesion() {
    await supabase.auth.signOut();
    setPerfil(null);
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        perfil,
        cargando,
        errorPerfil,
        iniciarSesion,
        cerrarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

function traducirErrorLogin(mensaje: string): string {
  if (mensaje.toLowerCase().includes("invalid login credentials")) {
    return "Correo o contraseña incorrectos.";
  }
  return mensaje;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
