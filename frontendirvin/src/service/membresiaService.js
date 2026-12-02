import api from "../api/axiosConfig";

const obtenerMembresias = async () => {
    const response = await api.get("/membresias");
    return response.data;
};

const crearMembresia = async (membresia) => {
    const response = await api.post("/membresias", membresia);
    return response.data;
};

const actualizarMembresia = async (id, membresia) => {
    const response = await api.put(`/membresias/${id}`, membresia);
    return response.data;
};

const eliminarMembresia = async (id) => {
    await api.delete(`/membresias/${id}`);
};

export {
    obtenerMembresias,
    crearMembresia,
    actualizarMembresia,
    eliminarMembresia,
};