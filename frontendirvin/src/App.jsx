import {
    BrowserRouter,
    Navigate,
    Route,
    Routes,
} from "react-router-dom";

import ClienteLayout
    from "./components/ClienteLayout";

import Layout
    from "./components/Layout";

import ProtectedRoute
    from "./components/ProtectedRoute";

import {
    useAuth,
} from "./context/AuthContext";

import Inicio
    from "./pages/Inicio";

import Login
    from "./pages/Login";

import PuntoVenta
    from "./pages/PuntoVenta";

import Registro
    from "./pages/Registro";

import Reportes
    from "./pages/Reportes";

import MisReservas
    from "./pages/cliente/MisReservas";

import PortalCliente
    from "./pages/cliente/PortalCliente";

import Clientes
    from "./pages/membresias/Clientes";

import CredencialMembresia
    from "./pages/membresias/CredencialMembresia";

import DetalleCliente
    from "./pages/membresias/DetalleCliente";

import Membresias
    from "./pages/membresias/Membresias";

import PlanesMembresia
    from "./pages/membresias/PlanesMembresia";

import HistorialVentas
    from "./pages/puntoventa/HistorialVentas";

import Productos
    from "./pages/puntoventa/Productos";

import TicketVenta
    from "./pages/puntoventa/TicketVenta";

import Instructores
    from "./pages/reservaciones/Instructores";

import Padel
    from "./pages/reservaciones/Padel";

import ProgramacionClases
    from "./pages/reservaciones/ProgramacionClases";

import Reservaciones
    from "./pages/reservaciones/Reservaciones";

import ReservarClase
    from "./pages/reservaciones/ReservarClase";

import Usuarios
    from "./pages/seguridad/Usuarios";

function RutaInicial() {

    const {
        usuario,
        cargando,
    } = useAuth();

    if (cargando) {

        return (

            <div className="auth-loading">
                Verificando sesión...
            </div>
        );
    }

    if (!usuario) {

        return (

            <Navigate
                to="/login"
                replace
            />
        );
    }

    return (

        <Navigate
            to={
                usuario.rol
                === "CLIENTE"
                    ? "/mi-cuenta"
                    : "/panel"
            }
            replace
        />
    );
}

