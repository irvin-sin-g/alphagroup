import api
    from "../api/axiosConfig";

/* =========================================================
   CLASES
========================================================= */

const obtenerMisClases =
    async () => {

        const response =
            await api.get(
                "/mi-cuenta/reservas/clases"
            );

        return response.data;
    };

const obtenerClasesDisponiblesCliente =
    async (
        tipo,
        desde,
        hasta
    ) => {

        const response =
            await api.get(
                "/mi-cuenta/reservas/clases/disponibles",
                {
                    params: {
                        tipo,
                        desde,
                        hasta,
                    },
                }
            );

        return response.data;
    };

const reservarMiClase =
    async (
        sesionId
    ) => {

        const response =
            await api.post(
                "/mi-cuenta/reservas/clases",
                {
                    sesionId:
                        Number(
                            sesionId
                        ),
                }
            );

        return response.data;
    };

const cancelarMiClase =
    async (
        id
    ) => {

        await api.put(
            `/mi-cuenta/reservas/clases/${id}/cancelar`
        );
    };

/* =========================================================
   PÁDEL
========================================================= */

const obtenerMisReservasPadel =
    async () => {

        const response =
            await api.get(
                "/mi-cuenta/reservas/padel"
            );

        return response.data;
    };

const obtenerCanchasPadelCliente =
    async () => {

        const response =
            await api.get(
                "/mi-cuenta/reservas/padel/canchas"
            );

        return response.data;
    };

const obtenerConfiguracionPadelCliente =
    async () => {

        const response =
            await api.get(
                "/mi-cuenta/reservas/padel/configuracion"
            );

        return response.data;
    };

const reservarMiPadel =
    async (
        datos
    ) => {

        const response =
            await api.post(
                "/mi-cuenta/reservas/padel",
                datos
            );

        return response.data;
    };

const cancelarMiPadel =
    async (
        id
    ) => {

        await api.put(
            `/mi-cuenta/reservas/padel/${id}/cancelar`
        );
    };

export {
    obtenerMisClases,
    obtenerClasesDisponiblesCliente,
    reservarMiClase,
    cancelarMiClase,

    obtenerMisReservasPadel,
    obtenerCanchasPadelCliente,
    obtenerConfiguracionPadelCliente,
    reservarMiPadel,
    cancelarMiPadel,
};