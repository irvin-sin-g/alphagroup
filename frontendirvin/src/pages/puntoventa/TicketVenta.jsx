import {
    Printer,
} from "lucide-react";

import {
    useEffect,
    useState,
} from "react";

import {
    useParams,
    useSearchParams,
} from "react-router-dom";

import BackButton
    from "../../components/BackButton";

import {
    obtenerVenta,
} from "../../service/ventaService";

function TicketVenta() {

    const { id } =
        useParams();

    const [
        params,
    ] = useSearchParams();

    const [
        venta,
        setVenta,
    ] = useState(null);

    const [
        error,
        setError,
    ] = useState("");

    useEffect(() => {

        obtenerVenta(id)
            .then((datos) => {

                setVenta(datos);

                if (
                    params.get("print")
                    === "1"
                ) {

                    setTimeout(
                        () =>
                            window.print(),
                        400
                    );
                }
            })
            .catch(
                () =>
                    setError(
                        "No se pudo cargar la venta."
                    )
            );

    }, [
        id,
        params,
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

    if (error) {
        return (
            <div className="print-page-screen">
                {error}
            </div>
        );
    }

    if (!venta) {
        return (
            <div className="print-page-screen">
                Cargando ticket...
            </div>
        );
    }

    return (
        <div className="print-page-screen">

            <div className="print-toolbar no-print">

                <BackButton
                    to="/punto-venta/historial"
                    label="Volver al historial"
                />

                <button
                    className="btn-primary"
                    onClick={() =>
                        window.print()
                    }
                >
                    <Printer size={17} />
                    Imprimir ticket
                </button>

            </div>

            <div className="ticket">

                <div className="ticket-brand">
                    <strong>
                        ALPHA GROUP
                    </strong>
                    <span>
                        PUNTO DE VENTA
                    </span>
                </div>

                <div className="ticket-rule" />

                <div className="ticket-meta">
                    <div>
                        <span>
                            Folio
                        </span>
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
                    </div>

                    <div>
                        <span>
                            Fecha
                        </span>
                        <strong>
                            {new Date(
                                venta.fecha
                            ).toLocaleString(
                                "es-MX"
                            )}
                        </strong>
                    </div>
                </div>

                <div className="ticket-rule" />

                <div className="ticket-items">

                    {venta.detalles.map(
                        (detalle) => (

                            <div
                                className="ticket-item"
                                key={
                                    detalle.id
                                }
                            >

                                <div>
                                    <strong>
                                        {
                                            detalle.nombreProducto
                                        }
                                    </strong>

                                    <small>
                                        {
                                            detalle.cantidad
                                        }
                                        {" × "}
                                        {dinero(
                                            detalle.precioUnitario
                                        )}
                                    </small>
                                </div>

                                <strong>
                                    {dinero(
                                        detalle.subtotal
                                    )}
                                </strong>

                            </div>

                        )
                    )}

                </div>

                <div className="ticket-rule" />

                <div className="ticket-total">
                    <span>
                        TOTAL
                    </span>
                    <strong>
                        {dinero(
                            venta.total
                        )}
                    </strong>
                </div>

                <div className="ticket-payment">
                    Método de pago:
                    <strong>
                        {" "}
                        {
                            venta.metodoPago
                        }
                    </strong>
                </div>

                <div className="ticket-footer">
                    Gracias por tu compra
                    <span>
                        Alpha Group
                    </span>
                </div>

            </div>

        </div>
    );
}

export default TicketVenta;