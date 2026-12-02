import api
    from "../api/axiosConfig";

const obtenerCsrf =
    async () => {

        const response =
            await api.get(
                "/auth/csrf"
            );

        return response.data;
    };

const iniciarSesion =
    async (
        correo,
        password
    ) => {

        await obtenerCsrf();

        const response =
            await api.post(
                "/auth/login",
                {
                    correo,
                    password,
                }
            );

        return response.data;
    };

const registrarCliente =
    async (
        datos
    ) => {

        await obtenerCsrf();

        const response =
            await api.post(
                "/auth/registro",
                datos
            );

        return response.data;
    };

const obtenerSesion =
    async () => {

        const response =
            await api.get(
                "/auth/me"
            );

        return response.data;
    };

const cerrarSesion =
    async () => {

        await obtenerCsrf();

        const response =
            await api.post(
                "/auth/logout"
            );

        return response.data;
    };

export {
    obtenerCsrf,
    iniciarSesion,
    registrarCliente,
    obtenerSesion,
    cerrarSesion,
};
