import {
    CalendarDays,
    Home,
    LogOut,
    UserRound,
} from "lucide-react";

import {
    NavLink,
    Outlet,
    useNavigate,
} from "react-router-dom";

import {
    useAuth,
} from "../context/AuthContext";
import { urlComplementarios } from "../config/urls";

function ClienteLayout() {

    const {
        usuario,
        cerrarSesion,
    } = useAuth();

    const navigate =
        useNavigate();

    const manejarLogout =
        async () => {

            try {

                await cerrarSesion();

            } catch (error) {

                window.alert(error.response?.data?.mensaje || "No fue posible cerrar sesión.");
                return;
            }

            navigate("/login", { replace: true });
        };

    const claseNav =
        ({
            isActive,
        }) => ({
            display:
                "inline-flex",

            alignItems:
                "center",

            gap:
                "7px",

            padding:
                "8px 12px",

            borderRadius:
                "8px",

            textDecoration:
                "none",

            fontWeight:
                700,

            fontSize:
                "13px",

            color:
                isActive
                    ? "#111"
                    : "#fff",

            background:
                isActive
                    ? "#c9a044"
                    : "transparent",
        });

    return (

        <div className="cliente-shell">

            <header className="cliente-header">

                <div className="cliente-brand">

                    <div className="brand-mark">
                        A
                    </div>

                    <div>

                        <strong>
                            ALPHA GROUP
                        </strong>

                        <span>
                            Mi Alpha
                        </span>

                    </div>

                </div>

                <nav
                    style={{
                        display:
                            "flex",

                        gap:
                            "5px",
                    }}
                >

                    <NavLink
                        to="/mi-cuenta"
                        end
                        style={
                            claseNav
                        }
                    >

                        <Home
                            size={16}
                        />

                        Inicio

                    </NavLink>

                    <NavLink
                        to="/mi-cuenta/reservas"
                        style={
                            claseNav
                        }
                    >

                        <CalendarDays
                            size={16}
                        />

                        Reservaciones

                    </NavLink>

                    <a
                        href={urlComplementarios("/mi-cuenta/citas")}
                        style={claseNav({ isActive: false })}
                    >
                        <CalendarDays size={16} />
                        Mis citas
                    </a>

                </nav>

                <div className="cliente-header-user">

                    <div>

                        <UserRound
                            size={18}
                        />

                        <span>
                            {usuario?.nombre}
                        </span>

                    </div>

                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={
                            manejarLogout
                        }
                    >

                        <LogOut
                            size={16}
                        />

                        Cerrar sesión

                    </button>

                </div>

            </header>

            <main className="cliente-content">

                <Outlet />

            </main>

        </div>
    );
}

export default ClienteLayout;
