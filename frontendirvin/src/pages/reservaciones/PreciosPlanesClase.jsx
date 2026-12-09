import { useState } from "react";
import { actualizarPrecioPlanReserva, obtenerPlanesReserva } from "../../service/reservacionService";

export default function PreciosPlanesClase() {
    const [planes, setPlanes] = useState(null);
    const [error, setError] = useState("");
    const [mensaje, setMensaje] = useState("");
    const [guardando, setGuardando] = useState(null);

    async function cargar(evento) {
        if (!evento.currentTarget.open || planes !== null) return;
        setError("");
        try {
            setPlanes(await obtenerPlanesReserva());
        } catch (err) {
            setError(err.response?.data?.mensaje || "No se pudieron cargar los planes. Cierra y vuelve a abrir esta sección.");
        }
    }

    async function guardar(evento, id) {
        evento.preventDefault();
        const precio = Number(new FormData(evento.currentTarget).get("precio"));
        setGuardando(id);
        setError("");
        setMensaje("");
        try {
            await actualizarPrecioPlanReserva(id, precio);
            setPlanes(actual => actual.map(plan => plan.id === id ? { ...plan, precio } : plan));
            setMensaje("Precio actualizado para las próximas compras.");
        } catch (err) {
            setError(err.response?.data?.mensaje || "No se pudo actualizar el precio.");
        } finally {
            setGuardando(null);
        }
    }

    return (
        <details className="card precios-planes-clase" onToggle={cargar}>
            <summary>Precios de planes de Indoor Cycling y Barre</summary>
            {error && <p role="alert">{error}</p>}
            {mensaje && <p role="status">{mensaje}</p>}
            {planes?.length === 0 && <p>No hay planes activos.</p>}
            {planes === null && !error && <p>Cargando planes…</p>}
            {planes?.map(plan => (
                <form key={plan.id} onSubmit={evento => guardar(evento, plan.id)}>
                    <label>
                        {plan.tipoServicio === "INDOOR" ? "Indoor Cycling" : "Barre"} · {plan.nombre}
                        <input type="number" name="precio" min="0.01" max="99999999.99" step="0.01"
                            defaultValue={plan.precio} required />
                    </label>
                    <button type="submit" className="btn-secondary" disabled={guardando !== null}>
                        {guardando === plan.id ? "Guardando…" : "Guardar precio"}
                    </button>
                </form>
            ))}
        </details>
    );
}
