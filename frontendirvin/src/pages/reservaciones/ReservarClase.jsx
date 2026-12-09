import {
    Bike,
    CalendarDays,
    CalendarRange,
    Check,
    ChevronLeft,
    ChevronRight,
    Clock,
    Dumbbell,
    Ticket,
    Users,
} from "lucide-react";

import {
    useEffect,
    useMemo,
    useState,
} from "react";

import BackButton
    from "../../components/BackButton";

import ClienteSearch
    from "../../components/ClienteSearch";

import {
    comprarPlanReserva,
    obtenerClasesDisponibles,
    obtenerPlanesClienteReserva,
    obtenerPlanesReserva,
    reservarClase,
} from "../../service/reservacionService";

function ReservarClase() {

    /* =====================================================
       UTILIDADES DE FECHA
    ===================================================== */

    const fechaISO = (
        fecha
    ) => {

        const year =
            fecha.getFullYear();

        const month =
            String(
                fecha.getMonth() + 1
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

    const hoyISO =
        fechaISO(
            hoy
        );

    /*
     * Cargamos 60 días.
     *
     * Próximas mostrará solamente 3,
     * pero Calendario podrá consultar
     * fechas dentro de ese periodo
     * sin volver a pedir datos cada vez.
     */
    const fechaLimite =
        new Date();

    fechaLimite.setDate(
        fechaLimite.getDate()
        + 60
    );

    const fechaLimiteISO =
        fechaISO(
            fechaLimite
        );

    const manana =
        new Date();

    manana.setDate(
        manana.getDate()
        + 1
    );

    const mananaISO =
        fechaISO(
            manana
        );

    /* =====================================================
       ESTADO PRINCIPAL
    ===================================================== */

    const [
        tipo,
        setTipo,
    ] = useState(
        "INDOOR"
    );

    const [
        cliente,
        setCliente,
    ] = useState(null);

    const [
        sesiones,
        setSesiones,
    ] = useState([]);

    const [
        sesionId,
        setSesionId,
    ] = useState(null);

    /* =====================================================
       PLANES
    ===================================================== */

    const [
        planesCliente,
        setPlanesCliente,
    ] = useState([]);

    const [
        planes,
        setPlanes,
    ] = useState([]);

    const [
        mostrarPlanes,
        setMostrarPlanes,
    ] = useState(false);

    const [
        planId,
        setPlanId,
    ] = useState(null);

    /* =====================================================
       VISTA DE CLASES
    ===================================================== */

    const [
        vistaClases,
        setVistaClases,
    ] = useState(
        "PROXIMAS"
    );

    const [
        fechaSeleccionada,
        setFechaSeleccionada,
    ] = useState(
        hoyISO
    );

    const [
        filtroHorario,
        setFiltroHorario,
    ] = useState(
        "TODOS"
    );

    /* =====================================================
       MENSAJES
    ===================================================== */

    const [
        error,
        setError,
    ] = useState("");

    const [
        mensaje,
        setMensaje,
    ] = useState("");

    const [
        cargando,
        setCargando,
    ] = useState(false);

    /* =====================================================
       CARGA DE SESIONES
    ===================================================== */

    const cargarSesiones =
        async () => {

            try {

                setCargando(true);

                const datos =
                    await obtenerClasesDisponibles(
                        tipo,
                        hoyISO,
                        fechaLimiteISO
                    );

                setSesiones(
                    datos
                );

                setError("");

            } catch (err) {

                console.error(
                    "Error cargando clases:",
                    err
                );

                setError(
                    err.response?.data?.mensaje
                    || "No se pudieron cargar las clases disponibles."
                );

            } finally {

                setCargando(false);
            }
        };

    /* =====================================================
       CARGA DE PLANES CONFIGURADOS
    ===================================================== */

    const cargarPlanes =
        async () => {

            try {

                const datos =
                    await obtenerPlanesReserva(
                        tipo
                    );

                setPlanes(
                    datos
                );

            } catch (err) {

                console.error(
                    "Error cargando planes:",
                    err
                );

                setError(
                    err.response?.data?.mensaje
                    || "No se pudieron cargar los planes."
                );
            }
        };

    /* =====================================================
       PLANES DEL CLIENTE
    ===================================================== */

    const cargarPlanCliente =
        async () => {

            if (!cliente) {

                setPlanesCliente([]);

                return;
            }

            try {

                const datos =
                    await obtenerPlanesClienteReserva(
                        cliente.id
                    );

                setPlanesCliente(
                    datos.filter(
                        plan =>
                            plan.tipoServicio
                            === tipo
                    )
                );

            } catch (err) {

                console.error(
                    "Error consultando plan:",
                    err
                );

                setError(
                    err.response?.data?.mensaje
                    || "No se pudo consultar el plan del cliente."
                );
            }
        };

    /* =====================================================
       EFECTOS
    ===================================================== */

    useEffect(() => {

        cargarSesiones();
        cargarPlanes();

        setSesionId(null);
        setMostrarPlanes(false);
        setPlanId(null);

    }, [
        tipo,
    ]);

    useEffect(() => {

        cargarPlanCliente();

        setSesionId(null);
        setMostrarPlanes(false);
        setPlanId(null);

    }, [
        cliente,
        tipo,
    ]);

    /* =====================================================
       PLAN VIGENTE HOY
    ===================================================== */

    const planVigente =
        useMemo(() => {

            return planesCliente.find(
                plan =>
                    plan.estado
                    === "VIGENTE"
            );

        }, [
            planesCliente,
        ]);

    const planPendiente =
        useMemo(() => {

            return planesCliente.find(
                plan =>
                    plan.estado
                    === "PENDIENTE"
            );

        }, [
            planesCliente,
        ]);

    /* =====================================================
       SESIÓN SELECCIONADA
    ===================================================== */

    const sesionSeleccionada =
        useMemo(() => {

            return sesiones.find(
                sesion =>
                    String(
                        sesion.id
                    )
                    === String(
                        sesionId
                    )
            );

        }, [
            sesiones,
            sesionId,
        ]);

    /* =====================================================
       PLAN QUE CUBRE LA FECHA DE LA SESIÓN
    ===================================================== */

    const planCompatibleSesion =
        useMemo(() => {

            if (
                !sesionSeleccionada
            ) {

                return null;
            }

            return planesCliente.find(
                plan => {

                    if (
                        plan.tipoServicio
                        !== tipo
                    ) {

                        return false;
                    }

                    const cubreFecha =
                        plan.fechaInicio
                        <= sesionSeleccionada.fecha
                        &&
                        plan.fechaFin
                        >= sesionSeleccionada.fecha;

                    const tieneClases =
                        plan.clasesDisponibles
                        === null
                        ||
                        plan.clasesDisponibles
                        > 0;

                    return (
                        cubreFecha
                        &&
                        tieneClases
                    );
                }
            );

        }, [
            planesCliente,
            sesionSeleccionada,
            tipo,
        ]);

    /* =====================================================
       SESIONES DISPONIBLES
    ===================================================== */

    const sesionesDisponibles =
        useMemo(() => {

            return sesiones.filter(
                sesion =>
                    sesion.estado
                    === "PROGRAMADA"
                    &&
                    sesion.lugaresDisponibles
                    > 0
            );

        }, [
            sesiones,
        ]);

    /* =====================================================
       SOLO LAS 3 PRÓXIMAS
    ===================================================== */

    const proximasClases =
        useMemo(() => {

            return sesionesDisponibles
                .slice(
                    0,
                    3
                );

        }, [
            sesionesDisponibles,
        ]);

    /* =====================================================
       CLASES DE LA FECHA ELEGIDA
    ===================================================== */

    const clasesFechaSeleccionada =
        useMemo(() => {

            return sesionesDisponibles.filter(
                sesion =>
                    sesion.fecha
                    === fechaSeleccionada
            );

        }, [
            sesionesDisponibles,
            fechaSeleccionada,
        ]);

    /* =====================================================
       FILTRO MAÑANA / TARDE
    ===================================================== */

    const aplicarFiltroHorario =
        lista => {

            if (
                filtroHorario
                === "TODOS"
            ) {

                return lista;
            }

            return lista.filter(
                sesion => {

                    const hora =
                        Number(
                            sesion
                                .horaInicio
                                .substring(
                                    0,
                                    2
                                )
                        );

                    if (
                        filtroHorario
                        === "MANANA"
                    ) {

                        return hora < 13;
                    }

                    return hora >= 13;
                }
            );
        };

    const clasesCalendario =
        useMemo(() => {

            return aplicarFiltroHorario(
                clasesFechaSeleccionada
            );

        }, [
            clasesFechaSeleccionada,
            filtroHorario,
        ]);

    /* =====================================================
       ASIGNAR PLAN
    ===================================================== */

    const asignarPlan =
        async () => {

            if (!cliente) {

                setError(
                    "Selecciona un cliente."
                );

                return;
            }

            if (!planId) {

                setError(
                    "Selecciona un plan."
                );

                return;
            }

            try {

                const planAsignado = await comprarPlanReserva(
                    cliente.id,
                    planId
                );

                await cargarPlanCliente();

                setPlanId(null);

                setMostrarPlanes(false);

                setMensaje(
                    planAsignado.estado === "PENDIENTE"
                        ? `Plan asignado. Inicia el ${planAsignado.fechaInicio}.`
                        : "Plan asignado correctamente."
                );

                setError("");

            } catch (err) {

                setError(
                    err.response?.data?.mensaje
                    || "No se pudo asignar el plan."
                );
            }
        };

    /* =====================================================
       SELECCIONAR SESIÓN
    ===================================================== */

    const seleccionarSesion =
        sesion => {

            setSesionId(
                sesion.id
            );

            setError("");
            setMensaje("");
        };

    /* =====================================================
       RESERVAR
    ===================================================== */

    const confirmar =
        async () => {

            if (!cliente) {

                setError(
                    "Selecciona un cliente."
                );

                return;
            }

            if (!sesionSeleccionada) {

                setError(
                    "Selecciona una clase."
                );

                return;
            }

            if (!planCompatibleSesion) {

                setError(
                    `El cliente no tiene un plan con clases disponibles que cubra el ${sesionSeleccionada.fecha}.`
                );

                return;
            }

            try {

                await reservarClase(
                    cliente.id,
                    sesionSeleccionada.id
                );

                setMensaje(
                    "Lugar reservado correctamente."
                );

                setSesionId(null);

                setError("");

                await cargarSesiones();

                await cargarPlanCliente();

            } catch (err) {

                setError(
                    err.response?.data?.mensaje
                    || "No se pudo reservar la clase."
                );
            }
        };

    /* =====================================================
       CAMBIO DE DÍA
    ===================================================== */

    const moverDia =
        cantidad => {

            const fecha =
                new Date(
                    `${fechaSeleccionada}T12:00:00`
                );

            fecha.setDate(
                fecha.getDate()
                + cantidad
            );

            const nuevaFecha =
                fechaISO(
                    fecha
                );

            if (
                nuevaFecha < hoyISO
            ) {

                return;
            }

            if (
                nuevaFecha
                > fechaLimiteISO
            ) {

                return;
            }

            setFechaSeleccionada(
                nuevaFecha
            );

            setSesionId(null);
            setError("");
        };

    /* =====================================================
       FORMATO
    ===================================================== */

    const dinero =
        valor => {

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

    const nombreFecha =
        fecha => {

            if (
                fecha === hoyISO
            ) {

                return "Hoy";
            }

            if (
                fecha === mananaISO
            ) {

                return "Mañana";
            }

            return new Date(
                `${fecha}T12:00:00`
            ).toLocaleDateString(
                "es-MX",
                {
                    weekday:
                        "long",

                    day:
                        "numeric",

                    month:
                        "long",
                }
            );
        };

    /* =====================================================
       TARJETA DE CLASE
    ===================================================== */

    const renderClase =
        sesion => {

            const seleccionada =
                String(
                    sesionId
                )
                === String(
                    sesion.id
                );

            return (

                <button
                    key={
                        sesion.id
                    }
                    type="button"
                    className={
                        `session-card ${
                            seleccionada
                                ? "selected"
                                : ""
                        }`
                    }
                    onClick={() =>
                        seleccionarSesion(
                            sesion
                        )
                    }
                >

                    <div className="session-card-time">

                        <Clock
                            size={17}
                        />

                        <strong>
                            {
                                sesion
                                    .horaInicio
                                    .substring(
                                        0,
                                        5
                                    )
                            }
                        </strong>

                    </div>

                    <h3>
                        {
                            sesion.nombreGrupo
                        }
                    </h3>

                    <span>
                        {
                            sesion.nombreInstructor
                        }
                    </span>

                    <small
                        style={{
                            marginTop:
                                "4px",
                            textTransform:
                                "capitalize",
                        }}
                    >
                        {
                            nombreFecha(
                                sesion.fecha
                            )
                        }
                    </small>

                    <div className="session-capacity">

                        <Users
                            size={14}
                        />

                        {
                            sesion.lugaresOcupados
                        }
                        /
                        {
                            sesion.cupoMaximo
                        }

                        {" · "}

                        {
                            sesion.lugaresDisponibles
                        }{" "}
                        disponibles

                    </div>

                </button>
            );
        };

    /* =====================================================
       RENDER
    ===================================================== */

    return (
        <div className="page">

            <BackButton
                to="/reservaciones"
                label="Reservaciones"
            />

            <div className="page-header">

                <div>

                    <span className="page-eyebrow">
                        RESERVACIONES
                    </span>

                    <h1>
                        Reservar clase
                    </h1>

                    <p>
                        Consulta las próximas clases
                        o busca una fecha específica
                        en el calendario.
                    </p>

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

            {/* =================================================
                SERVICIO
            ================================================== */}

            <div className="service-tabs">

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

                    <Bike
                        size={18}
                    />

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

                    <Dumbbell
                        size={18}
                    />

                    Barre

                </button>

            </div>

            {/* =================================================
                CLIENTE
            ================================================== */}

            <section className="card">

                <div className="section-heading">

                    <div>

                        <span className="page-eyebrow">
                            PASO 1
                        </span>

                        <h2>
                            Busca al cliente
                        </h2>

                        <p>
                            El sistema revisará
                            automáticamente su plan.
                        </p>

                    </div>

                </div>

                <ClienteSearch
                    value={
                        cliente
                    }
                    onChange={
                        setCliente
                    }
                />

                {cliente && (

                    <div
                        className={
                            `reservation-plan-status ${
                                planVigente
                                    ? "valid"
                                    : "invalid"
                            }`
                        }
                    >

                        <Ticket
                            size={20}
                        />

                        <div className="plan-status-main">

                            <span>

                                {planVigente
                                    ? "PLAN VIGENTE"
                                    : "SIN PLAN VIGENTE"}

                            </span>

                            {planVigente ? (

                                <>

                                    <strong>
                                        {
                                            planVigente
                                                .nombrePlan
                                        }
                                    </strong>

                                    <small>

                                        Vigencia:{" "}
                                        {
                                            planVigente
                                                .fechaInicio
                                        }

                                        {" - "}

                                        {
                                            planVigente
                                                .fechaFin
                                        }

                                    </small>

                                    {planVigente
                                        .clasesDisponibles
                                        !== null
                                        && (

                                        <small>

                                            {
                                                planVigente
                                                    .clasesDisponibles
                                            }{" "}
                                            clases disponibles

                                        </small>
                                    )}

                                </>

                            ) : (

                                <>

                                    <strong>

                                        Necesita un plan de{" "}

                                        {
                                            tipo === "INDOOR"
                                                ? "Indoor Cycling"
                                                : "Barre"
                                        }

                                    </strong>

                                    {planPendiente && (

                                        <small>

                                            Próximo plan:{" "}

                                            {
                                                planPendiente
                                                    .nombrePlan
                                            }

                                            {" · inicia "}

                                            {
                                                planPendiente
                                                    .fechaInicio
                                            }

                                        </small>
                                    )}

                                </>
                            )}

                        </div>

                        <button
                            type="button"
                            className="btn-primary"
                            onClick={() =>
                                setMostrarPlanes(
                                    true
                                )
                            }
                        >
                            {planVigente || planPendiente ? "Asignar plan adicional" : "Asignar plan"}
                        </button>

                    </div>
                )}

            </section>

            {/* =================================================
                PLANES
            ================================================== */}

            {mostrarPlanes
                && cliente
                && (

                <section className="card">

                    <div className="section-heading">

                        <div>

                            <h2>
                                Asignar plan
                            </h2>

                            <p>
                                El cliente puede continuar
                                con la reservación sin salir
                                de esta pantalla.
                            </p>

                        </div>

                    </div>

                    <div className="reservation-plan-grid">

                        {planes.map(
                            plan => (

                                <button
                                    type="button"
                                    key={
                                        plan.id
                                    }
                                    className={
                                        `reservation-plan-card ${
                                            String(
                                                planId
                                            )
                                            === String(
                                                plan.id
                                            )
                                                ? "selected"
                                                : ""
                                        }`
                                    }
                                    onClick={() =>
                                        setPlanId(
                                            plan.id
                                        )
                                    }
                                >

                                    <strong>
                                        {
                                            plan.nombre
                                        }
                                    </strong>

                                    <span className="reservation-plan-price">

                                        {
                                            dinero(
                                                plan.precio
                                            )
                                        }

                                    </span>

                                    <small>

                                        {
                                            plan.cantidadClases
                                            === null
                                                ? "Clases ilimitadas"
                                                : `${plan.cantidadClases} clases`
                                        }

                                    </small>

                                    <small>

                                        {
                                            plan.duracionDias
                                        }{" "}
                                        días

                                    </small>

                                    {plan.incluyeGym && (

                                        <span className="plan-gym-tag">
                                            + GYM
                                        </span>
                                    )}

                                </button>

                            )
                        )}

                    </div>

                    <div className="form-actions">

                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => {

                                setMostrarPlanes(
                                    false
                                );

                                setPlanId(
                                    null
                                );
                            }}
                        >
                            Cancelar
                        </button>

                        <button
                            type="button"
                            className="btn-primary"
                            disabled={
                                !planId
                            }
                            onClick={
                                asignarPlan
                            }
                        >
                            Asignar plan
                        </button>

                    </div>

                </section>
            )}

            {/* =================================================
                CLASES
            ================================================== */}

            {cliente && (

                <section className="card">

                    <div className="section-heading">

                        <div>

                            <span className="page-eyebrow">
                                PASO 2
                            </span>

                            <h2>
                                Selecciona una clase
                            </h2>

                            <p>
                                Usa las próximas opciones
                                para una reservación rápida
                                o consulta una fecha.
                            </p>

                        </div>

                    </div>

                    {/* =========================================
                        CAMBIO DE VISTA
                    ========================================== */}

                    <div
                        className="view-switch"
                        style={{
                            marginBottom:
                                "18px",
                        }}
                    >

                        <button
                            type="button"
                            className={
                                vistaClases
                                === "PROXIMAS"
                                    ? "active"
                                    : ""
                            }
                            onClick={() => {

                                setVistaClases(
                                    "PROXIMAS"
                                );

                                setSesionId(
                                    null
                                );
                            }}
                        >

                            <Clock
                                size={16}
                            />

                            Próximas

                        </button>

                        <button
                            type="button"
                            className={
                                vistaClases
                                === "CALENDARIO"
                                    ? "active"
                                    : ""
                            }
                            onClick={() => {

                                setVistaClases(
                                    "CALENDARIO"
                                );

                                setSesionId(
                                    null
                                );
                            }}
                        >

                            <CalendarRange
                                size={16}
                            />

                            Calendario

                        </button>

                    </div>

                    {/* =========================================
                        PRÓXIMAS
                    ========================================== */}

                    {vistaClases
                        === "PROXIMAS"
                        && (

                        <>

                            <div
                                style={{
                                    marginBottom:
                                        "12px",
                                }}
                            >

                                <strong>
                                    3 próximas clases disponibles
                                </strong>

                            </div>

                            {cargando ? (

                                <div className="empty-state compact">

                                    <Clock
                                        size={28}
                                    />

                                    <p>
                                        Cargando clases...
                                    </p>

                                </div>

                            ) : proximasClases.length === 0 ? (

                                <div className="empty-state compact">

                                    <CalendarDays
                                        size={30}
                                    />

                                    <h3>
                                        Sin próximas clases
                                    </h3>

                                    <p>
                                        No hay sesiones con
                                        lugares disponibles.
                                    </p>

                                </div>

                            ) : (

                                <div className="session-grid">

                                    {proximasClases.map(
                                        renderClase
                                    )}

                                </div>
                            )}

                        </>
                    )}

                    {/* =========================================
                        CALENDARIO
                    ========================================== */}

                    {vistaClases
                        === "CALENDARIO"
                        && (

                        <>

                            <div className="padel-date-selector">

                                <button
                                    type="button"
                                    className="icon-action"
                                    disabled={
                                        fechaSeleccionada
                                        === hoyISO
                                    }
                                    onClick={() =>
                                        moverDia(
                                            -1
                                        )
                                    }
                                >

                                    <ChevronLeft
                                        size={18}
                                    />

                                </button>

                                <div>

                                    <CalendarDays
                                        size={18}
                                    />

                                    <input
                                        type="date"
                                        min={
                                            hoyISO
                                        }
                                        max={
                                            fechaLimiteISO
                                        }
                                        value={
                                            fechaSeleccionada
                                        }
                                        onChange={
                                            event => {

                                                setFechaSeleccionada(
                                                    event.target.value
                                                );

                                                setSesionId(
                                                    null
                                                );
                                            }
                                        }
                                    />

                                    <strong>
                                        {
                                            nombreFecha(
                                                fechaSeleccionada
                                            )
                                        }
                                    </strong>

                                </div>

                                <button
                                    type="button"
                                    className="icon-action"
                                    disabled={
                                        fechaSeleccionada
                                        >= fechaLimiteISO
                                    }
                                    onClick={() =>
                                        moverDia(
                                            1
                                        )
                                    }
                                >

                                    <ChevronRight
                                        size={18}
                                    />

                                </button>

                            </div>

                            <div
                                className="filter-pills"
                                style={{
                                    marginBottom:
                                        "16px",
                                }}
                            >

                                <button
                                    type="button"
                                    className={
                                        filtroHorario
                                        === "TODOS"
                                            ? "active"
                                            : ""
                                    }
                                    onClick={() =>
                                        setFiltroHorario(
                                            "TODOS"
                                        )
                                    }
                                >
                                    Todos
                                </button>

                                <button
                                    type="button"
                                    className={
                                        filtroHorario
                                        === "MANANA"
                                            ? "active"
                                            : ""
                                    }
                                    onClick={() =>
                                        setFiltroHorario(
                                            "MANANA"
                                        )
                                    }
                                >
                                    Mañana
                                </button>

                                <button
                                    type="button"
                                    className={
                                        filtroHorario
                                        === "TARDE"
                                            ? "active"
                                            : ""
                                    }
                                    onClick={() =>
                                        setFiltroHorario(
                                            "TARDE"
                                        )
                                    }
                                >
                                    Tarde
                                </button>

                            </div>

                            {clasesCalendario.length === 0 ? (

                                <div className="empty-state compact">

                                    <CalendarDays
                                        size={30}
                                    />

                                    <h3>
                                        No hay clases disponibles
                                    </h3>

                                    <p>
                                        No existen sesiones con
                                        lugares disponibles para
                                        esta fecha.
                                    </p>

                                </div>

                            ) : (

                                <div className="session-grid">

                                    {clasesCalendario.map(
                                        renderClase
                                    )}

                                </div>
                            )}

                        </>
                    )}

                </section>
            )}

            {/* =================================================
                VALIDACIÓN DE FECHA DEL PLAN
            ================================================== */}

            {cliente
                && sesionSeleccionada
                && !planCompatibleSesion
                && (

                <div className="alert alert-error">

                    El cliente no tiene un plan de{" "}

                    {
                        tipo === "INDOOR"
                            ? "Indoor Cycling"
                            : "Barre"
                    }

                    {" "}con clases disponibles que cubra
                    la fecha{" "}

                    {
                        sesionSeleccionada.fecha
                    }.

                </div>
            )}

            {/* =================================================
                CONFIRMAR
            ================================================== */}

            {cliente
                && sesionSeleccionada
                && (

                <div className="reservation-confirm-bar">

                    <div>

                        <span>
                            RESERVACIÓN
                        </span>

                        <strong>

                            {
                                cliente.nombre
                            }{" "}
                            {
                                cliente.apellidos
                            }

                        </strong>

                        <small>

                            {
                                nombreFecha(
                                    sesionSeleccionada
                                        .fecha
                                )
                            }

                            {" · "}

                            {
                                sesionSeleccionada
                                    .horaInicio
                                    .substring(
                                        0,
                                        5
                                    )
                            }

                            {" · "}

                            {
                                sesionSeleccionada
                                    .nombreGrupo
                            }

                        </small>

                    </div>

                    <button
                        type="button"
                        className="btn-primary"
                        disabled={
                            !planCompatibleSesion
                        }
                        onClick={
                            confirmar
                        }
                    >

                        <Check
                            size={18}
                        />

                        Confirmar lugar

                    </button>

                </div>
            )}

        </div>
    );
}

export default ReservarClase;