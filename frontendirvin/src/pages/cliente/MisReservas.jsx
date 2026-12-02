import {
    CalendarDays,
    Check,
    Clock,
    Dumbbell,
    MapPin,
    RefreshCw,
    X,
} from "lucide-react";

import {
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    cancelarMiClase,
    cancelarMiPadel,
    obtenerCanchasPadelCliente,
    obtenerClasesDisponiblesCliente,
    obtenerConfiguracionPadelCliente,
    obtenerMisClases,
    obtenerMisReservasPadel,
    reservarMiClase,
    reservarMiPadel,
} from "../../service/miReservaService";

function MisReservas() {

    const iso =
        (fecha) => {

            const year =
                fecha.getFullYear();

            const month =
                String(
                    fecha.getMonth()
                    + 1
                ).padStart(
                    2,
                    "0"
                );

            const day =
                String(
                    fecha.getDate()
                ).padStart(
                    2,
                    "0"
                );

            return `${year}-${month}-${day}`;
        };

    const hoy =
        new Date();

    const sieteDias =
        new Date();

    sieteDias.setDate(
        hoy.getDate()
        + 7
    );

    const [
        tipo,
        setTipo,
    ] = useState(
        "INDOOR"
    );

    const [
        clases,
        setClases,
    ] = useState([]);

    const [
        misClases,
        setMisClases,
    ] = useState([]);

    const [
        misPadel,
        setMisPadel,
    ] = useState([]);

    const [
        canchas,
        setCanchas,
    ] = useState([]);

    const [
        configuracion,
        setConfiguracion,
    ] = useState(null);

    const [
        padel,
        setPadel,
    ] = useState({
        canchaId:
            "",

        fecha:
            iso(hoy),

        horaInicio:
            "",

        horaFin:
            "",

        cantidadPalas:
            0,

        paquetesPelotas:
            0,
    });

    const [
        cargando,
        setCargando,
    ] = useState(true);

    const [
        procesando,
        setProcesando,
    ] = useState(false);

    const [
        error,
        setError,
    ] = useState("");

    const [
        mensaje,
        setMensaje,
    ] = useState("");

    const cargarGeneral =
        async () => {

            try {

                setCargando(
                    true
                );

                setError("");

                const [
                    reservasClase,
                    reservasPadel,
                    canchasData,
                    configuracionData,
                ] =
                    await Promise.all([
                        obtenerMisClases(),
                        obtenerMisReservasPadel(),
                        obtenerCanchasPadelCliente(),
                        obtenerConfiguracionPadelCliente(),
                    ]);

                setMisClases(
                    reservasClase
                );

                setMisPadel(
                    reservasPadel
                );

                setCanchas(
                    canchasData
                );

                setConfiguracion(
                    configuracionData
                );

            } catch (err) {

                console.error(
                    "Error cargando reservaciones:",
                    err
                );

                setError(
                    err.response?.data
                        ?.mensaje
                    || "No fue posible cargar las reservaciones."
                );

            } finally {

                setCargando(
                    false
                );
            }
        };

    const cargarClases =
        async () => {

            try {

                const resultado =
                    await obtenerClasesDisponiblesCliente(
                        tipo,
                        iso(hoy),
                        iso(sieteDias)
                    );

                setClases(
                    resultado
                );

            } catch (err) {

                console.error(
                    "Error cargando clases:",
                    err
                );

                setError(
                    err.response?.data
                        ?.mensaje
                    || "No fue posible consultar las clases."
                );
            }
        };

    useEffect(() => {

        cargarGeneral();

    }, []);

    useEffect(() => {

        cargarClases();

    }, [tipo]);

    const reservarClase =
        async (
            sesionId
        ) => {

            try {

                setProcesando(
                    true
                );

                setError("");
                setMensaje("");

                await reservarMiClase(
                    sesionId
                );

                setMensaje(
                    "Clase reservada correctamente."
                );

                await Promise.all([
                    cargarGeneral(),
                    cargarClases(),
                ]);

            } catch (err) {

                setError(
                    err.response?.data
                        ?.mensaje
                    || "No fue posible reservar la clase."
                );

            } finally {

                setProcesando(
                    false
                );
            }
        };

    const cancelarClase =
        async (
            id
        ) => {

            try {

                setProcesando(
                    true
                );

                setError("");
                setMensaje("");

                await cancelarMiClase(
                    id
                );

                setMensaje(
                    "Reserva de clase cancelada."
                );

                await Promise.all([
                    cargarGeneral(),
                    cargarClases(),
                ]);

            } catch (err) {

                setError(
                    err.response?.data
                        ?.mensaje
                    || "No fue posible cancelar la reserva."
                );

            } finally {

                setProcesando(
                    false
                );
            }
        };

    const cambiarPadel =
        (
            campo,
            valor
        ) => {

            setPadel(
                (anterior) => ({
                    ...anterior,

                    [campo]:
                        valor,
                })
            );
        };

    const reservarPadel =
        async (
            event
        ) => {

            event.preventDefault();

            setError("");
            setMensaje("");

            if (
                !padel.canchaId
                || !padel.fecha
                || !padel.horaInicio
                || !padel.horaFin
            ) {

                setError(
                    "Completa los datos de la reservación."
                );

                return;
            }

            try {

                setProcesando(
                    true
                );

                await reservarMiPadel({
                    canchaId:
                        Number(
                            padel.canchaId
                        ),

                    fecha:
                        padel.fecha,

                    horaInicio:
                        padel.horaInicio,

                    horaFin:
                        padel.horaFin,

                    cantidadPalas:
                        Number(
                            padel.cantidadPalas
                            || 0
                        ),

                    paquetesPelotas:
                        Number(
                            padel.paquetesPelotas
                            || 0
                        ),
                });

                setMensaje(
                    "Reservación de Pádel registrada correctamente."
                );

                setPadel(
                    (anterior) => ({
                        ...anterior,

                        horaInicio:
                            "",

                        horaFin:
                            "",

                        cantidadPalas:
                            0,

                        paquetesPelotas:
                            0,
                    })
                );

                await cargarGeneral();

            } catch (err) {

                setError(
                    err.response?.data
                        ?.mensaje
                    || "No fue posible registrar la reservación."
                );

            } finally {

                setProcesando(
                    false
                );
            }
        };

    const cancelarPadel =
        async (
            id
        ) => {

            try {

                setProcesando(
                    true
                );

                setError("");
                setMensaje("");

                await cancelarMiPadel(
                    id
                );

                setMensaje(
                    "Reservación de Pádel cancelada."
                );

                await cargarGeneral();

            } catch (err) {

                setError(
                    err.response?.data
                        ?.mensaje
                    || "No fue posible cancelar la reservación."
                );

            } finally {

                setProcesando(
                    false
                );
            }
        };

    const horas =
        useMemo(() => {

            if (!configuracion) {

                return [];
            }

            const apertura =
                Number(
                    configuracion
                        .horaApertura
                        ?.substring(
                            0,
                            2
                        )
                );

            const cierre =
                Number(
                    configuracion
                        .horaCierre
                        ?.substring(
                            0,
                            2
                        )
                );

            const lista = [];

            for (
                let hora = apertura;
                hora <= cierre;
                hora++
            ) {

                lista.push(
                    `${String(
                        hora
                    ).padStart(
                        2,
                        "0"
                    )}:00`
                );
            }

            return lista;

        }, [
            configuracion,
        ]);

    const dinero =
        (valor) => {

            return Number(
                valor || 0
            ).toLocaleString(
                "es-MX",
                {
                    style:
                        "currency",

                    currency:
                        "MXN",
                }
            );
        };

    if (cargando) {

        return (

            <div className="cliente-loading">
                Cargando reservaciones...
            </div>
        );
    }

    return (

        <div className="cliente-page">

            <div className="cliente-hero">

                <span className="page-eyebrow">
                    MI ALPHA
                </span>

                <h1>
                    Mis reservaciones
                </h1>

                <p>
                    Reserva clases de Indoor Cycling,
                    Barre y canchas de Pádel desde tu cuenta.
                </p>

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

            {/* ==========================================
                CLASES DISPONIBLES
            =========================================== */}

            <section className="card">

                <div className="section-heading">

                    <div>

                        <span className="page-eyebrow">
                            CLASES
                        </span>

                        <h2>
                            Reservar clase
                        </h2>

                        <p>
                            Próximas clases disponibles
                            durante los siguientes 7 días.
                        </p>

                    </div>

                    <Dumbbell
                        size={21}
                    />

                </div>

                <div className="filter-pills">

                    <button
                        type="button"
                        className={
                            tipo === "INDOOR"
                                ? "active"
                                : ""
                        }
                        onClick={() =>
                            setTipo(
                                "INDOOR"
                            )
                        }
                    >
                        Indoor Cycling
                    </button>

                    <button
                        type="button"
                        className={
                            tipo === "BARRE"
                                ? "active"
                                : ""
                        }
                        onClick={() =>
                            setTipo(
                                "BARRE"
                            )
                        }
                    >
                        Barre
                    </button>

                </div>

                <div
                    style={{
                        display:
                            "grid",

                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(220px, 1fr))",

                        gap:
                            "12px",

                        marginTop:
                            "18px",

                        maxHeight:
                            "360px",

                        overflowY:
                            "auto",
                    }}
                >

                    {clases.length === 0 ? (

                        <div className="empty-state compact">
                            No hay clases disponibles.
                        </div>

                    ) : (

                        clases.map(
                            (clase) => (

                                <div
                                    className="card"
                                    key={
                                        clase.id
                                    }
                                    style={{
                                        padding:
                                            "16px",
                                    }}
                                >

                                    <strong>
                                        {
                                            clase.nombreGrupo
                                        }
                                    </strong>

                                    <p>
                                        {
                                            clase.nombreInstructor
                                        }
                                    </p>

                                    <div
                                        style={{
                                            display:
                                                "grid",

                                            gap:
                                                "5px",

                                            margin:
                                                "12px 0",
                                        }}
                                    >

                                        <span>
                                            <CalendarDays
                                                size={14}
                                            />
                                            {" "}
                                            {
                                                clase.fecha
                                            }
                                        </span>

                                        <span>
                                            <Clock
                                                size={14}
                                            />
                                            {" "}
                                            {
                                                clase.horaInicio
                                                    ?.substring(
                                                        0,
                                                        5
                                                    )
                                            }
                                            {" - "}
                                            {
                                                clase.horaFin
                                                    ?.substring(
                                                        0,
                                                        5
                                                    )
                                            }
                                        </span>

                                    </div>

                                    <p>
                                        {
                                            clase.lugaresDisponibles
                                        }{" "}
                                        lugares disponibles
                                    </p>

                                    <button
                                        type="button"
                                        className="btn-primary"
                                        disabled={
                                            procesando
                                            || clase.lugaresDisponibles
                                            <= 0
                                        }
                                        onClick={() =>
                                            reservarClase(
                                                clase.id
                                            )
                                        }
                                    >

                                        <Check
                                            size={16}
                                        />

                                        Reservar

                                    </button>

                                </div>
                            )
                        )
                    )}

                </div>

            </section>

            {/* ==========================================
                MIS CLASES
            =========================================== */}

            <section className="card table-card">

                <div className="reservation-table-header">

                    <div>

                        <h2>
                            Mis clases
                        </h2>

                        <p>
                            Historial de reservaciones.
                        </p>

                    </div>

                </div>

                <div
                    className="table-responsive"
                    style={{
                        maxHeight:
                            "350px",

                        overflowY:
                            "auto",
                    }}
                >

                    <table className="tabla">

                        <thead>

                            <tr>
                                <th>Servicio</th>
                                <th>Grupo</th>
                                <th>Fecha</th>
                                <th>Horario</th>
                                <th>Instructor</th>
                                <th>Estado</th>
                                <th></th>
                            </tr>

                        </thead>

                        <tbody>

                            {misClases.map(
                                (reserva) => (

                                    <tr
                                        key={
                                            reserva.id
                                        }
                                    >

                                        <td>
                                            {
                                                reserva.tipoServicio
                                            }
                                        </td>

                                        <td>
                                            {
                                                reserva.nombreGrupo
                                            }
                                        </td>

                                        <td>
                                            {
                                                reserva.fecha
                                            }
                                        </td>

                                        <td>
                                            {
                                                reserva.horaInicio
                                                    ?.substring(
                                                        0,
                                                        5
                                                    )
                                            }
                                            {" - "}
                                            {
                                                reserva.horaFin
                                                    ?.substring(
                                                        0,
                                                        5
                                                    )
                                            }
                                        </td>

                                        <td>
                                            {
                                                reserva.nombreInstructor
                                            }
                                        </td>

                                        <td>

                                            <span
                                                className={
                                                    reserva.estado
                                                    === "RESERVADA"
                                                        ? "badge badge-vigente"
                                                        : "badge badge-vencida"
                                                }
                                            >
                                                {
                                                    reserva.estado
                                                }
                                            </span>

                                        </td>

                                        <td>

                                            {reserva.estado
                                                === "RESERVADA"
                                                && (

                                                <button
                                                    type="button"
                                                    className="btn-secondary btn-small"
                                                    disabled={
                                                        procesando
                                                    }
                                                    onClick={() =>
                                                        cancelarClase(
                                                            reserva.id
                                                        )
                                                    }
                                                >

                                                    <X
                                                        size={14}
                                                    />

                                                    Cancelar

                                                </button>
                                            )}

                                        </td>

                                    </tr>
                                )
                            )}

                        </tbody>

                    </table>

                </div>

            </section>

            {/* ==========================================
                PÁDEL
            =========================================== */}

            <section className="card">

                <div className="section-heading">

                    <div>

                        <span className="page-eyebrow">
                            PÁDEL
                        </span>

                        <h2>
                            Reservar cancha
                        </h2>

                        {configuracion && (

                            <p>
                                Tarifa día:{" "}
                                <strong>
                                    {
                                        dinero(
                                            configuracion.tarifaDia
                                        )
                                    }
                                </strong>
                                {" · "}
                                Tarifa noche:{" "}
                                <strong>
                                    {
                                        dinero(
                                            configuracion.tarifaNoche
                                        )
                                    }
                                </strong>
                            </p>
                        )}

                    </div>

                    <MapPin
                        size={21}
                    />

                </div>

                <form
                    onSubmit={
                        reservarPadel
                    }
                >

                    <div className="form-grid">

                        <div className="form-group">

                            <label>
                                Cancha *
                            </label>

                            <select
                                value={
                                    padel.canchaId
                                }
                                onChange={
                                    (event) =>
                                        cambiarPadel(
                                            "canchaId",
                                            event.target.value
                                        )
                                }
                                required
                            >

                                <option value="">
                                    Selecciona una cancha
                                </option>

                                {canchas.map(
                                    (cancha) => (

                                        <option
                                            value={
                                                cancha.id
                                            }
                                            key={
                                                cancha.id
                                            }
                                        >
                                            {
                                                cancha.nombre
                                            }
                                        </option>
                                    )
                                )}

                            </select>

                        </div>

                        <div className="form-group">

                            <label>
                                Fecha *
                            </label>

                            <input
                                type="date"
                                min={
                                    iso(hoy)
                                }
                                value={
                                    padel.fecha
                                }
                                onChange={
                                    (event) =>
                                        cambiarPadel(
                                            "fecha",
                                            event.target.value
                                        )
                                }
                                required
                            />

                        </div>

                        <div className="form-group">

                            <label>
                                Hora inicio *
                            </label>

                            <select
                                value={
                                    padel.horaInicio
                                }
                                onChange={
                                    (event) =>
                                        cambiarPadel(
                                            "horaInicio",
                                            event.target.value
                                        )
                                }
                                required
                            >

                                <option value="">
                                    Selecciona
                                </option>

                                {horas
                                    .slice(
                                        0,
                                        -1
                                    )
                                    .map(
                                        (hora) => (

                                            <option
                                                value={
                                                    hora
                                                }
                                                key={
                                                    hora
                                                }
                                            >
                                                {
                                                    hora
                                                }
                                            </option>
                                        )
                                    )}

                            </select>

                        </div>

                        <div className="form-group">

                            <label>
                                Hora fin *
                            </label>

                            <select
                                value={
                                    padel.horaFin
                                }
                                onChange={
                                    (event) =>
                                        cambiarPadel(
                                            "horaFin",
                                            event.target.value
                                        )
                                }
                                required
                            >

                                <option value="">
                                    Selecciona
                                </option>

                                {horas.map(
                                    (hora) => (

                                        <option
                                            value={
                                                hora
                                            }
                                            key={
                                                hora
                                            }
                                        >
                                            {
                                                hora
                                            }
                                        </option>
                                    )
                                )}

                            </select>

                        </div>

                        <div className="form-group">

                            <label>
                                Palas
                            </label>

                            <input
                                type="number"
                                min="0"
                                value={
                                    padel.cantidadPalas
                                }
                                onChange={
                                    (event) =>
                                        cambiarPadel(
                                            "cantidadPalas",
                                            event.target.value
                                        )
                                }
                            />

                        </div>

                        <div className="form-group">

                            <label>
                                Paquetes de pelotas
                            </label>

                            <input
                                type="number"
                                min="0"
                                value={
                                    padel.paquetesPelotas
                                }
                                onChange={
                                    (event) =>
                                        cambiarPadel(
                                            "paquetesPelotas",
                                            event.target.value
                                        )
                                }
                            />

                        </div>

                    </div>

                    {configuracion && (

                        <p>
                            Pala:{" "}
                            {
                                dinero(
                                    configuracion.precioPala
                                )
                            }
                            {" · "}
                            Paquete de pelotas:{" "}
                            {
                                dinero(
                                    configuracion.precioPaquetePelotas
                                )
                            }
                        </p>
                    )}

                    <button
                        type="submit"
                        className="btn-primary"
                        disabled={
                            procesando
                        }
                    >

                        <CalendarDays
                            size={17}
                        />

                        Reservar cancha

                    </button>

                </form>

            </section>

            {/* ==========================================
                MIS RESERVAS PÁDEL
            =========================================== */}

            <section className="card table-card">

                <div className="reservation-table-header">

                    <div>

                        <h2>
                            Mis reservas de Pádel
                        </h2>

                    </div>

                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={
                            cargarGeneral
                        }
                    >

                        <RefreshCw
                            size={15}
                        />

                        Actualizar

                    </button>

                </div>

                <div
                    className="table-responsive"
                    style={{
                        maxHeight:
                            "350px",

                        overflowY:
                            "auto",
                    }}
                >

                    <table className="tabla">

                        <thead>

                            <tr>
                                <th>Fecha</th>
                                <th>Cancha</th>
                                <th>Horario</th>
                                <th>Extras</th>
                                <th>Total</th>
                                <th>Estado</th>
                                <th></th>
                            </tr>

                        </thead>

                        <tbody>

                            {misPadel.map(
                                (reserva) => (

                                    <tr
                                        key={
                                            reserva.id
                                        }
                                    >

                                        <td>
                                            {
                                                reserva.fecha
                                            }
                                        </td>

                                        <td>
                                            {
                                                reserva.nombreCancha
                                            }
                                        </td>

                                        <td>
                                            {
                                                reserva.horaInicio
                                                    ?.substring(
                                                        0,
                                                        5
                                                    )
                                            }
                                            {" - "}
                                            {
                                                reserva.horaFin
                                                    ?.substring(
                                                        0,
                                                        5
                                                    )
                                            }
                                        </td>

                                        <td>
                                            {
                                                reserva.cantidadPalas
                                            }{" "}
                                            palas /{" "}
                                            {
                                                reserva.paquetesPelotas
                                            }{" "}
                                            pelotas
                                        </td>

                                        <td>
                                            {
                                                dinero(
                                                    reserva.total
                                                )
                                            }
                                        </td>

                                        <td>

                                            <span
                                                className={
                                                    reserva.estado
                                                    === "RESERVADA"
                                                        ? "badge badge-vigente"
                                                        : "badge badge-vencida"
                                                }
                                            >
                                                {
                                                    reserva.estado
                                                }
                                            </span>

                                        </td>

                                        <td>

                                            {reserva.estado
                                                === "RESERVADA"
                                                && (

                                                <button
                                                    type="button"
                                                    className="btn-secondary btn-small"
                                                    disabled={
                                                        procesando
                                                    }
                                                    onClick={() =>
                                                        cancelarPadel(
                                                            reserva.id
                                                        )
                                                    }
                                                >

                                                    <X
                                                        size={14}
                                                    />

                                                    Cancelar

                                                </button>
                                            )}

                                        </td>

                                    </tr>
                                )
                            )}

                        </tbody>

                    </table>

                </div>

            </section>

        </div>
    );
}

export default MisReservas;