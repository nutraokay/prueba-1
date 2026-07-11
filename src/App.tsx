import { Route, Routes } from "react-router-dom";
import { Sidebar } from "./components/Sidebar";
import { Dashboard } from "./pages/Dashboard";
import { TemperatureControl } from "./pages/TemperatureControl";
import { Placeholder } from "./pages/Placeholder";
import { MODULOS } from "./data/modules";

function App() {
  return (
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
  );
}

export default App;
