import {
    CalendarDays,
    CreditCard,
    History,
    Printer,
    RefreshCw,
} from "lucide-react";

import {
    useEffect,
    useState,
} from "react";

import {
    useNavigate,
    useParams,
} from "react-router-dom";

import BackButton
    from "../../components/BackButton";

import {
    contratarMembresia,
    obtenerCliente,
    obtenerFotoClienteUrl,
    obtenerHistorial,
    obtenerVigenciaPrevista,
    obtenerMembresiaActual,
    renovarMembresia,
} from "../../service/clienteService";

import {
    obtenerMembresias,
} from "../../service/membresiaService";

function fechaConHora(fecha, hora) {
    if (!fecha) return "?";
    const [anio, mes, dia] = fecha.split("-");
    const fechaLegible = [dia, mes, anio].join("/");
    return hora ? fechaLegible + " " + hora.slice(0, 5) : fechaLegible;
}

function DetalleCliente() {

    const { id } =
        useParams();

    const navigate =
        useNavigate();

    const [
        cliente,
        setCliente,
    ] = useState(null);

    const [
        membresiaActual,
        setMembresiaActual,
    ] = useState(null);

    const [
        historial,
        setHistorial,
    ] = useState([]);

    const [
        planes,
        setPlanes,
    ] = useState([]);

    const [
        membresiaSeleccionada,
        setMembresiaSeleccionada,
    ] = useState("");

    const [
        cargando,
        setCargando,
    ] = useState(true);

    const [
        error,
        setError,
    ] = useState("");

    const [
        mensaje,
        setMensaje,
    ] = useState("");

    const [vistaPrevia, setVistaPrevia] = useState(null);
    const [guardando, setGuardando] = useState(false);

    useEffect(() => {
        cargarDatos();
    }, [id]);

    useEffect(() => {
        if (!membresiaSeleccionada) return;
        const control = new AbortController();
        obtenerVigenciaPrevista(id, membresiaSeleccionada, control.signal)
            .then(datos => {
                if (!control.signal.aborted) {
                    setVistaPrevia({ clienteId: id, planId: membresiaSeleccionada, datos });
                }
            })
            .catch(err => {
                if (!control.signal.aborted) {
                    setVistaPrevia({
                        clienteId: id,
                        planId: membresiaSeleccionada,
                        error: err.response?.data?.mensaje || "No se pudo consultar la vigencia prevista.",
                    });
                }
            });
        return () => control.abort();
    }, [id, membresiaSeleccionada]);

    const consultaActual = vistaPrevia?.clienteId === id && vistaPrevia.planId === membresiaSeleccionada
        ? vistaPrevia
        : null;
    const vigenciaPrevista = consultaActual?.datos;

    const cargarDatos =
        async () => {

            try {

                setCargando(true);

                const [
                    clienteData,
                    historialData,
                    planesData,
                ] = await Promise.all([
                    obtenerCliente(id),
                    obtenerHistorial(id),
                    obtenerMembresias(),
                ]);

                setCliente(
                    clienteData
                );

                setHistorial(
                    historialData
                );

                setPlanes(
                    planesData
                );

                try {

                    const actual =
                        await obtenerMembresiaActual(
                            id
                        );

                    setMembresiaActual(
                        actual
                    );

                } catch {
                    setMembresiaActual(null);
                }

                setError("");

            } catch (err) {

                setError(
                    err.response?.data?.mensaje
                    || "No se pudo cargar el cliente."
                );

            } finally {

                setCargando(false);
            }
        };

    const procesar = async () => {
        if (!vigenciaPrevista || guardando) return;

        setGuardando(true);
        setError("");
        setMensaje("");
        try {
            const renovacion = historial.length > 0;
            const operacion = renovacion ? renovarMembresia : contratarMembresia;
            const registro = await operacion(id, Number(membresiaSeleccionada));
            const inicio = fechaConHora(registro.fechaInicio, registro.horaVigencia);
            const fin = fechaConHora(registro.fechaFin, registro.horaVigencia);
            const estado = registro.estado === "PENDIENTE"
                ? "Renovación programada."
                : renovacion ? "Membresía renovada." : "Membresía contratada.";

            setMensaje(estado + " Inicio: " + inicio + ". Vencimiento: " + fin + ".");
            setVistaPrevia(null);
            setMembresiaSeleccionada("");
            await cargarDatos();
        } catch (err) {
            setError(err.response?.data?.mensaje || "No se pudo procesar la membresía.");
        } finally {
            setGuardando(false);
        }
    };

    const formatearFecha = (
        fecha
    ) => {

        if (!fecha) {
            return "—";
        }

        return new Date(
            `${fecha}T00:00:00`
        ).toLocaleDateString(
            "es-MX"
        );
    };

    const formatearPrecio = (
        precio
    ) =>
        Number(
            precio || 0
        ).toLocaleString(
            "es-MX",
            {
                style: "currency",
                currency: "MXN",
            }
        );

    if (cargando) {
        return (
            <div className="page-loading">
                Cargando cliente...
            </div>
        );
    }

    if (!cliente) {
        return (
            <div className="alert alert-error">
                {error}
            </div>
        );
    }

    return (
        <div className="page">

            <BackButton
                to="/membresias/clientes"
                label="Volver a clientes"
            />

            <div className="profile-header">

                <div className="profile-main">

                    <div className="profile-photo">

                        {cliente.tieneFoto ? (

                            <img
                                src={
                                    obtenerFotoClienteUrl(
                                        cliente.id
                                    )
                                }
                                alt={
                                    cliente.nombre
                                }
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

                    <div>

                        <span className="page-eyebrow">
                            CLIENTE #{
                                cliente.id
                            }
                        </span>

                        <h1>
                            {cliente.nombre}{" "}
                            {cliente.apellidos}
                        </h1>

                        <p>
                            {
                                cliente.telefono
                                || "Sin teléfono"
                            }
                            {" · "}
                            {
                                cliente.correo
                                || "Sin correo"
                            }
                        </p>

                    </div>

                </div>

                <div className="profile-actions">

                    <button
                        type="button"
                        className="btn-secondary"
                        disabled={
                            !membresiaActual
                        }
                        onClick={() =>
                            navigate(
                                `/membresias/clientes/${id}/credencial`
                            )
                        }
                    >
                        <Printer
                            size={17}
                        />
                        Imprimir membresía
                    </button>

                </div>

            </div>

            {error && (
                <div className="alert alert-error">
                    {error}
                </div>
            )}

            {mensaje && (
                <div className="alert alert-success">
                    {mensaje}
                </div>
            )}

            <div className="detail-grid">

                <div className="card">

                    <div className="section-heading">

                        <div>
                            <h2>
                                Membresía actual
                            </h2>
                            <p>
                                Estado de acceso
                                del cliente.
                            </p>
                        </div>

                        <CreditCard
                            size={22}
                        />

                    </div>

                    {membresiaActual ? (

                        <div className="membership-summary">

                            <div className="membership-plan">
                                {
                                    membresiaActual
                                        .nombreMembresia
                                }
                            </div>

                            <span className="badge badge-vigente">
                                VIGENTE
                            </span>

                            <div className="info-list">

                                <div>
                                    <CalendarDays
                                        size={17}
                                    />

                                    <span>
                                        Inicio
                                    </span>

                                    <strong>
                                        {formatearFecha(
                                            membresiaActual
                                                .fechaInicio
                                        )}{membresiaActual.horaVigencia && " " + membresiaActual.horaVigencia.slice(0, 5)}
                                    </strong>
                                </div>

                                <div>
                                    <CalendarDays
                                        size={17}
                                    />

                                    <span>
                                        Vencimiento
                                    </span>

                                    <strong>
                                        {formatearFecha(
                                            membresiaActual
                                                .fechaFin
                                        )}{membresiaActual.horaVigencia && " " + membresiaActual.horaVigencia.slice(0, 5)}
                                    </strong>
                                </div>

                                <div>
                                    <CreditCard
                                        size={17}
                                    />

                                    <span>
                                        Precio pagado
                                    </span>

                                    <strong>
                                        {formatearPrecio(
                                            membresiaActual
                                                .precioPagado
                                        )}
                                    </strong>
                                </div>

                            </div>

                        </div>

                    ) : (

                        <div className="empty-state compact">
                            <CreditCard
                                size={30}
                            />
                            <h3>
                                Sin membresía vigente
                            </h3>
                            <p>
                                Selecciona un plan para
                                contratar o renovar.
                            </p>
                        </div>
                    )}

                </div>

                <div className="card">

                    <div className="section-heading">

                        <div>
                            <h2>
                                {historial.length === 0
                                    ? "Contratar membresía"
                                    : "Renovar membresía"}
                            </h2>

                            <p>
                                Selecciona el plan que
                                desea adquirir el cliente.
                            </p>
                        </div>

                        <RefreshCw
                            size={22}
                        />

                    </div>

                    <div className="form-group">

                        <label>
                            Plan de membresía
                            <span className="required">
                                *
                            </span>
                        </label>

                        <select
                            value={
                                membresiaSeleccionada
                            }
                            disabled={guardando}
                            onChange={(evento) => {
                                setVistaPrevia(null);
                                setMembresiaSeleccionada(evento.target.value);
                            }}
                        >

                            <option value="">
                                Selecciona un plan
                            </option>

                            {planes.map(
                                (plan) => (

                                    <option
                                        value={
                                            plan.id
                                        }
                                        key={
                                            plan.id
                                        }
                                    >
                                        {
                                            plan.nombre
                                        }
                                        {" · "}
                                        {
                                            plan.duracionDias
                                        } días
                                        {" · "}
                                        {
                                            formatearPrecio(
                                                plan.precio
                                            )
                                        }
                                    </option>

                                )
                            )}

                        </select>

                        <span className="input-help">
                            Las renovaciones respetan
                            el tiempo que el cliente
                            todavía tenga pagado.
                        </span>

                    </div>

                    {membresiaSeleccionada && (
                        <p className="input-help" role="status">
                            {consultaActual?.error || (vigenciaPrevista
                                ? vigenciaPrevista.estado === "PENDIENTE"
                                    ? "Programada del " + fechaConHora(vigenciaPrevista.fechaInicio, vigenciaPrevista.horaVigencia)
                                        + " al " + fechaConHora(vigenciaPrevista.fechaFin, vigenciaPrevista.horaVigencia) + "."
                                    : "Inicio al confirmar. Vencimiento estimado: "
                                        + fechaConHora(vigenciaPrevista.fechaFin, vigenciaPrevista.horaVigencia) + "."
                                : "Consultando la vigencia prevista?")}
                        </p>
                    )}

                    <button
                        type="button"
                        className="btn-primary full-width"
                        disabled={!vigenciaPrevista || guardando}
                        onClick={procesar}
                    >
                        <RefreshCw
                            size={17}
                        />

                        {historial.length === 0
                            ? "Contratar membresía"
                            : "Renovar membresía"}
                    </button>

                </div>

            </div>

            <div className="card">

                <div className="section-heading">

                    <div>
                        <h2>
                            Historial de membresías
                        </h2>

                        <p>
                            Contrataciones y renovaciones
                            anteriores.
                        </p>
                    </div>

                    <History size={22} />

                </div>

                {historial.length === 0 ? (

                    <div className="empty-state compact">
                        Sin historial disponible.
                    </div>

                ) : (

                    <div className="table-responsive">

                        <table className="tabla">

                            <thead>
                                <tr>
                                    <th>
                                        Plan
                                    </th>
                                    <th>
                                        Registrada
                                    </th>
                                    <th>
                                        Inicio
                                    </th>
                                    <th>
                                        Fin
                                    </th>
                                    <th>
                                        Precio pagado
                                    </th>
                                    <th>
                                        Estado
                                    </th>
                                </tr>
                            </thead>

                            <tbody>

                                {historial.map(
                                    (registro) => (

                                        <tr
                                            key={
                                                registro.id
                                            }
                                        >

                                            <td>
                                                <strong>
                                                    {
                                                        registro
                                                            .nombreMembresia
                                                    }
                                                </strong>
                                            </td>

                                            <td>
                                                {fechaConHora(registro.fechaRegistro?.slice(0, 10), registro.fechaRegistro?.slice(11))}
                                            </td>

                                            <td>
                                                {formatearFecha(
                                                    registro
                                                        .fechaInicio
                                                )}{registro.horaVigencia && " " + registro.horaVigencia.slice(0, 5)}
                                            </td>

                                            <td>
                                                {formatearFecha(
                                                    registro
                                                        .fechaFin
                                                )}{registro.horaVigencia && " " + registro.horaVigencia.slice(0, 5)}
                                            </td>

                                            <td>
                                                {formatearPrecio(
                                                    registro
                                                        .precioPagado
                                                )}
                                            </td>

                                            <td>
                                                <span
                                                    className={
                                                        `badge badge-${registro.estado.toLowerCase()}`
                                                    }
                                                >
                                                    {
                                                        registro.estado === "PENDIENTE" ? "PROGRAMADA" : registro.estado
                                                    }
                                                </span>
                                            </td>

                                        </tr>

                                    )
                                )}

                            </tbody>

                        </table>

                    </div>
                )}

            </div>

        </div>
    );
}

export default DetalleCliente;