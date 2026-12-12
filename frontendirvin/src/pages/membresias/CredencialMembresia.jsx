import {
    Printer,
} from "lucide-react";

import {
    useEffect,
    useState,
    useRef,
} from "react";

import {
    useParams,
} from "react-router-dom";

import BackButton
    from "../../components/BackButton";

import {
    obtenerCliente,
    obtenerFotoClienteUrl,
    obtenerMembresiaActual,
} from "../../service/clienteService";

function CredencialMembresia() {
    const foto = useRef(null);
    const [fotoFallida, setFotoFallida] = useState(false);
    const imprimir = async () => {
        if (foto.current) {
            try { await foto.current.decode(); } catch { setFotoFallida(true); }
        }
        requestAnimationFrame(() => window.print());
    };

    const { id } =
        useParams();

    const [
        cliente,
        setCliente,
    ] = useState(null);

    const [
        membresia,
        setMembresia,
    ] = useState(null);

    const [
        error,
        setError,
    ] = useState("");

    useEffect(() => {

        const cargar =
            async () => {

                try {

                    const [
                        clienteData,
                        membresiaData,
                    ] = await Promise.all([
                        obtenerCliente(id),
                        obtenerMembresiaActual(
                            id
                        ),
                    ]);

                    setCliente(
                        clienteData
                    );

                    setMembresia(
                        membresiaData
                    );

                } catch (err) {

                    setError(
                        err.response?.data?.mensaje
                        || "No se pudo generar la membresía."
                    );
                }
            };

        cargar();

    }, [id]);

    const fecha = (
        valor
    ) =>
        new Date(
            `${valor}T00:00:00`
        ).toLocaleDateString(
            "es-MX"
        );

    if (error) {
        return (
            <div className="print-page-screen">
                <BackButton to={`/membresias/clientes/${id}`} label="Volver al cliente" />
                <div className="alert alert-error" role="alert">
                    {error}
                </div>
            </div>
        );
    }

    if (!cliente || !membresia) {
        return (
            <div className="print-page-screen">
                Cargando membresía...
            </div>
        );
    }

    return (
        <div className="print-page-screen">

            <div className="print-toolbar no-print">

                <BackButton
                    to={`/membresias/clientes/${id}`}
                    label="Volver al cliente"
                />

                <button
                    type="button"
                    className="btn-primary"
                    onClick={imprimir}
                >
                    <Printer size={17} />
                    Imprimir
                </button>

            </div>

            <div className="credential-print-area">

                <div className="membership-card-print">

                    <div className="membership-card-accent" />

                    <div className="membership-card-header">

                        <div className="print-brand-mark">
                            A
                        </div>

                        <div>
                            <strong>
                                ALPHA GROUP
                            </strong>
                            <span>
                                MEMBER
                            </span>
                        </div>

                    </div>

                    <div className="membership-card-body">

                        <div className="membership-photo">

                            {cliente.tieneFoto && !fotoFallida ? (

                                <img
                                    ref={foto}
                                    onError={() => setFotoFallida(true)}
                                    src={
                                        obtenerFotoClienteUrl(
                                            cliente.id
                                        )
                                    }
                                    alt=""
                                />

                            ) : (

                                <span>
                                    {
                                        cliente.nombre
                                            .charAt(0)
                                            .toUpperCase()
                                    }
                                </span>
                            )}

                        </div>

                        <div className="membership-print-info">

                            <small>
                                MIEMBRO
                            </small>

                            <h2>
                                {cliente.nombre}{" "}
                                {cliente.apellidos}
                            </h2>

                            <div className="membership-print-plan">
                                {
                                    membresia.nombreMembresia
                                }
                            </div>

                            <div className="membership-print-dates">

                                <div>
                                    <span>
                                        DESDE
                                    </span>
                                    <strong>
                                        {fecha(
                                            membresia.fechaInicio
                                        )}{membresia.horaVigencia && " " + membresia.horaVigencia.slice(0, 5)}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        HASTA
                                    </span>
                                    <strong>
                                        {fecha(
                                            membresia.fechaFin
                                        )}{membresia.horaVigencia && " " + membresia.horaVigencia.slice(0, 5)}
                                    </strong>
                                </div>

                            </div>

                        </div>

                    </div>

                    <div className="membership-card-footer">
                        Cliente #{
                            String(
                                cliente.id
                            ).padStart(
                                5,
                                "0"
                            )
                        }
                    </div>

                </div>

            </div>

        </div>
    );
}

export default CredencialMembresia;