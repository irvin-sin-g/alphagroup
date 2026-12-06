import { useState } from "react";
import { NavLink } from "react-router-dom";
import { CalendarDays, ClipboardList, Dog, LayoutDashboard, LogOut, Package, UserRound, BarChart3, Users, ShoppingCart, Dumbbell, CalendarCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { urlServicios } from "../config/urls.js";

const enlaces = [
  { to: "/inventario", etiqueta: "Inventario", icono: Package, roles: ["GERENTE"] },
  { to: "/reportes/inventario", etiqueta: "Reportes", icono: BarChart3, roles: ["GERENTE"] },
  { to: "/guarderia", etiqueta: "Guardería", icono: Dog, roles: ["GERENTE", "RECEPCIONISTA"] },
  { to: "/citas", etiqueta: "Citas", icono: CalendarDays, roles: ["GERENTE", "RECEPCIONISTA"] },
  { to: "/mi-cuenta/citas", etiqueta: "Mis citas", icono: ClipboardList, roles: ["USUARIO"] },
];

export default function Sidebar() {
  const { usuario, cerrarSesion } = useAuth();
  const [error, setError] = useState("");
  async function salir() {
    setError("");
    try {
      await cerrarSesion();
      window.location.replace(urlServicios("/login"));
    } catch (err) {
      setError(err.message);
    }
  }
  return <aside className="sidebar">
    <div className="sidebar-marca"><span className="logo">AG</span><div><strong>ALPHA GROUP</strong><small>Sistema de gestión</small></div></div>
    <div className="sidebar-seccion">SERVICIOS</div>
    <nav className="sidebar-nav" aria-label="Servicios">
      <a className="sidebar-link sidebar-servicios" href={urlServicios()}><LayoutDashboard size={18} aria-hidden="true" />Inicio</a>
      {usuario.rol === "USUARIO" ? (
        <a className="sidebar-link" href={urlServicios("/mi-cuenta/reservas")}><CalendarCheck size={18} aria-hidden="true" />Mis reservas</a>
      ) : (
        <>
          <a className="sidebar-link" href={urlServicios("/clientes")}><Users size={18} aria-hidden="true" />Clientes</a>
          <a className="sidebar-link" href={urlServicios("/membresias")}><Dumbbell size={18} aria-hidden="true" />Membresías</a>
          <a className="sidebar-link" href={urlServicios("/punto-venta")}><ShoppingCart size={18} aria-hidden="true" />Punto de venta</a>
        </>
      )}
    </nav>
    <div className="sidebar-seccion">COMPLEMENTARIOS</div>
    <nav className="sidebar-nav" aria-label="Navegación principal">
      {enlaces.filter((e) => e.roles.includes(usuario.rol)).map(({ to, etiqueta, icono: Icono }) => <NavLink key={to} to={to} className={({ isActive }) => `sidebar-link${isActive ? " activa" : ""}`}><Icono size={18} aria-hidden="true" /><span>{etiqueta}</span></NavLink>)}
    </nav>
    {error && <p className="error-form" role="alert">{error}</p>}
    <div className="sidebar-pie"><div className="sidebar-perfil"><UserRound size={18} /><div><strong>{usuario.nombreCompleto}</strong><small>{usuario.rol}</small></div></div><button className="sidebar-link sidebar-salir" onClick={salir}><LogOut size={18} /><span>Cerrar sesión</span></button></div>
  </aside>;
}
