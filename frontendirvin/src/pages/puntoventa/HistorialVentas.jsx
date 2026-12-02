import {
    Eye,
    Printer,
    Search,
} from "lucide-react";

import {
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    Link,
} from "react-router-dom";

import BackButton
    from "../../components/BackButton";

import {
    obtenerVentas,
} from "../../service/ventaService";

function HistorialVentas() {

    const [
        ventas,
        setVentas,
    ] = useState([]);

    const [
        busqueda,
        setBusqueda,
    ] = useState("");

    const [
        error,
        setError,
    ] = useState("");

    useEffect(() => {

        obtenerVentas()
            .then(setVentas)
            .catch(() =>
                setError(
                    "No se pudo cargar el historial."
                )
            );

    }, []);

    const filtradas =
        useMemo(() => {

            const texto =
                busqueda
                    .trim()
                    .toLowerCase();

            return ventas.filter(
                (venta) =>
                    String(
                        venta.id
                    ).includes(texto)
                    || venta.metodoPago
                        .toLowerCase()
                        .includes(texto)
            );

        }, [
            ventas,
            busqueda,
        ]);

    const dinero = (
        valor
    ) =>
        Number(valor)
            .toLocaleString(
                "es-MX",
                {
                    style: "currency",
                    currency: "MXN",
                }
            );

    const fecha = (
        valor
    ) =>
        new Date(valor)
            .toLocaleString(
                "es-MX"
            );

    return (
        <div className="page">

            <BackButton
                to="/punto-venta"
                label="Volver al punto de venta"
            />

            <div className="page-header">

                <div>
                    <span className="page-eyebrow">
                        PUNTO DE VENTA
                    </span>

                    <h1>
                        Historial de ventas
                    </h1>

                    <p>
                        Consulta e imprime tickets
                        de operaciones anteriores.
                    </p>
                </div>

            </div>

            {error && (
                <div className="alert alert-error">
                    {error}
                </div>
            )}

            <div className="toolbar">

                <div className="search-box">

                    <Search size={18} />

                    <input
                        value={busqueda}
                        onChange={
                            (event) =>
                                setBusqueda(
                                    event.target.value
                                )
                        }
                        placeholder="Buscar por folio o método de pago..."
                    />

                </div>

            </div>

            <div className="card table-card">

                <div className="table-responsive">

                    <table className="tabla">

                        <thead>
                            <tr>
                                <th>
                                    Folio
                                </th>
                                <th>
                                    Fecha
                                </th>
                                <th>
                                    Unidades
                                </th>
                                <th>
                                    Método
                                </th>
                                <th>
                                    Total
                                </th>
                                <th>
                                    Acciones
                                </th>
                            </tr>
                        </thead>

                        <tbody>

                            {filtradas.map(
                                (venta) => (

                                    <tr
                                        key={
                                            venta.id
                                        }
                                    >

                                        <td>
                                            <strong>
                                                #{
                                                    String(
                                                        venta.id
                                                    ).padStart(
                                                        5,
                                                        "0"
                                                    )
                                                }
                                            </strong>
                                        </td>

                                        <td>
                                            {fecha(
                                                venta.fecha
                                            )}
                                        </td>

                                        <td>
                                            {
                                                venta.detalles.reduce(
                                                    (
                                                        suma,
                                                        detalle
                                                    ) =>
                                                        suma
                                                        + detalle.cantidad,
                                                    0
                                                )
                                            }
                                        </td>

                                        <td>
                                            {
                                                venta.metodoPago
                                            }
                                        </td>

                                        <td>
                                            <strong>
                                                {dinero(
                                                    venta.total
                                                )}
                                            </strong>
                                        </td>

                                        <td>

                                            <div className="table-actions">

                                                <Link
                                                    className="icon-action"
                                                    title="Ver ticket"
                                                    to={`/punto-venta/ventas/${venta.id}/ticket`}
                                                >
                                                    <Eye
                                                        size={17}
                                                    />
                                                </Link>

                                                <Link
                                                    className="icon-action gold"
                                                    title="Imprimir ticket"
                                                    to={`/punto-venta/ventas/${venta.id}/ticket?print=1`}
                                                >
                                                    <Printer
                                                        size={17}
                                                    />
                                                </Link>

                                            </div>

                                        </td>

                                    </tr>

                                )
                            )}

                        </tbody>

                    </table>

                </div>

            </div>

        </div>
    );
}

export default HistorialVentas;