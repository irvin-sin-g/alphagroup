import api
    from "../api/axiosConfig";

const obtenerMiCuenta =
    async () => {

        const response =
            await api.get(
                "/mi-cuenta"
            );

        return response.data;
    };

export {
    obtenerMiCuenta,
};