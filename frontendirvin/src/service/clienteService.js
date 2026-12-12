import api from "../api/axiosConfig";

const obtenerClientes = async () => {
    const response = await api.get("/clientes");
    return response.data;
};

const obtenerCliente = async (id) => {
    const response = await api.get(`/clientes/${id}`);
    return response.data;
};

const crearCliente = async (cliente) => {
    const response = await api.post(
        "/clientes",
        cliente
    );

    return response.data;
};

const actualizarCliente = async (
    id,
    cliente
) => {
    const response = await api.put(
        `/clientes/${id}`,
        cliente
    );

    return response.data;
};

const eliminarCliente = async (id) => {
    await api.delete(`/clientes/${id}`);
};

const guardarFotoCliente = async (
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
        `/clientes/${id}/foto`,
        formData,
        {
            headers: {
                "Content-Type":
                    "multipart/form-data",
            },
        }
    );
};

const eliminarFotoCliente = async (id) => {
    await api.delete(
        `/clientes/${id}/foto`
    );
};

const obtenerFotoClienteUrl = (id, version = "") => {
    return `${api.defaults.baseURL}/clientes/${id}/foto?v=${version}`;
};

const contratarMembresia = async (
    clienteId,
    membresiaId
) => {

    const response = await api.post(
        `/clientes/${clienteId}/membresias`,
        {
            membresiaId,
        }
    );

    return response.data;
};

const renovarMembresia = async (
    clienteId,
    membresiaId
) => {

    const response = await api.post(
        `/clientes/${clienteId}/membresias/renovar`,
        {
            membresiaId,
        }
    );

    return response.data;
};

export async function obtenerVigenciaPrevista(clienteId, membresiaId, signal) {
    const respuesta = await api.get(`/clientes/${clienteId}/membresias/vigencia-prevista`, {
        params: { membresiaId },
        signal,
    });
    return respuesta.data;
}

const obtenerHistorial = async (
    clienteId
) => {

    const response = await api.get(
        `/clientes/${clienteId}/membresias`
    );

    return response.data;
};

const obtenerMembresiaActual = async (
    clienteId
) => {

    const response = await api.get(
        `/clientes/${clienteId}/membresia-actual`
    );

    return response.data;
};

const obtenerVigentes = async () => {
    const response = await api.get(
        "/clientes/membresias/vigentes"
    );

    return response.data;
};

const obtenerProximasAVencer = async (
    dias = 7
) => {

    const response = await api.get(
        "/clientes/membresias/proximas-vencer",
        {
            params: {
                dias,
            },
        }
    );

    return response.data;
};

const obtenerVencidas = async () => {
    const response = await api.get(
        "/clientes/membresias/vencidas"
    );

    return response.data;
};

export {
    obtenerClientes,
    obtenerCliente,
    crearCliente,
    actualizarCliente,
    eliminarCliente,
    guardarFotoCliente,
    eliminarFotoCliente,
    obtenerFotoClienteUrl,
    contratarMembresia,
    renovarMembresia,
    obtenerHistorial,
    obtenerMembresiaActual,
    obtenerVigentes,
    obtenerProximasAVencer,
    obtenerVencidas,
};