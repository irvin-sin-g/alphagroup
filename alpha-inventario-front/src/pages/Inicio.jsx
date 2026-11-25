import { Link } from "react-router-dom";
import { CalendarDays, ClipboardList, Dog, Package, BarChart3 } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const opciones = [
  { to: "/inventario", titulo: "Inventario", texto: "Consulta y administra productos y existencias.", icono: Package, roles: ["GERENTE"] },
  { to: "/reportes/inventario", titulo: "Reportes", texto: "Revisa los reportes del inventario.", icono: BarChart3, roles: ["GERENTE"] },
  { to: "/guarderia", titulo: "Guardería", texto: "Administra los ingresos y egresos.", icono: Dog, roles: ["GERENTE", "RECEPCIONISTA"] },
  { to: "/citas", titulo: "Citas", texto: "Consulta y gestiona las citas.", icono: CalendarDays, roles: ["GERENTE", "RECEPCIONISTA"] },
  { to: "/mi-cuenta/citas", titulo: "Mis citas", texto: "Consulta o agenda tus citas.", icono: ClipboardList, roles: ["USUARIO"] },
];

export default function Inicio() {
  const { usuario } = useAuth();
  return <section className="panel-inicio"><div className="panel-bienvenida"><span className="apagado">ALPHA GROUP · SISTEMA COMPLEMENTARIO</span><h1>Hola, {usuario.nombreCompleto}</h1><p className="apagado">Selecciona un módulo para continuar.</p></div><div className="panel-tarjetas">
    {opciones.filter((o) => o.roles.includes(usuario.rol)).map(({ to, titulo, texto, icono: Icono }) => <Link className="panel-tarjeta" to={to} key={to}><span className="panel-icono"><Icono size={22} /></span><strong>{titulo}</strong><span className="apagado">{texto}</span><span className="panel-abrir">Abrir módulo →</span></Link>)}
  </div></section>;
}
