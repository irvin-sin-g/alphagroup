import {
    CalendarRange,
    ChevronLeft,
    ChevronRight,
    Check,
    List,
    Plus,
    Ticket,
    Trash2,
    Users,
    XCircle,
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
    cancelarSesion,
    crearGrupo,
    eliminarGrupo,
    inscribirClienteGrupo,
    obtenerElegibilidadGrupo,
    obtenerGrupos,
    obtenerInstructores,
    obtenerPlanesReserva,
    obtenerReservasSesion,
    obtenerSesiones,
    comprarPlanReserva,
} from "../../service/reservacionService";

const DIAS = [
    ["MONDAY", "Lunes"],
    ["TUESDAY", "Martes"],
    ["WEDNESDAY", "Miércoles"],
    ["THURSDAY", "Jueves"],
    ["FRIDAY", "Viernes"],
    ["SATURDAY", "Sábado"],
];

function ProgramacionClases() {
    const { tieneRol } = useAuth();

    /* =====================================================
       UTILIDADES FECHA
    ===================================================== */

    const iso = fecha => {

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

    const inicioSemana = fecha => {

        const nueva =
            new Date(
                fecha
            );

        const dia =
            nueva.getDay();

        nueva.setDate(
            nueva.getDate()
            + (
                dia === 0
                    ? -6
                    : 1 - dia
            )
        );

        nueva.setHours(
            12,
            0,
            0,
            0
        );

        return nueva;
    };

    const dinero = valor =>
        Number(
            valor || 0
        ).toLocaleString(
            "es-MX",
            {
                style: "currency",
                currency: "MXN",
            }
        );

    /* =====================================================
       ESTADO
    ===================================================== */

    const [
        semana,
        setSemana,
    ] = useState(
        inicioSemana(
            new Date()
        )
    );

    const [
        vista,
        setVista,
    ] = useState(
        "CALENDARIO"
    );

    const [
        tipo,
        setTipo,
    ] = useState("");

    const [
        grupos,
        setGrupos,
    ] = useState([]);

    const [
        sesiones,
        setSesiones,
    ] = useState([]);

    const [
        instructores,
        setInstructores,
    ] = useState([]);

    const [
        mostrarForm,
        setMostrarForm,
    ] = useState(false);

    const [
        sesionSeleccionada,
        setSesionSeleccionada,
    ] = useState(null);

    const [
        reservasSesion,
        setReservasSesion,
    ] = useState([]);

    const [
        clienteGrupo,
        setClienteGrupo,
    ] = useState(null);

    const [
        elegibilidad,
        setElegibilidad,
    ] = useState(null);

    const [
        consultandoElegibilidad,
        setConsultandoElegibilidad,
    ] = useState(false);

    const [
        planesDisponibles,
        setPlanesDisponibles,
    ] = useState([]);

    const [
        mostrarPlanes,
        setMostrarPlanes,
    ] = useState(false);

    const [
        planId,
        setPlanId,
    ] = useState(null);

    const [
        form,
        setForm,
    ] = useState({

        tipoServicio:
            "INDOOR",

        nombre:
            "",

        instructorId:
            "",

        diasSemana:
            [],

        horaInicio:
            "07:00",

        horaFin:
            "08:00",

        cupoMaximo:
            "12",

        fechaInicio:
            "",

        fechaFin:
            "",
    });

    const [
        error,
        setError,
    ] = useState("");

    const [
        mensaje,
        setMensaje,
    ] = useState("");

    /* =====================================================
       SEMANA
    ===================================================== */

    const finSemana =
        useMemo(() => {

            const fecha =
                new Date(
                    semana
                );

            fecha.setDate(
                fecha.getDate()
                + 6
            );

            return fecha;

        }, [
            semana,
        ]);

    /* =====================================================
       CARGAR
    ===================================================== */

    const cargar =
        async () => {

            try {

                const [
                    gruposData,
                    sesionesData,
                    instructoresData,
                ] =
                    await Promise.all([

                        obtenerGrupos(
                            tipo || null
                        ),

                        obtenerSesiones(
                            iso(
                                semana
                            ),
                            iso(
                                finSemana
                            ),
                            tipo || null
                        ),

                        obtenerInstructores(),
                    ]);

                setGrupos(
                    gruposData
                );

                setSesiones(
                    sesionesData
                );

                setInstructores(
                    instructoresData
                );

                setError("");

            } catch (err) {

                setError(
                    err.response?.data?.mensaje
                    || "No se pudo cargar la programación."
                );
            }
        };

    useEffect(() => {

        cargar();

    }, [
        semana,
        tipo,
    ]);

    /* =====================================================
       CAMBIO CLIENTE
    ===================================================== */

    useEffect(() => {

        const consultar =
            async () => {

                setElegibilidad(null);

                setMostrarPlanes(false);

                setPlanId(null);

                if (
                    !clienteGrupo
                    || !sesionSeleccionada
                ) {

                    return;
                }

                try {

                    setConsultandoElegibilidad(
                        true
                    );

                    const resultado =
                        await obtenerElegibilidadGrupo(
                            sesionSeleccionada
                                .grupoId,
                            clienteGrupo.id
                        );

                    setElegibilidad(
                        resultado
                    );

                    if (!resultado.elegible) {

                        const planes =
                            await obtenerPlanesReserva(
                                sesionSeleccionada
                                    .tipoServicio
                            );

                        setPlanesDisponibles(
                            planes
                        );
                    }

                } catch (err) {

                    setError(
                        err.response?.data?.mensaje
                        || "No se pudo consultar el plan del cliente."
                    );

                } finally {

                    setConsultandoElegibilidad(
                        false
                    );
                }
            };

        consultar();

    }, [
        clienteGrupo,
        sesionSeleccionada,
    ]);

    /* =====================================================
       SEMANAS
    ===================================================== */

    const moverSemana =
        cantidad => {

            const nueva =
                new Date(
                    semana
                );

            nueva.setDate(
                nueva.getDate()
                + cantidad * 7
            );

            setSemana(
                nueva
            );

            setSesionSeleccionada(
                null
            );

            setClienteGrupo(
                null
            );
        };

    /* =====================================================
       DÍAS
    ===================================================== */

    const toggleDia =
        dia => {

            setForm(
                actual => ({

                    ...actual,

                    diasSemana:
                        actual
                            .diasSemana
                            .includes(
                                dia
                            )
                            ? actual
                                .diasSemana
                                .filter(
                                    item =>
                                        item !== dia
                                )
                            : [
                                ...actual
                                    .diasSemana,
                                dia,
                            ],
                })
            );
        };

    /* =====================================================
       CREAR GRUPO
    ===================================================== */

    const guardarGrupo =
        async event => {

            event.preventDefault();

            if (
                form.diasSemana.length
                === 0
            ) {

                setError(
                    "Selecciona al menos un día."
                );

                return;
            }

            try {

                await crearGrupo({

                    ...form,

                    instructorId:
                        Number(
                            form.instructorId
                        ),

                    cupoMaximo:
                        Number(
                            form.cupoMaximo
                        ),
                });

                setMensaje(
                    "Grupo creado y sesiones generadas correctamente."
                );

                setError("");

                setMostrarForm(
                    false
                );

                setForm({

                    tipoServicio:
                        "INDOOR",

                    nombre:
                        "",

                    instructorId:
                        "",

                    diasSemana:
                        [],

                    horaInicio:
                        "07:00",

                    horaFin:
                        "08:00",

                    cupoMaximo:
                        "12",

                    fechaInicio:
                        "",

                    fechaFin:
                        "",
                });

                await cargar();

            } catch (err) {

                setError(
                    err.response?.data?.mensaje
                    || "No se pudo crear el grupo."
                );
            }
        };

    /* =====================================================
       ABRIR SESIÓN
    ===================================================== */

    const abrirSesion =
        async sesion => {

            setSesionSeleccionada(
                sesion
            );

            setClienteGrupo(
                null
            );

            setElegibilidad(
                null
            );

            setMostrarPlanes(
                false
            );

            try {

                const datos =
                    await obtenerReservasSesion(
                        sesion.id
                    );

                setReservasSesion(
                    datos
                );

            } catch (err) {

                setReservasSesion([]);

                setError(
                    err.response?.data?.mensaje
                    || "No se pudieron cargar los inscritos."
                );
            }
        };

    /* =====================================================
       ASIGNAR PLAN DESDE GRUPO
    ===================================================== */

    const asignarPlan =
        async () => {

            if (
                !clienteGrupo
                || !planId
            ) {

                return;
            }

            try {

                const planAsignado = await comprarPlanReserva(
                    clienteGrupo.id,
                    planId
                );

                const nuevaElegibilidad =
                    await obtenerElegibilidadGrupo(
                        sesionSeleccionada
                            .grupoId,
                        clienteGrupo.id
                    );

                setElegibilidad(
                    nuevaElegibilidad
                );

                setMostrarPlanes(
                    false
                );

                setPlanId(null);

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
       INSCRIBIR
    ===================================================== */

    const inscribir =
        async () => {

            if (
                !clienteGrupo
                || !sesionSeleccionada
                || !elegibilidad?.elegible
            ) {

                return;
            }

            try {

                const resultado =
                    await inscribirClienteGrupo(
                        sesionSeleccionada
                            .grupoId,
                        clienteGrupo.id
                    );

                setMensaje(
                    `Cliente inscrito al grupo. Se reservaron ${resultado.sesionesReservadas} sesiones compatibles con su plan.`
                );

                setError("");

                setClienteGrupo(
                    null
                );

                setElegibilidad(
                    null
                );

                await abrirSesion(
                    sesionSeleccionada
                );

                await cargar();

            } catch (err) {

                setError(
                    err.response?.data?.mensaje
                    || "No se pudo inscribir al cliente."
                );
            }
        };

    /* =====================================================
       CANCELAR SESIÓN
    ===================================================== */

    const cancelar =
        async sesion => {

            if (
                !window.confirm(
                    "¿Cancelar esta sesión? No contará como clase utilizada para los clientes."
                )
            ) {

                return;
            }

            try {

                await cancelarSesion(
                    sesion.id
                );

                setMensaje(
                    "Sesión cancelada correctamente."
                );

                setSesionSeleccionada(
                    null
                );

                await cargar();

            } catch (err) {

                setError(
                    err.response?.data?.mensaje
                    || "No se pudo cancelar la sesión."
                );
            }
        };

    /* =====================================================
       ELIMINAR GRUPO
    ===================================================== */

    const borrarGrupo =
        async grupo => {

            if (
                !window.confirm(
                    "¿Dar de baja este grupo?"
                )
            ) {

                return;
            }

            try {

                await eliminarGrupo(
                    grupo.id
                );

                setMensaje(
                    "Grupo dado de baja."
                );

                await cargar();

            } catch (err) {

                setError(
                    err.response?.data?.mensaje
                    || "No se pudo dar de baja el grupo."
                );
            }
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

            {tieneRol("ADMIN") && <PreciosPlanesClase />}

            <div className="page-header">

                <div>

                    <span className="page-eyebrow">
                        PROGRAMACIÓN
                    </span>

                    <h1>
                        Clases y grupos
                    </h1>

                    <p>
                        Programa grupos recurrentes,
                        consulta sesiones y administra
                        sus clientes.
                    </p>

                </div>

                <button
                    type="button"
                    className="btn-primary"
                    onClick={() =>
                        setMostrarForm(
                            true
                        )
                    }
                >

                    <Plus
                        size={17}
                    />

                    Nuevo grupo

                </button>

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

            {/* =============================================
                FILTROS
            ============================================== */}

            <div className="program-toolbar">

                <div className="filter-pills">

                    <button
                        type="button"
                        className={
                            tipo === ""
                                ? "active"
                                : ""
                        }
                        onClick={() =>
                            setTipo("")
                        }
                    >
                        Todos
                    </button>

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
                        Indoor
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

                <div className="view-switch">

                    <button
                        type="button"
                        className={
                            vista
                            === "CALENDARIO"
                                ? "active"
                                : ""
                        }
                        onClick={() =>
                            setVista(
                                "CALENDARIO"
                            )
                        }
                    >

                        <CalendarRange
                            size={16}
                        />

                        Calendario

                    </button>

                    <button
                        type="button"
                        className={
                            vista === "LISTA"
                                ? "active"
                                : ""
                        }
                        onClick={() =>
                            setVista(
                                "LISTA"
                            )
                        }
                    >

                        <List size={16} />

                        Lista

                    </button>

                </div>

            </div>

            {/* =============================================
                NAVEGACIÓN SEMANA
            ============================================== */}

            <div className="week-navigation">

                <button
                    type="button"
                    className="icon-action"
                    onClick={() =>
                        moverSemana(-1)
                    }
                >
                    <ChevronLeft />
                </button>

                <strong>

                    {
                        semana.toLocaleDateString(
                            "es-MX"
                        )
                    }

                    {" - "}

                    {
                        finSemana
                            .toLocaleDateString(
                                "es-MX"
                            )
                    }

                </strong>

                <button
                    type="button"
                    className="icon-action"
                    onClick={() =>
                        moverSemana(1)
                    }
                >
                    <ChevronRight />
                </button>

            </div>

            {/* =============================================
                NUEVO GRUPO
            ============================================== */}

            {mostrarForm && (

                <form
                    className="card"
                    onSubmit={
                        guardarGrupo
                    }
                >

                    <div className="section-heading">

                        <div>

                            <h2>
                                Nuevo grupo
                            </h2>

                            <p>
                                Las sesiones se generarán
                                automáticamente.
                            </p>

                        </div>

                    </div>

                    <div className="form-grid">

                        <div className="form-group">

                            <label>
                                Servicio *
                            </label>

                            <select
                                value={
                                    form.tipoServicio
                                }
                                onChange={
                                    event =>
                                        setForm({
                                            ...form,
                                            tipoServicio:
                                                event.target.value,
                                            instructorId:
                                                "",
                                        })
                                }
                            >

                                <option value="INDOOR">
                                    Indoor Cycling
                                </option>

                                <option value="BARRE">
                                    Barre
                                </option>

                            </select>

                        </div>

                        <div className="form-group">

                            <label>
                                Nombre del grupo *
                            </label>

                            <input
                                placeholder="Ej. Indoor Matutino A"
                                value={
                                    form.nombre
                                }
                                onChange={
                                    event =>
                                        setForm({
                                            ...form,
                                            nombre:
                                                event.target.value,
                                        })
                                }
                                required
                            />

                        </div>

                        <div className="form-group">

                            <label>
                                Instructor *
                            </label>

                            <select
                                value={
                                    form.instructorId
                                }
                                onChange={
                                    event =>
                                        setForm({
                                            ...form,
                                            instructorId:
                                                event.target.value,
                                        })
                                }
                                required
                            >

                                <option value="">
                                    Selecciona
                                </option>

                                {instructores
                                    .filter(
                                        instructor =>
                                            instructor
                                                .especialidades
                                                .includes(
                                                    form
                                                        .tipoServicio
                                                )
                                    )
                                    .map(
                                        instructor => (

                                            <option
                                                key={
                                                    instructor.id
                                                }
                                                value={
                                                    instructor.id
                                                }
                                            >

                                                {
                                                    instructor.nombre
                                                }{" "}
                                                {
                                                    instructor.apellidos
                                                }

                                            </option>

                                        )
                                    )}

                            </select>

                        </div>

                        <div className="form-group">

                            <label>
                                Cupo máximo *
                            </label>

                            <input
                                type="number"
                                min="1"
                                value={
                                    form.cupoMaximo
                                }
                                onChange={
                                    event =>
                                        setForm({
                                            ...form,
                                            cupoMaximo:
                                                event.target.value,
                                        })
                                }
                                required
                            />

                        </div>

                        <div className="form-group">

                            <label>
                                Hora inicio *
                            </label>

                            <input
                                type="time"
                                value={
                                    form.horaInicio
                                }
                                onChange={
                                    event =>
                                        setForm({
                                            ...form,
                                            horaInicio:
                                                event.target.value,
                                        })
                                }
                                required
                            />

                        </div>

                        <div className="form-group">

                            <label>
                                Hora fin *
                            </label>

                            <input
                                type="time"
                                value={
                                    form.horaFin
                                }
                                onChange={
                                    event =>
                                        setForm({
                                            ...form,
                                            horaFin:
                                                event.target.value,
                                        })
                                }
                                required
                            />

                        </div>

                        <div className="form-group">

                            <label>
                                Inicio del periodo *
                            </label>

                            <input
                                type="date"
                                value={
                                    form.fechaInicio
                                }
                                onChange={
                                    event =>
                                        setForm({
                                            ...form,
                                            fechaInicio:
                                                event.target.value,
                                        })
                                }
                                required
                            />

                        </div>

                        <div className="form-group">

                            <label>
                                Fin del periodo *
                            </label>

                            <input
                                type="date"
                                value={
                                    form.fechaFin
                                }
                                onChange={
                                    event =>
                                        setForm({
                                            ...form,
                                            fechaFin:
                                                event.target.value,
                                        })
                                }
                                required
                            />

                        </div>

                        <div className="form-group form-full">

                            <label>
                                Días *
                            </label>

                            <div className="weekday-selector">

                                {DIAS.map(
                                    dia => (

                                        <button
                                            key={
                                                dia[0]
                                            }
                                            type="button"
                                            className={
                                                form
                                                    .diasSemana
                                                    .includes(
                                                        dia[0]
                                                    )
                                                    ? "active"
                                                    : ""
                                            }
                                            onClick={() =>
                                                toggleDia(
                                                    dia[0]
                                                )
                                            }
                                        >

                                            {
                                                dia[1]
                                            }

                                        </button>

                                    )
                                )}

                            </div>

                        </div>

                    </div>

                    <div className="form-actions">

                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() =>
                                setMostrarForm(
                                    false
                                )
                            }
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            className="btn-primary"
                        >
                            Crear grupo
                        </button>

                    </div>

                </form>
            )}

            {/* =============================================
                CALENDARIO
            ============================================== */}

            {vista === "CALENDARIO" ? (

                <div className="weekly-calendar">

                    {DIAS.map(
                        (dia, index) => {

                            const fechaDia =
                                new Date(
                                    semana
                                );

                            fechaDia.setDate(
                                semana.getDate()
                                + index
                            );

                            const fechaTexto =
                                iso(
                                    fechaDia
                                );

                            const clases =
                                sesiones.filter(
                                    sesion =>
                                        sesion.fecha
                                        === fechaTexto
                                );

                            return (

                                <div
                                    key={
                                        dia[0]
                                    }
                                    className="calendar-day"
                                >

                                    <div className="calendar-day-header">

                                        <strong>
                                            {
                                                dia[1]
                                            }
                                        </strong>

                                        <span>
                                            {
                                                fechaDia
                                                    .getDate()
                                            }
                                        </span>

                                    </div>

                                    {clases.map(
                                        sesion => (

                                            <button
                                                type="button"
                                                key={
                                                    sesion.id
                                                }
                                                className={
                                                    `calendar-session ${
                                                        sesion
                                                            .tipoServicio
                                                        === "INDOOR"
                                                            ? "indoor"
                                                            : "barre"
                                                    }`
                                                }
                                                onClick={() =>
                                                    abrirSesion(
                                                        sesion
                                                    )
                                                }
                                            >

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

                                                <span>
                                                    {
                                                        sesion
                                                            .nombreGrupo
                                                    }
                                                </span>

                                                <small>

                                                    {
                                                        sesion
                                                            .lugaresOcupados
                                                    }
                                                    /
                                                    {
                                                        sesion
                                                            .cupoMaximo
                                                    }

                                                </small>

                                            </button>

                                        )
                                    )}

                                </div>
                            );
                        }
                    )}

                </div>

            ) : (

                /* =========================================
                   LISTA
                ========================================== */

                <div className="card table-card">

                    <div className="table-responsive">

                        <table className="tabla">

                            <thead>

                                <tr>

                                    <th>
                                        Servicio
                                    </th>

                                    <th>
                                        Grupo
                                    </th>

                                    <th>
                                        Instructor
                                    </th>

                                    <th>
                                        Días
                                    </th>

                                    <th>
                                        Horario
                                    </th>

                                    <th>
                                        Periodo
                                    </th>

                                    <th>
                                        Cupo
                                    </th>

                                    <th>
                                        Acción
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {grupos.map(
                                    grupo => (

                                        <tr
                                            key={
                                                grupo.id
                                            }
                                        >

                                            <td>
                                                {
                                                    grupo.tipoServicio
                                                }
                                            </td>

                                            <td>

                                                <strong>
                                                    {
                                                        grupo.nombre
                                                    }
                                                </strong>

                                            </td>

                                            <td>
                                                {
                                                    grupo.nombreInstructor
                                                }
                                            </td>

                                            <td>

                                                {
                                                    grupo
                                                        .diasSemana
                                                        .map(
                                                            dia =>
                                                                DIAS.find(
                                                                    item =>
                                                                        item[0]
                                                                        === dia
                                                                )?.[1]
                                                                || dia
                                                        )
                                                        .join(
                                                            ", "
                                                        )
                                                }

                                            </td>

                                            <td>

                                                {
                                                    grupo
                                                        .horaInicio
                                                        .substring(
                                                            0,
                                                            5
                                                        )
                                                }

                                                {" - "}

                                                {
                                                    grupo
                                                        .horaFin
                                                        .substring(
                                                            0,
                                                            5
                                                        )
                                                }

                                            </td>

                                            <td>

                                                {
                                                    grupo.fechaInicio
                                                }

                                                {" / "}

                                                {
                                                    grupo.fechaFin
                                                }

                                            </td>

                                            <td>
                                                {
                                                    grupo.cupoMaximo
                                                }
                                            </td>

                                            <td>

                                                <button
                                                    type="button"
                                                    className="icon-action danger"
                                                    onClick={() =>
                                                        borrarGrupo(
                                                            grupo
                                                        )
                                                    }
                                                >

                                                    <Trash2
                                                        size={16}
                                                    />

                                                </button>

                                            </td>

                                        </tr>

                                    )
                                )}

                            </tbody>

                        </table>

                    </div>

                </div>
            )}

            {/* =============================================
                DETALLE SESIÓN
            ============================================== */}

            {sesionSeleccionada && (

                <section className="card session-detail">

                    <div className="section-heading">

                        <div>

                            <span className="page-eyebrow">
                                SESIÓN
                            </span>

                            <h2>
                                {
                                    sesionSeleccionada
                                        .nombreGrupo
                                }
                            </h2>

                            <p>

                                {
                                    sesionSeleccionada
                                        .fecha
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
                                        .nombreInstructor
                                }

                            </p>

                        </div>

                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() =>
                                cancelar(
                                    sesionSeleccionada
                                )
                            }
                        >

                            <XCircle
                                size={16}
                            />

                            Cancelar sesión

                        </button>

                    </div>

                    <div className="session-detail-capacity">

                        <Users
                            size={20}
                        />

                        <strong>

                            {
                                sesionSeleccionada
                                    .lugaresOcupados
                            }

                            {" / "}

                            {
                                sesionSeleccionada
                                    .cupoMaximo
                            }

                        </strong>

                        <span>
                            lugares ocupados
                        </span>

                    </div>

                    <h3>
                        Inscritos
                    </h3>

                    <div className="session-enrolled-list">

                        {reservasSesion.length === 0 ? (

                            <div>
                                <span>
                                    Aún no hay clientes inscritos.
                                </span>
                            </div>

                        ) : (

                            reservasSesion.map(
                                reserva => (

                                    <div
                                        key={
                                            reserva.id
                                        }
                                    >

                                        <strong>
                                            {
                                                reserva
                                                    .nombreCliente
                                            }
                                        </strong>

                                        <span>

                                            {
                                                reserva.origen
                                                === "GRUPO"
                                                    ? "Inscripción de grupo"
                                                    : "Reserva individual"
                                            }

                                        </span>

                                    </div>

                                )
                            )
                        )}

                    </div>

                    {/* =====================================
                        AGREGAR CLIENTE
                    ====================================== */}

                    <div
                        style={{
                            marginTop:
                                "24px",
                        }}
                    >

                        <ClienteSearch
                            value={
                                clienteGrupo
                            }
                            onChange={
                                setClienteGrupo
                            }
                            label="Inscribir cliente al grupo"
                        />

                        {consultandoElegibilidad && (

                            <div
                                className="alert"
                                style={{
                                    marginTop:
                                        "12px",
                                }}
                            >
                                Consultando plan...
                            </div>
                        )}

                        {clienteGrupo
                            && elegibilidad
                            && (

                            <div
                                className={
                                    `reservation-plan-status ${
                                        elegibilidad.elegible
                                            ? "valid"
                                            : "invalid"
                                    }`
                                }
                            >

                                {elegibilidad.elegible ? (

                                    <Check
                                        size={21}
                                    />

                                ) : (

                                    <Ticket
                                        size={21}
                                    />
                                )}

                                <div className="plan-status-main">

                                    <span>

                                        {
                                            elegibilidad.elegible
                                                ? "PLAN COMPATIBLE"
                                                : "SIN PLAN COMPATIBLE"
                                        }

                                    </span>

                                    {elegibilidad.elegible ? (

                                        <>

                                            <strong>
                                                {
                                                    elegibilidad
                                                        .nombrePlan
                                                }
                                            </strong>

                                            <small>

                                                {
                                                    elegibilidad
                                                        .fechaInicio
                                                }

                                                {" - "}

                                                {
                                                    elegibilidad
                                                        .fechaFin
                                                }

                                            </small>

                                            {elegibilidad
                                                .clasesDisponibles
                                                !== null
                                                && (

                                                <small>

                                                    {
                                                        elegibilidad
                                                            .clasesDisponibles
                                                    }{" "}
                                                    clases disponibles

                                                </small>
                                            )}

                                        </>

                                    ) : (

                                        <>

                                            <strong>
                                                El cliente necesita un plan de{" "}
                                                {
                                                    sesionSeleccionada
                                                        .tipoServicio
                                                    === "INDOOR"
                                                        ? "Indoor Cycling"
                                                        : "Barre"
                                                }
                                            </strong>

                                            <small>
                                                {
                                                    elegibilidad
                                                        .mensaje
                                                }
                                            </small>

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
                                    {elegibilidad.elegible ? "Asignar plan adicional" : "Asignar plan"}
                                </button>

                            </div>
                        )}

                        {/* ================================
                            PLAN INLINE
                        ================================= */}

                        {mostrarPlanes
                            && clienteGrupo
                            && (

                            <div
                                style={{
                                    marginTop:
                                        "16px",
                                }}
                            >

                                <h3>
                                    Selecciona un plan
                                </h3>

                                <div className="reservation-plan-grid">

                                    {planesDisponibles.map(
                                        plan => (

                                            <button
                                                type="button"
                                                key={
                                                    plan.id
                                                }
                                                className={
                                                    `reservation-plan-card ${
                                                        String(planId)
                                                        === String(plan.id)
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
                                                            ? "Ilimitadas"
                                                            : `${plan.cantidadClases} clases`
                                                    }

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

                            </div>
                        )}

                        {clienteGrupo
                            && elegibilidad
                                ?.elegible
                            && (

                            <div className="form-actions">

                                <button
                                    type="button"
                                    className="btn-primary"
                                    onClick={
                                        inscribir
                                    }
                                >

                                    <Plus
                                        size={17}
                                    />

                                    Inscribir al grupo

                                </button>

                            </div>
                        )}

                    </div>

                </section>
            )}

        </div>
    );
}

export default ProgramacionClases;
import { useAuth } from "../../context/AuthContext";
import PreciosPlanesClase from "./PreciosPlanesClase";
