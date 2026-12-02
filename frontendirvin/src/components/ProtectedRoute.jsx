import {
    Navigate,
    useLocation,
} from "react-router-dom";

import {
    useAuth,
} from "../context/AuthContext";

function ProtectedRoute({
    children,
    roles,
}) {

    const {
        usuario,
        cargando,
    } = useAuth();

    const location =
        useLocation();

    if (cargando) {

        return (

            <div className="auth-loading">

                <div className="auth-loading-dot" />

                Verificando sesión...

            </div>
        );
    }

    if (!usuario) {

        return (

            <Navigate
                to="/login"
                replace
                state={{
                    from:
                        location.pathname + location.search + location.hash,
                }}
            />
        );
    }

    if (
        roles
        && !roles.includes(
            usuario.rol
        )
    ) {

        if (!["CLIENTE", "ADMIN", "RECEPCIONISTA"].includes(usuario.rol)) {
            return <div className="auth-loading" role="alert">Acceso no autorizado.</div>;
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

    return children;
}

export default ProtectedRoute;
