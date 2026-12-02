import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { CalendarDays, ClipboardList, Dog, LayoutDashboard, LogOut, Package, UserRound, BarChart3, ArrowUpRight } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { FRONT_SERVICIOS } from "../config/urls.js";

const enlaces = [
  { to: "/panel", etiqueta: "Inicio", icono: LayoutDashboard, roles: ["GERENTE", "RECEPCIONISTA", "USUARIO"] },
  { to: "/inventario", etiqueta: "Inventario", icono: Package, roles: ["GERENTE"] },
  { to: "/reportes/inventario", etiqueta: "Reportes", icono: BarChart3, roles: ["GERENTE"] },
  { to: "/guarderia", etiqueta: "Guardería", icono: Dog, roles: ["GERENTE", "RECEPCIONISTA"] },
  { to: "/citas", etiqueta: "Citas", icono: CalendarDays, roles: ["GERENTE", "RECEPCIONISTA"] },
  { to: "/mi-cuenta/citas", etiqueta: "Mis citas", icono: ClipboardList, roles: ["USUARIO"] },
];

export default function Sidebar() {
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  async function salir() {
    setError("");
    try {
      await cerrarSesion();
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.message);
    }
  }
  return <aside className="sidebar">
    <div className="sidebar-marca"><span className="logo">AG</span><div><strong>ALPHA GROUP</strong><small>Complementarios</small></div></div>
    <div className="sidebar-seccion">MENÚ PRINCIPAL</div>
    <nav className="sidebar-nav" aria-label="Navegación principal">
      {enlaces.filter((e) => e.roles.includes(usuario.rol)).map(({ to, etiqueta, icono: Icono }) => <NavLink key={to} to={to} className={({ isActive }) => `sidebar-link${isActive ? " activa" : ""}`}><Icono size={18} aria-hidden="true" /><span>{etiqueta}</span></NavLink>)}
    </nav>
    <a className="sidebar-link sidebar-servicios" href={`${FRONT_SERVICIOS}/`}><ArrowUpRight size={18} aria-hidden="true" /><span>Sistema de servicios</span></a>
    {error && <p className="error-form" role="alert">{error}</p>}
    <div className="sidebar-pie"><div className="sidebar-perfil"><UserRound size={18} /><div><strong>{usuario.nombreCompleto}</strong><small>{usuario.rol}</small></div></div><button className="sidebar-link sidebar-salir" onClick={salir}><LogOut size={18} /><span>Cerrar sesión</span></button></div>
  </aside>;
}
