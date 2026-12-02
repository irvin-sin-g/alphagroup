import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import api from "../api/axiosConfig";
import {
    cerrarSesion as cerrarSesionService,
    iniciarSesion as iniciarSesionService,
    obtenerSesion,
    registrarCliente as registrarClienteService,
} from "../service/authService";

const AuthContext =
    createContext(null);

function AuthProvider({
    children,
}) {

    const [
        usuario,
        setUsuario,
    ] = useState(null);

    const [
        cargando,
        setCargando,
    ] = useState(true);

    const cargarSesion =
        async () => {

            try {

                const sesion =
                    await obtenerSesion();

                setUsuario(
                    sesion
                );

            } catch (error) {

                if (
                    error.response?.status
                    !== 401
                ) {

                    console.error(
                        "Error verificando sesión:",
                        error
                    );
                }

                setUsuario(
                    null
                );

            } finally {

                setCargando(
                    false
                );
            }
        };

    useEffect(() => {

        cargarSesion();

        const interceptor = api.interceptors.response.use(undefined, (error) => {
            if (error.response?.status === 401 && !error.config?.url?.startsWith("/auth/")) {
                setUsuario(null);
            }
            return Promise.reject(error);
        });

        function verificarAlVolver(evento) {
            if (evento.persisted) cargarSesion();
        }

        window.addEventListener("pageshow", verificarAlVolver);
        return () => {
            api.interceptors.response.eject(interceptor);
            window.removeEventListener("pageshow", verificarAlVolver);
        };

    }, []);

    const iniciarSesion =
        async (
            correo,
            password
        ) => {

            const sesion =
                await iniciarSesionService(
                    correo,
                    password
                );

            setUsuario(
                    sesion
            );

            return sesion;
        };

    const registrarCliente =
        async (
            datos
        ) => {

            const sesion =
                await registrarClienteService(
                    datos
                );

            setUsuario(
                    sesion
            );

            return sesion;
        };

    const cerrarSesion =
        async () => {

            try {

                await cerrarSesionService();

            } catch (error) {

                if (error.response?.status !== 401) {
                    throw error;
                }
            }

            setUsuario(null);
        };

    const tieneRol =
        (...roles) => {

            return usuario
                ? roles.includes(
                    usuario.rol
                )
                : false;
        };

    return (

        <AuthContext.Provider
            value={{
                usuario,
                cargando,

                autenticado:
                    Boolean(
                        usuario
                    ),

                iniciarSesion,
                registrarCliente,
                cerrarSesion,
                cargarSesion,
                tieneRol,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

function useAuth() {

    const contexto =
        useContext(
            AuthContext
        );

    if (!contexto) {

        throw new Error(
            "useAuth debe utilizarse dentro de AuthProvider"
        );
    }

    return contexto;
}

export {
    AuthProvider,
    useAuth,
};
