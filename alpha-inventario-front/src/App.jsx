import { useEffect } from "react";
import { Route, Routes } from "react-router-dom";
import { urlServicios } from "./config/urls.js";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import Layout from "./components/Layout.jsx";
import Inventario from "./pages/Inventario.jsx";
import Reportes from "./pages/Reportes.jsx";
import Guarderia from "./pages/Guarderia.jsx";
import Citas from "./pages/Citas.jsx";
import AgendarCita from "./pages/AgendarCita.jsx";

function Protegida({ children, roles }) {
  const { usuario, cargando } = useAuth();
  if (cargando) return null;
  if (!usuario) return <Servicios path="/login" next={window.location.href} />;
  if (roles && !roles.includes(usuario.rol)) return <Servicios />;
  return children;
}

function Servicios({ path, next }) {
  useEffect(() => window.location.replace(urlServicios(path, next)), [path, next]);
  return null;
}

export default function App() {
  return <AuthProvider><Routes>
    <Route path="/login" element={<Servicios path="/login" />} />
    <Route path="/registro" element={<Servicios path="/registro" />} />
    <Route path="/" element={<Protegida><Layout /></Protegida>}>
      <Route index element={<Servicios />} />
      <Route path="panel" element={<Servicios />} />
      <Route path="inventario" element={<Protegida roles={["GERENTE"]}><Inventario /></Protegida>} />
      <Route path="reportes" element={<Protegida roles={["GERENTE"]}><Reportes /></Protegida>} />
      <Route path="reportes/inventario" element={<Protegida roles={["GERENTE"]}><Reportes /></Protegida>} />
      <Route path="guarderia" element={<Protegida roles={["GERENTE", "RECEPCIONISTA"]}><Guarderia /></Protegida>} />
      <Route path="citas" element={<Protegida roles={["GERENTE", "RECEPCIONISTA"]}><Citas /></Protegida>} />
      <Route path="agendar" element={<Protegida roles={["USUARIO"]}><AgendarCita /></Protegida>} />
      <Route path="mi-cuenta/citas" element={<Protegida roles={["USUARIO"]}><AgendarCita /></Protegida>} />
    </Route>
    <Route path="*" element={<Servicios />} />
  </Routes></AuthProvider>;
}
