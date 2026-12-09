import api
    from "../api/axiosConfig";

/* =========================================================
   PLANES
========================================================= */

export async function actualizarPrecioPlanReserva(id, precio) {
    await api.patch(`/reservaciones/planes/${id}/precio`, { precio });
}

const obtenerPlanesReserva =
    async (
        tipo = null
    ) => {

        const response =
            await api.get(
                "/reservaciones/planes",
                {
                    params:
                        tipo
                            ? { tipo }
                            : {},
                }
            );

        return response.data;
    };

const actualizarPlanReserva =
    async (
        id,
        datos
    ) => {

        const response =
            await api.put(
                `/reservaciones/planes/${id}`,
                datos
            );

        return response.data;
    };

const comprarPlanReserva =
    async (
        clienteId,
        planId
    ) => {

        const response =
            await api.post(
                `/reservaciones/clases/clientes/${clienteId}/planes`,
                {
                    planId:
                        Number(
                            planId
                        ),
                }
            );

        return response.data;
    };

const obtenerPlanesClienteReserva =
    async (
        clienteId
    ) => {

        const response =
            await api.get(
                `/reservaciones/clases/clientes/${clienteId}/planes`
            );

        return response.data;
    };

/* =========================================================
   RESERVAS DE CLASE
========================================================= */

const obtenerClasesDisponibles =
    async (
        tipo,
        desde,
        hasta
    ) => {

        const response =
            await api.get(
                "/reservaciones/clases/disponibles",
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

const reservarClase =
    async (
        clienteId,
        sesionId
    ) => {

        const response =
            await api.post(
                "/reservaciones/clases/reservas",
                {
                    clienteId:
                        Number(
                            clienteId
                        ),

                    sesionId:
                        Number(
                            sesionId
                        ),
                }
            );

        return response.data;
    };

const cancelarReservaClase =
    async (
        id
    ) => {

        await api.put(
            `/reservaciones/clases/reservas/${id}/cancelar`
        );
    };

/* =========================================================
   PROGRAMACIÓN
========================================================= */

const obtenerGrupos =
    async (
        tipo = null
    ) => {

        const response =
            await api.get(
                "/programacion-clases/grupos",
                {
                    params:
                        tipo
                            ? { tipo }
                            : {},
                }
            );

        return response.data;
    };

const crearGrupo =
    async (
        datos
    ) => {

        const response =
            await api.post(
                "/programacion-clases/grupos",
                datos
            );

        return response.data;
    };

const actualizarGrupo =
    async (
        id,
        datos
    ) => {

        const response =
            await api.put(
                `/programacion-clases/grupos/${id}`,
                datos
            );

        return response.data;
    };

const eliminarGrupo =
    async (
        id
    ) => {

        await api.delete(
            `/programacion-clases/grupos/${id}`
        );
    };

const obtenerSesiones =
    async (
        desde,
        hasta,
        tipo = null
    ) => {

        const response =
            await api.get(
                "/programacion-clases/sesiones",
                {
                    params: {
                        desde,
                        hasta,

                        ...(tipo
                            ? { tipo }
                            : {}),
                    },
                }
            );

        return response.data;
    };

const cancelarSesion =
    async (
        id
    ) => {

        await api.put(
            `/programacion-clases/sesiones/${id}/cancelar`
        );
    };

const obtenerReservasSesion =
    async (
        id
    ) => {

        const response =
            await api.get(
                `/programacion-clases/sesiones/${id}/reservas`
            );

        return response.data;
    };

const obtenerElegibilidadGrupo =
    async (
        grupoId,
        clienteId
    ) => {

        const response =
            await api.get(
                `/programacion-clases/grupos/${grupoId}/clientes/${clienteId}/elegibilidad`
            );

        return response.data;
    };

const inscribirClienteGrupo =
    async (
        grupoId,
        clienteId
    ) => {

        const response =
            await api.post(
                `/programacion-clases/grupos/${grupoId}/clientes/${clienteId}`
            );

        return response.data;
    };

/* =========================================================
   INSTRUCTORES
========================================================= */

const obtenerInstructores =
    async () => {

        const response =
            await api.get(
                "/instructores"
            );

        return response.data;
    };

const crearInstructor =
    async (
        datos
    ) => {

        const response =
            await api.post(
                "/instructores",
                datos
            );

        return response.data;
    };

const actualizarInstructor =
    async (
        id,
        datos
    ) => {

        const response =
            await api.put(
                `/instructores/${id}`,
                datos
            );

        return response.data;
    };

const eliminarInstructor =
    async (
        id
    ) => {

        await api.delete(
            `/instructores/${id}`
        );
    };

const guardarFotoInstructor =
    async (
        id,
        archivo
    ) => {

        const formData =
            new FormData();

        formData.append(
            "foto",
            archivo
        );

        await api.put(
            `/instructores/${id}/foto`,
            formData
        );
    };

/* =========================================================
   PÁDEL
========================================================= */

const obtenerCanchasPadel =
    async () => {

        const response =
            await api.get(
                "/reservaciones/padel/canchas"
            );

        return response.data;
    };

const reservarPadel =
    async (
        datos
    ) => {

        const response =
            await api.post(
                "/reservaciones/padel/reservas",
                datos
            );

        return response.data;
    };

const obtenerReservasPadel =
    async (
        desde,
        hasta
    ) => {

        const response =
            await api.get(
                "/reservaciones/padel/reservas",
                {
                    params: {
                        desde,
                        hasta,
                    },
                }
            );

        return response.data;
    };

const cancelarReservaPadel =
    async (
        id
    ) => {

        await api.put(
            `/reservaciones/padel/reservas/${id}/cancelar`
        );
    };

const eliminarReservaPadel =
    async (
        id
    ) => {

        await api.delete(
            `/reservaciones/padel/reservas/${id}`
        );
    };

const obtenerConfiguracionPadel =
    async () => {

        const response =
            await api.get(
                "/reservaciones/padel/configuracion"
            );

        return response.data;
    };

const actualizarConfiguracionPadel =
    async (
        datos
    ) => {

        const response =
            await api.put(
                "/reservaciones/padel/configuracion",
                datos
            );

        return response.data;
    };

export {
    obtenerPlanesReserva,
    actualizarPlanReserva,
    comprarPlanReserva,
    obtenerPlanesClienteReserva,

    obtenerClasesDisponibles,
    reservarClase,
    cancelarReservaClase,

    obtenerGrupos,
    crearGrupo,
    actualizarGrupo,
    eliminarGrupo,

    obtenerSesiones,
    cancelarSesion,
    obtenerReservasSesion,
    obtenerElegibilidadGrupo,
    inscribirClienteGrupo,

    obtenerInstructores,
    crearInstructor,
    actualizarInstructor,
    eliminarInstructor,
    guardarFotoInstructor,

    obtenerCanchasPadel,
    reservarPadel,
    obtenerReservasPadel,
    cancelarReservaPadel,
    eliminarReservaPadel,
    obtenerConfiguracionPadel,
    actualizarConfiguracionPadel,
};
