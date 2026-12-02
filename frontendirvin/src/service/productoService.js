import api from "../api/axiosConfig";

const obtenerProductos = async () => {
    const response = await api.get("/productos");
    return response.data;
};

const obtenerProducto = async (id) => {
    const response = await api.get(
        `/productos/${id}`
    );

    return response.data;
};

const crearProducto = async (producto) => {
    const response = await api.post(
        "/productos",
        producto
    );

    return response.data;
};

const actualizarProducto = async (
    id,
    producto
) => {
    const response = await api.put(
        `/productos/${id}`,
        producto
    );

    return response.data;
};

const eliminarProducto = async (id) => {
    await api.delete(`/productos/${id}`);
};

export {
    obtenerProductos,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto,
};