import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import Layout from "./components/Layout.jsx";
import Login from "./pages/Login.jsx";
import Registro from "./pages/Registro.jsx";
import Inventario from "./pages/Inventario.jsx";
import Reportes from "./pages/Reportes.jsx";
import Guarderia from "./pages/Guarderia.jsx";
import Citas from "./pages/Citas.jsx";
import AgendarCita from "./pages/AgendarCita.jsx";
import Inicio from "./pages/Inicio.jsx";

function Protegida({ children, roles }) {
  const { usuario, cargando } = useAuth();
  const { pathname, search, hash } = useLocation();
  if (cargando) return null;
  if (!usuario) return <Navigate to="/login" replace state={{ from: pathname + search + hash }} />;
  if (roles && !roles.includes(usuario.rol)) return <Navigate to="/panel" replace />;
  return children;
}

export default function App() {
  return <AuthProvider><Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/registro" element={<Registro />} />
    <Route path="/" element={<Protegida><Layout /></Protegida>}>
      <Route index element={<Navigate to="/panel" replace />} />
      <Route path="panel" element={<Inicio />} />
      <Route path="inventario" element={<Protegida roles={["GERENTE"]}><Inventario /></Protegida>} />
      <Route path="reportes" element={<Protegida roles={["GERENTE"]}><Reportes /></Protegida>} />
      <Route path="reportes/inventario" element={<Protegida roles={["GERENTE"]}><Reportes /></Protegida>} />
      <Route path="guarderia" element={<Protegida roles={["GERENTE", "RECEPCIONISTA"]}><Guarderia /></Protegida>} />
      <Route path="citas" element={<Protegida roles={["GERENTE", "RECEPCIONISTA"]}><Citas /></Protegida>} />
      <Route path="agendar" element={<Protegida roles={["USUARIO"]}><AgendarCita /></Protegida>} />
      <Route path="mi-cuenta/citas" element={<Protegida roles={["USUARIO"]}><AgendarCita /></Protegida>} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></AuthProvider>;
}
