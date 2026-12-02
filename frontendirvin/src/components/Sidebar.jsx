import {
    CalendarDays,
    CalendarRange,
    ChevronRight,
    CreditCard,
    Dumbbell,
    FileBarChart2,
    Home,
    LogOut,
    Package,
    ShieldCheck,
    ShoppingCart,
    Stethoscope,
    Ticket,
    UserRound,
    Users,
    Warehouse,
    X,
} from "lucide-react";

import {
    NavLink,
    useNavigate,
} from "react-router-dom";

import {
    useAuth,
} from "../context/AuthContext";

import {
    urlComplementarios,
} from "../config/urls";

function Sidebar({
    open,
    onClose,
}) {

    const {
        usuario,
        cerrarSesion,
    } = useAuth();

    const navigate =
        useNavigate();

    const esAdmin =
        usuario?.rol
        === "ADMIN";

    const cerrarEnMovil =
        () => {

            if (onClose) {

                onClose();
            }
        };

    const obtenerClase =
        ({
            isActive,
        }) => {

            return isActive
                ? "sidebar-link active"
                : "sidebar-link";
        };

    const manejarCerrarSesion =
        async () => {

            try {

                await cerrarSesion();

            } catch (error) {

                window.alert(error.response?.data?.mensaje || "No fue posible cerrar sesión.");
                return;
            }

            navigate("/login", { replace: true });
        };

    return (

        <>

            {open && (

                <div
                    className="sidebar-overlay"
                    onClick={
                        cerrarEnMovil
                    }
                />
            )}

            <aside
                className={
                    `sidebar ${
                        open
                            ? "sidebar-open"
                            : ""
                    }`
                }
            >

                <div className="sidebar-brand">

                    <div className="brand-mark">
                        A
                    </div>

                    <div>

                        <strong>
                            ALPHA GROUP
                        </strong>

                        <span>
                            Sistema Web
                        </span>

                    </div>

                    <button
                        type="button"
                        className="sidebar-close"
                        onClick={
                            cerrarEnMovil
                        }
                    >

                        <X
                            size={21}
                        />

                    </button>

                </div>

                <nav className="sidebar-navigation">

                    <NavLink
                        to="/panel"
                        end
                        className={
                            obtenerClase
                        }
                        onClick={
                            cerrarEnMovil
                        }
                    >

                        <Home
                            size={18}
                        />

                        <span>
                            Inicio
                        </span>

                    </NavLink>

                    <div className="sidebar-section">

                        <div className="sidebar-section-title">

                            <CreditCard
                                size={13}
                            />

                            MEMBRESÍAS

                        </div>

                        <NavLink
                            to="/membresias"
                            end
                            className={
                                obtenerClase
                            }
                            onClick={
                                cerrarEnMovil
                            }
                        >

                            <CreditCard
                                size={18}
                            />

                            <span>
                                Resumen
                            </span>

                            <ChevronRight
                                size={14}
                                className="sidebar-arrow"
                            />

                        </NavLink>

                        <NavLink
                            to="/clientes"
                            className={
                                obtenerClase
                            }
                            onClick={
                                cerrarEnMovil
                            }
                        >

                            <Users
                                size={18}
                            />

                            <span>
                                Clientes
                            </span>

                            <ChevronRight
                                size={14}
                                className="sidebar-arrow"
                            />

                        </NavLink>

                        {esAdmin && (

                            <NavLink
                                to="/membresias/planes"
                                className={
                                    obtenerClase
                                }
                                onClick={
                                    cerrarEnMovil
                                }
                            >

                                <Ticket
                                    size={18}
                                />

                                <span>
                                    Planes
                                </span>

                                <ChevronRight
                                    size={14}
                                    className="sidebar-arrow"
                                />

                            </NavLink>
                        )}

                    </div>

                    <div className="sidebar-section">

                        <div className="sidebar-section-title">

                            <CalendarDays
                                size={13}
                            />

                            RESERVACIONES

                        </div>

                        <NavLink
                            to="/reservaciones"
                            end
                            className={
                                obtenerClase
                            }
                            onClick={
                                cerrarEnMovil
                            }
                        >

                            <CalendarDays
                                size={18}
                            />

                            <span>
                                Resumen
                            </span>

                            <ChevronRight
                                size={14}
                                className="sidebar-arrow"
                            />

                        </NavLink>

                        <NavLink
                            to="/reservaciones/clases"
                            className={
                                obtenerClase
                            }
                            onClick={
                                cerrarEnMovil
                            }
                        >

                            <Dumbbell
                                size={18}
                            />

                            <span>
                                Reservar clase
                            </span>

                            <ChevronRight
                                size={14}
                                className="sidebar-arrow"
                            />

                        </NavLink>

                        <NavLink
                            to="/reservaciones/programacion"
                            className={
                                obtenerClase
                            }
                            onClick={
                                cerrarEnMovil
                            }
                        >

                            <CalendarRange
                                size={18}
                            />

                            <span>
                                Programación
                            </span>

                            <ChevronRight
                                size={14}
                                className="sidebar-arrow"
                            />

                        </NavLink>

                        <NavLink
                            to="/reservaciones/padel"
                            className={
                                obtenerClase
                            }
                            onClick={
                                cerrarEnMovil
                            }
                        >

                            <CalendarDays
                                size={18}
                            />

                            <span>
                                Pádel
                            </span>

                            <ChevronRight
                                size={14}
                                className="sidebar-arrow"
                            />

                        </NavLink>

                        {esAdmin && (

                            <NavLink
                                to="/reservaciones/instructores"
                                className={
                                    obtenerClase
                                }
                                onClick={
                                    cerrarEnMovil
                                }
                            >

                                <UserRound
                                    size={18}
                                />

                                <span>
                                    Instructores
                                </span>

                                <ChevronRight
                                    size={14}
                                    className="sidebar-arrow"
                                />

                            </NavLink>
                        )}

                    </div>

                    <div className="sidebar-section">

                        <div className="sidebar-section-title">

                            <ShoppingCart
                                size={13}
                            />

                            PUNTO DE VENTA

                        </div>

                        <NavLink
                            to="/ventas"
                            end
                            className={
                                obtenerClase
                            }
                            onClick={
                                cerrarEnMovil
                            }
                        >

                            <ShoppingCart
                                size={18}
                            />

                            <span>
                                Nueva venta
                            </span>

                            <ChevronRight
                                size={14}
                                className="sidebar-arrow"
                            />

                        </NavLink>

                        {esAdmin && (

                            <NavLink
                                to="/productos"
                                className={
                                    obtenerClase
                                }
                                onClick={
                                    cerrarEnMovil
                                }
                            >

                                <Package
                                    size={18}
                                />

                                <span>
                                    Productos
                                </span>

                                <ChevronRight
                                    size={14}
                                    className="sidebar-arrow"
                                />

                            </NavLink>
                        )}

                        <NavLink
                            to="/ventas/historial"
                            className={
                                obtenerClase
                            }
                            onClick={
                                cerrarEnMovil
                            }
                        >

                            <Ticket
                                size={18}
                            />

                            <span>
                                Historial
                            </span>

                            <ChevronRight
                                size={14}
                                className="sidebar-arrow"
                            />

                        </NavLink>

                    </div>

                    <div className="sidebar-section">

                        <div className="sidebar-section-title">

                            <Warehouse
                                size={13}
                            />

                            SERVICIOS

                        </div>

                        {esAdmin && <a
                            href={
                                urlComplementarios(
                                    "/inventario"
                                )
                            }
                            className="sidebar-link"
                            onClick={
                                cerrarEnMovil
                            }
                        >

                            <Warehouse
                                size={18}
                            />

                            <span>
                                Inventario
                            </span>

                            <ChevronRight
                                size={14}
                                className="sidebar-arrow"
                            />

                        </a>}

                        <a
                            href={
                                urlComplementarios(
                                    "/citas"
                                )
                            }
                            className="sidebar-link"
                            onClick={
                                cerrarEnMovil
                            }
                        >

                            <Stethoscope
                                size={18}
                            />

                            <span>
                                Citas
                            </span>

                            <ChevronRight
                                size={14}
                                className="sidebar-arrow"
                            />

                        </a>

                        <a
                            href={
                                urlComplementarios(
                                    "/guarderia"
                                )
                            }
                            className="sidebar-link"
                            onClick={
                                cerrarEnMovil
                            }
                        >

                            <UserRound
                                size={18}
                            />

                            <span>
                                Guardería
                            </span>

                            <ChevronRight
                                size={14}
                                className="sidebar-arrow"
                            />

                        </a>

                    </div>

                    <div className="sidebar-section">

                        <div className="sidebar-section-title">

                            <FileBarChart2
                                size={13}
                            />

                            INFORMACIÓN

                        </div>

                        <NavLink
                            to="/reportes"
                            className={
                                obtenerClase
                            }
                            onClick={
                                cerrarEnMovil
                            }
                        >

                            <FileBarChart2
                                size={18}
                            />

                            <span>
                                Centro de reportes
                            </span>

                            <ChevronRight
                                size={14}
                                className="sidebar-arrow"
                            />

                        </NavLink>

                        {esAdmin && (

                            <a
                                href={
                                    urlComplementarios(
                                        "/reportes/inventario"
                                    )
                                }
                                className="sidebar-link"
                                onClick={
                                    cerrarEnMovil
                                }
                            >

                                <FileBarChart2
                                    size={18}
                                />

                                <span>
                                    Reportes inventario
                                </span>

                                <ChevronRight
                                    size={14}
                                    className="sidebar-arrow"
                                />

                            </a>
                        )}

                    </div>

                    {esAdmin && (

                        <div className="sidebar-section">

                            <div className="sidebar-section-title">

                                <ShieldCheck
                                    size={13}
                                />

                                SEGURIDAD

                            </div>

                            <NavLink
                                to="/usuarios"
                                className={
                                    obtenerClase
                                }
                                onClick={
                                    cerrarEnMovil
                                }
                            >

                                <ShieldCheck
                                    size={18}
                                />

                                <span>
                                    Usuarios y roles
                                </span>

                                <ChevronRight
                                    size={14}
                                    className="sidebar-arrow"
                                />

                            </NavLink>

                        </div>
                    )}

                </nav>

                <div className="sidebar-footer sidebar-user-footer">

                    <div className="sidebar-user-info">

                        <strong>
                            {usuario?.nombre}
                        </strong>

                        <span>
                            {
                                usuario?.rol
                                === "ADMIN"
                                    ? "Administrador"
                                    : "Recepcionista"
                            }
                        </span>

                    </div>

                    <button
                        type="button"
                        className="sidebar-logout"
                        onClick={
                            manejarCerrarSesion
                        }
                    >

                        <LogOut
                            size={16}
                        />

                        Cerrar sesión

                    </button>

                </div>

            </aside>

        </>
    );
}

export default Sidebar;
