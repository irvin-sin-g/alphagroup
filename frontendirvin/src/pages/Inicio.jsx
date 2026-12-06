import { urlComplementarios } from "../config/urls";
import {
    BarChart3,
    CalendarDays,
    CalendarRange,
    CreditCard,
    Dumbbell,
    Stethoscope,
    UserRound,
    Package,
    ShieldCheck,
    Tags,
    Ticket,
    Users,
} from "lucide-react";

import {
    Link,
} from "react-router-dom";

import {
    useAuth,
} from "../context/AuthContext";

function Inicio() {

    const {
        usuario,
    } = useAuth();

    const accesosAdmin = [
        {
            titulo:
                "Clientes",

            texto:
                "Registrar, consultar y renovar membresías.",

            ruta:
                "/clientes",

            icono:
                Users,
        },
        {
            titulo:
                "Planes",

            texto:
                "Administrar planes y precios.",

            ruta:
                "/membresias/planes",

            icono:
                Tags,
        },
        {
            titulo:
                "Nueva venta",

            texto:
                "Registrar una venta rápidamente.",

            ruta:
                "/ventas",

            icono:
                CreditCard,
        },
        {
            titulo: "Inventario",
            texto: "Gestionar existencias, categorías y precios.",
            ruta: urlComplementarios("/inventario"),
            externo: true,

            icono:
                Package,
        },
        {
            titulo:
                "Reservar clase",

            texto:
                "Reservar sesiones de Indoor Cycling o Barre.",

            ruta:
                "/reservaciones/clases",

            icono:
                Dumbbell,
        },
        {
            titulo:
                "Pádel",

            texto:
                "Consultar horarios y registrar reservaciones.",

            ruta:
                "/reservaciones/padel",

            icono:
                CalendarDays,
        },
        {
            titulo:
                "Programación",

            texto:
                "Administrar grupos, horarios y sesiones.",

            ruta:
                "/reservaciones/programacion",

            icono:
                CalendarRange,
        },
        {
            titulo:
                "Reportes",

            texto:
                "Consultar y exportar información.",

            ruta:
                "/reportes",

            icono:
                BarChart3,
        },
        {
            titulo:
                "Usuarios",

            texto:
                "Administrar cuentas y roles del sistema.",

            ruta:
                "/usuarios",

            icono:
                ShieldCheck,
        },
    ];

    const accesosRecepcion = [
        {
            titulo:
                "Clientes",

            texto:
                "Registrar, consultar y renovar membresías.",

            ruta:
                "/clientes",

            icono:
                Users,
        },
        {
            titulo:
                "Nueva venta",

            texto:
                "Registrar una nueva venta.",

            ruta:
                "/ventas",

            icono:
                CreditCard,
        },
        {
            titulo:
                "Reservar clase",

            texto:
                "Registrar una reserva Indoor o Barre.",

            ruta:
                "/reservaciones/clases",

            icono:
                Dumbbell,
        },
        {
            titulo:
                "Pádel",

            texto:
                "Consultar y registrar reservaciones.",

            ruta:
                "/reservaciones/padel",

            icono:
                CalendarDays,
        },
        {
            titulo:
                "Programación",

            texto:
                "Crear grupos, horarios y sesiones.",

            ruta:
                "/reservaciones/programacion",

            icono:
                CalendarRange,
        },
        {
            titulo:
                "Historial",

            texto:
                "Consultar las ventas registradas.",

            ruta:
                "/ventas/historial",

            icono:
                Ticket,
        },
        {
            titulo:
                "Reportes",

            texto:
                "Consultar y exportar información.",

            ruta:
                "/reportes",

            icono:
                BarChart3,
        },
    ];

    const accesos =
        usuario?.rol
        === "ADMIN"
            ? accesosAdmin
            : accesosRecepcion;
    const complementarios = [
        { titulo: "Citas", texto: "Gestionar fisioterapia y maderoterapia.", ruta: urlComplementarios("/citas"), icono: Stethoscope, externo: true },
        { titulo: "Guardería", texto: "Registrar ingresos y egresos.", ruta: urlComplementarios("/guarderia"), icono: UserRound, externo: true },
    ];

    return (

        <div className="page">

            <div className="home-hero">

                <span className="page-eyebrow">
                    ALPHA GROUP
                </span>

                <h1>
                    {
                        usuario?.rol
                        === "ADMIN"
                            ? "Panel administrativo"
                            : "Panel de recepción"
                    }
                </h1>

                <p>
                    Bienvenido, {usuario?.nombre}.
                    Accede rápidamente a las
                    operaciones disponibles para tu cuenta.
                </p>

            </div>

            <div className="quick-access-grid">

                {[...accesos, ...complementarios].map(
                    (acceso) => {

                        const Icon =
                            acceso.icono;

                        return (

                            <Link
                                to={
                                    acceso.ruta
                                }
                                reloadDocument={acceso.externo}
                                className="quick-access-card"
                                key={
                                    acceso.ruta
                                }
                            >

                                <div className="quick-icon">

                                    <Icon
                                        size={22}
                                    />

                                </div>

                                <div>

                                    <h2>
                                        {
                                            acceso.titulo
                                        }
                                    </h2>

                                    <p>
                                        {
                                            acceso.texto
                                        }
                                    </p>

                                </div>

                            </Link>
                        );
                    }
                )}

            </div>

        </div>
    );
}

export default Inicio;