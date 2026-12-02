import api from "../api/axiosConfig";

const obtenerVentas = async () => {
    const response = await api.get("/ventas");
    return response.data;
};

const obtenerVenta = async (id) => {
    const response = await api.get(
        `/ventas/${id}`
    );

    return response.data;
};

const registrarVenta = async (venta) => {
    const response = await api.post(
        "/ventas",
        venta
    );

    return response.data;
};

export {
    obtenerVentas,
    obtenerVenta,
    registrarVenta,
};