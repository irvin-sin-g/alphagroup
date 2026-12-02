import api
    from "../api/axiosConfig";

const obtenerUsuarios =
    async () => {

        const response =
            await api.get(
                "/usuarios"
            );

        return response.data;
    };

const obtenerUsuario =
    async (
        id
    ) => {

        const response =
            await api.get(
                `/usuarios/${id}`
            );

        return response.data;
    };

const crearUsuario =
    async (
        usuario
    ) => {

        const response =
            await api.post(
                "/usuarios",
                usuario
            );

        return response.data;
    };

const actualizarUsuario =
    async (
        id,
        usuario
    ) => {

        const response =
            await api.put(
                `/usuarios/${id}`,
                usuario
            );

        return response.data;
    };

export {
    obtenerUsuarios,
    obtenerUsuario,
    crearUsuario,
    actualizarUsuario,
};