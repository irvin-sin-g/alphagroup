import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    obtenerClientes,
    obtenerVigentes,
    obtenerProximasAVencer,
    obtenerVencidas,
} from "../../service/clienteService";

function Membresias() {

    const [resumen, setResumen] = useState({
        clientes: 0,
        vigentes: 0,
        proximas: 0,
        vencidas: 0,
    });

    const [proximas, setProximas] = useState([]);
    const [vencidas, setVencidas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        cargarResumen();
    }, []);

    const cargarResumen = async () => {

        try {

            setCargando(true);

            const [
                clientesData,
                vigentesData,
                proximasData,
                vencidasData,
            ] = await Promise.all([
                obtenerClientes(),
                obtenerVigentes(),
                obtenerProximasAVencer(7),
                obtenerVencidas(),
            ]);

            setResumen({
                clientes: clientesData.length,
                vigentes: vigentesData.length,
                proximas: proximasData.length,
                vencidas: vencidasData.length,
            });

            setProximas(proximasData);
            setVencidas(vencidasData);

            setError("");

        } catch (error) {

            console.error(error);

            setError(
                "No se pudo cargar el resumen de membresías."
            );

        } finally {

            setCargando(false);
        }
    };

    const formatearFecha = (fecha) => {

        if (!fecha) {
            return "-";
        }

        return new Date(
            `${fecha}T00:00:00`
        ).toLocaleDateString("es-MX");
    };

    if (cargando) {
        return <p>Cargando membresías...</p>;
    }

    return (
        <div>

            <div className="page-header">

                <div>
                    <h1>Membresías</h1>

                    <p>
                        Control de clientes y vigencias
                        del gimnasio.
                    </p>
                </div>

                <div className="header-actions">

                    <Link
                        className="btn-secondary"
                        to="/membresias/planes"
                    >
                        Planes
                    </Link>

                    <Link
                        className="btn-primary"
                        to="/membresias/clientes"
                    >
                        Clientes
                    </Link>

                </div>

            </div>

            {error && (
                <div className="alert-error">
                    {error}
                </div>
            )}

            <div className="stats-grid">

                <div className="stat-card">
                    <span>Clientes activos</span>
                    <strong>{resumen.clientes}</strong>
                </div>

                <div className="stat-card">
                    <span>Membresías vigentes</span>
                    <strong>{resumen.vigentes}</strong>
                </div>

                <div className="stat-card">
                    <span>Próximas a vencer</span>
                    <strong>{resumen.proximas}</strong>
                </div>

                <div className="stat-card">
                    <span>Clientes vencidos</span>
                    <strong>{resumen.vencidas}</strong>
                </div>

            </div>

            <div className="card">

                <div className="card-header">
                    <div>
                        <h2>Próximas a vencer</h2>
                        <p>
                            Membresías que vencen en los
                            próximos 7 días.
                        </p>
                    </div>
                </div>

                {proximas.length === 0 ? (

                    <div className="empty-state">
                        No hay membresías próximas a vencer.
                    </div>

                ) : (

                    <table className="tabla">

                        <thead>
                            <tr>
                                <th>Cliente</th>
                                <th>Plan</th>
                                <th>Vencimiento</th>
                                <th>Acción</th>
                            </tr>
                        </thead>

                        <tbody>

                            {proximas.map((registro) => (

                                <tr key={registro.id}>

                                    <td>
                                        {registro.nombreCliente}
                                    </td>

                                    <td>
                                        {registro.nombreMembresia}
                                    </td>

                                    <td>
                                        {formatearFecha(
                                            registro.fechaFin
                                        )}{registro.horaVigencia && " " + registro.horaVigencia.slice(0, 5)}
                                    </td>

                                    <td>
                                        <Link
                                            className="btn-link"
                                            to={`/membresias/clientes/${registro.clienteId}`}
                                        >
                                            Ver cliente
                                        </Link>
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>
                )}

            </div>

            <div className="card">

                <div className="card-header">
                    <div>
                        <h2>Clientes vencidos</h2>
                        <p>
                            Clientes cuya última membresía
                            ya terminó.
                        </p>
                    </div>
                </div>

                {vencidas.length === 0 ? (

                    <div className="empty-state">
                        No hay clientes con membresía vencida.
                    </div>

                ) : (

                    <table className="tabla">

                        <thead>
                            <tr>
                                <th>Cliente</th>
                                <th>Último plan</th>
                                <th>Venció</th>
                                <th>Acción</th>
                            </tr>
                        </thead>

                        <tbody>

                            {vencidas.map((registro) => (

                                <tr key={registro.id}>

                                    <td>
                                        {registro.nombreCliente}
                                    </td>

                                    <td>
                                        {registro.nombreMembresia}
                                    </td>

                                    <td>
                                        {formatearFecha(
                                            registro.fechaFin
                                        )}{registro.horaVigencia && " " + registro.horaVigencia.slice(0, 5)}
                                    </td>

                                    <td>
                                        <Link
                                            className="btn-link"
                                            to={`/membresias/clientes/${registro.clienteId}`}
                                        >
                                            Renovar
                                        </Link>
                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>
                )}

            </div>

        </div>
    );
}

export default Membresias;