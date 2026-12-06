import api from "../api/axiosConfig";

export async function obtenerProductos() {
    const response = await api.get("/productos");
    return response.data;
}
