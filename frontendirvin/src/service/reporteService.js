import api
    from "../api/axiosConfig";

const obtenerResumen =
    async (
        inicio,
        fin
    ) => {

        const response =
            await api.get(
                "/reportes/resumen",
                {
                    params: {
                        inicio,
                        fin,
                    },
                }
            );

        return response.data;
    };

const obtenerReporteVentas =
    async (
        inicio,
        fin
    ) => {

        const response =
            await api.get(
                "/reportes/ventas",
                {
                    params: {
                        inicio,
                        fin,
                    },
                }
            );

        return response.data;
    };

const obtenerReporteMembresias =
    async (
        inicio,
        fin
    ) => {

        const response =
            await api.get(
                "/reportes/membresias",
                {
                    params: {
                        inicio,
                        fin,
                    },
                }
            );

        return response.data;
    };

const obtenerReporteClases =
    async (
        inicio,
        fin,
        tipo = null
    ) => {

        const response =
            await api.get(
                "/reportes/reservaciones/clases",
                {
                    params: {
                        inicio,
                        fin,

                        ...(tipo
                            ? { tipo }
                            : {}),
                    },
                }
            );

        return response.data;
    };

const obtenerReportePadel =
    async (
        inicio,
        fin
    ) => {

        const response =
            await api.get(
                "/reportes/reservaciones/padel",
                {
                    params: {
                        inicio,
                        fin,
                    },
                }
            );

        return response.data;
    };

/*
 * Clientes no usa fechas.
 *
 * Es el estado ACTUAL de los servicios
 * del cliente.
 */
const obtenerReporteClientes =
    async () => {

        const response =
            await api.get(
                "/reportes/clientes"
            );

        return response.data;
    };

export {
    obtenerResumen,
    obtenerReporteVentas,
    obtenerReporteMembresias,
    obtenerReporteClases,
    obtenerReportePadel,
    obtenerReporteClientes,
};