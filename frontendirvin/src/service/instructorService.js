import api
    from "../api/axiosConfig";

/* =========================================================
   OBTENER INSTRUCTORES
========================================================= */

const obtenerInstructores =
    async () => {

        const response =
            await api.get(
                "/instructores"
            );

        return response.data;
    };

/* =========================================================
   CREAR
========================================================= */

const crearInstructor =
    async (datos) => {

        const response =
            await api.post(
                "/instructores",
                datos
            );

        return response.data;
    };

/* =========================================================
   ACTUALIZAR
========================================================= */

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

/* =========================================================
   ELIMINAR LÓGICAMENTE
========================================================= */

const eliminarInstructor =
    async (id) => {

        await api.delete(
            `/instructores/${id}`
        );
    };

/* =========================================================
   FOTO
========================================================= */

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

        const response =
            await api.put(
                `/instructores/${id}/foto`,
                formData,
                {
                    headers: {
                        "Content-Type":
                            "multipart/form-data",
                    },
                }
            );

        return response.data;
    };

/* =========================================================
   URL FOTO
========================================================= */

const obtenerFotoInstructorUrl =
    (
        id,
        version = ""
    ) => {

        return `${api.defaults.baseURL}/instructores/${id}/foto?v=${version}`;
    };

export {
    obtenerInstructores,
    crearInstructor,
    actualizarInstructor,
    eliminarInstructor,
    guardarFotoInstructor,
    obtenerFotoInstructorUrl,
};