function App() {

    return (

        <BrowserRouter>

            <Routes>

                {/* =====================================
                    RUTAS PÚBLICAS
                ====================================== */}

                <Route
                    path="/"
                    element={
                        <RutaInicial />
                    }
                />

                <Route
                    path="/login"
                    element={
                        <Login />
                    }
                />

                <Route
                    path="/registro"
                    element={
                        <Registro />
                    }
                />

                {/* =====================================
                    ADMIN + RECEPCIONISTA
                ====================================== */}

                <Route
                    element={
                        <ProtectedRoute
                            roles={[
                                "ADMIN",
                                "RECEPCIONISTA",
                            ]}
                        >
                            <Layout />
                        </ProtectedRoute>
                    }
                >

                    <Route
                        path="/panel"
                        element={
                            <Inicio />
                        }
                    />

                    {/* ================================
                        CLIENTES
                        Nueva ruta estándar
                    ================================= */}

                    <Route
                        path="/clientes"
                        element={
                            <Clientes />
                        }
                    />

                    <Route
                        path="/clientes/:id"
                        element={
                            <DetalleCliente />
                        }
                    />

                    {/* Rutas anteriores:
                        se mantienen temporalmente
                        para no romper el sistema */}

                    <Route
                        path="/membresias/clientes"
                        element={
                            <Navigate
                                to="/clientes"
                                replace
                            />
                        }
                    />

                    <Route
                        path="/membresias/clientes/:id"
                        element={
                            <DetalleCliente />
                        }
                    />

                    {/* ================================
                        MEMBRESÍAS
                    ================================= */}

                    <Route
                        path="/membresias"
                        element={
                            <Membresias />
                        }
                    />

                    {/* ================================
                        RESERVACIONES
                    ================================= */}

                    <Route
                        path="/reservaciones"
                        element={
                            <Reservaciones />
                        }
                    />

                    <Route
                        path="/reservaciones/clases"
                        element={
                            <ReservarClase />
                        }
                    />

                    <Route
                        path="/reservaciones/programacion"
                        element={
                            <ProgramacionClases />
                        }
                    />

                    <Route
                        path="/reservaciones/padel"
                        element={
                            <Padel />
                        }
                    />

                    {/* ================================
                        VENTAS
                        Nuevas rutas estándar
                    ================================= */}

                    <Route
                        path="/ventas"
                        element={
                            <PuntoVenta />
                        }
                    />

                    <Route
                        path="/ventas/historial"
                        element={
                            <HistorialVentas />
                        }
                    />

                    {/* Rutas anteriores */}

                    <Route
                        path="/punto-venta"
                        element={
                            <Navigate
                                to="/ventas"
                                replace
                            />
                        }
                    />

                    <Route
                        path="/punto-venta/historial"
                        element={
                            <Navigate
                                to="/ventas/historial"
                                replace
                            />
                        }
                    />

                    {/* ================================
                        REPORTES
                    ================================= */}

                    <Route
                        path="/reportes"
                        element={
                            <Reportes />
                        }
                    />

                    {/* ================================
                        SOLO ADMIN
                    ================================= */}

                    <Route
                        path="/membresias/planes"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "ADMIN",
                                ]}
                            >
                                <PlanesMembresia />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/reservaciones/instructores"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "ADMIN",
                                ]}
                            >
                                <Instructores />
                            </ProtectedRoute>
                        }
                    />

                    {/* Productos:
                        nueva ruta estándar */}

                    <Route
                        path="/productos"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "ADMIN",
                                ]}
                            >
                                <Productos />
                            </ProtectedRoute>
                        }
                    />

                    {/* Ruta anterior */}

                    <Route
                        path="/punto-venta/productos"
                        element={
                            <Navigate
                                to="/productos"
                                replace
                            />
                        }
                    />

                    <Route
                        path="/usuarios"
                        element={
                            <ProtectedRoute
                                roles={[
                                    "ADMIN",
                                ]}
                            >
                                <Usuarios />
                            </ProtectedRoute>
                        }
                    />

                </Route>

                {/* =====================================
                    CLIENTE
                ====================================== */}

                <Route
                    element={
                        <ProtectedRoute
                            roles={[
                                "CLIENTE",
                            ]}
                        >
                            <ClienteLayout />
                        </ProtectedRoute>
                    }
                >

                    <Route
                        path="/mi-cuenta"
                        element={
                            <PortalCliente />
                        }
                    />

                    <Route
                        path="/mi-cuenta/reservas"
                        element={
                            <MisReservas />
                        }
                    />

                </Route>

                {/* =====================================
                    VISTAS SIN SIDEBAR
                ====================================== */}

                <Route
                    path="/clientes/:id/credencial"
                    element={
                        <ProtectedRoute
                            roles={[
                                "ADMIN",
                                "RECEPCIONISTA",
                            ]}
                        >
                            <CredencialMembresia />
                        </ProtectedRoute>
                    }
                />

                {/* Ruta anterior */}

                <Route
                    path="/membresias/clientes/:id/credencial"
                    element={
                        <ProtectedRoute
                            roles={[
                                "ADMIN",
                                "RECEPCIONISTA",
                            ]}
                        >
                            <CredencialMembresia />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/ventas/:id/ticket"
                    element={
                        <ProtectedRoute
                            roles={[
                                "ADMIN",
                                "RECEPCIONISTA",
                            ]}
                        >
                            <TicketVenta />
                        </ProtectedRoute>
                    }
                />

                {/* Ruta anterior */}

                <Route
                    path="/punto-venta/ventas/:id/ticket"
                    element={
                        <ProtectedRoute
                            roles={[
                                "ADMIN",
                                "RECEPCIONISTA",
                            ]}
                        >
                            <TicketVenta />
                        </ProtectedRoute>
                    }
                />

                {/* =====================================
                    CUALQUIER OTRA RUTA
                ====================================== */}

                <Route
                    path="*"
                    element={
                        <RutaInicial />
                    }
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;