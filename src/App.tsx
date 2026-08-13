import { Route, Routes } from "react-router-dom";
import { Sidebar } from "./components/Sidebar";
import { Dashboard } from "./pages/Dashboard";
import { TemperatureControl } from "./pages/TemperatureControl";
import { Placeholder } from "./pages/Placeholder";
import { Login } from "./pages/Login";
import { ConfiguracionPendiente } from "./components/ConfiguracionPendiente";
import { PantallaCargando } from "./components/PantallaCargando";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { SidebarProvider } from "./context/SidebarContext";
import { supabaseConfigurado } from "./lib/supabaseClient";
import { MODULOS } from "./data/modules";

function AppShell() {
  return (
    <SidebarProvider>
      <div className="flex h-screen w-screen overflow-hidden bg-calypso-50">
        <Sidebar />
        <main className="flex-1 overflow-hidden">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/temperatura" element={<TemperatureControl />} />
            {MODULOS.filter((m) => !m.activo).map((modulo) => (
              <Route
                key={modulo.id}
                path={modulo.path}
                element={<Placeholder modulo={modulo} />}
              />
            ))}
          </Routes>
        </main>
      </div>
    </SidebarProvider>
  );
}

function AuthGate() {
  const { session, perfil, cargando, errorPerfil } = useAuth();

  if (!session) return <Login />;
  if (cargando) return <PantallaCargando />;

  if (errorPerfil) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-calypso-50 px-4">
        <p className="max-w-sm rounded-2xl border border-rose-200 bg-white p-6 text-center text-sm text-rose-700 shadow-sm">
          {errorPerfil}
        </p>
      </div>
    );
  }

  if (!perfil) return <PantallaCargando />;

  return <AppShell />;
}

function App() {
  if (!supabaseConfigurado) return <ConfiguracionPendiente />;

  return (
    <AuthProvider>
      <AuthGate />
    </AuthProvider>
  );
}

export default App;
