import {
    CalendarDays,
    Check,
    ChevronLeft,
    ChevronRight,
    Clock,
    Minus,
    Plus,
    Save,
    Settings2,
    ShoppingBag,
    Trash2,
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
    actualizarConfiguracionPadel,
    cancelarReservaPadel,
    eliminarReservaPadel,
    obtenerCanchasPadel,
    obtenerConfiguracionPadel,
    obtenerReservasPadel,
    reservarPadel,
} from "../../service/reservacionService";

function Padel() {

    /* =====================================================
       FECHAS
    ===================================================== */

    const fechaLocal = (fecha) => {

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
        fechaLocal(
            hoy
        );

    const fechaHasta =
        new Date();

    fechaHasta.setDate(
        fechaHasta.getDate() + 60
    );

    /* =====================================================
       DATOS
    ===================================================== */

    const [
        canchas,
        setCanchas,
    ] = useState([]);

    const [
        reservas,
        setReservas,
    ] = useState([]);

    const [
        configuracion,
        setConfiguracion,
    ] = useState(null);

    const [
        configuracionForm,
        setConfiguracionForm,
    ] = useState(null);

    /* =====================================================
       RESERVACIÓN
    ===================================================== */

    const [
        cliente,
        setCliente,
    ] = useState(null);

    const [
        canchaId,
        setCanchaId,
    ] = useState("");

    const [
        fecha,
        setFecha,
    ] = useState(
        hoyISO
    );

    const [
        horaInicio,
        setHoraInicio,
    ] = useState(null);

    const [
        horaFin,
        setHoraFin,
    ] = useState(null);

    const [
        cantidadPalas,
        setCantidadPalas,
    ] = useState(0);

    const [
        paquetesPelotas,
        setPaquetesPelotas,
    ] = useState(0);

    /* =====================================================
       INTERFAZ
    ===================================================== */

    const [
        mostrarConfiguracion,
        setMostrarConfiguracion,
    ] = useState(false);

    const [
        cargando,
        setCargando,
    ] = useState(true);

    const [
        guardando,
        setGuardando,
    ] = useState(false);

    const [
        error,
        setError,
    ] = useState("");

    const [
        mensaje,
        setMensaje,
    ] = useState("");

    /* =====================================================
       UTILIDADES
    ===================================================== */

    const dinero = (valor) =>
        Number(
            valor || 0
        ).toLocaleString(
            "es-MX",
            {
                style: "currency",
                currency: "MXN",
            }
        );

    const horaTexto = (hora) =>
        `${String(
            hora
        ).padStart(
            2,
            "0"
        )}:00`;

    const fechaBonita = (valor) => {

        if (!valor) {
            return "";
        }

        return new Date(
            `${valor}T12:00:00`
        ).toLocaleDateString(
            "es-MX",
            {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
            }
        );
    };

    /* =====================================================
       CARGA
    ===================================================== */

    const cargar =
        async () => {

            try {

                setCargando(true);

                const [
                    canchasData,
                    reservasData,
                    configuracionData,
                ] = await Promise.all([

                    obtenerCanchasPadel(),

                    obtenerReservasPadel(
                        hoyISO,
                        fechaLocal(
                            fechaHasta
                        )
                    ),

                    obtenerConfiguracionPadel(),

                ]);

                setCanchas(
                    canchasData
                );

                setReservas(
                    reservasData
                );

                setConfiguracion(
                    configuracionData
                );

                setConfiguracionForm({

                    tarifaDia:
                        configuracionData.tarifaDia,

                    tarifaNoche:
                        configuracionData.tarifaNoche,

                    precioPala:
                        configuracionData.precioPala,

                    precioPaquetePelotas:
                        configuracionData
                            .precioPaquetePelotas,

                    horaApertura:
                        configuracionData
                            .horaApertura
                            .substring(
                                0,
                                5
                            ),

                    horaCambioTarifa:
                        configuracionData
                            .horaCambioTarifa
                            .substring(
                                0,
                                5
                            ),

                    horaCierre:
                        configuracionData
                            .horaCierre
                            .substring(
                                0,
                                5
                            ),
                });

                setError("");

            } catch (err) {

                console.error(
                    "Error cargando Pádel:",
                    err
                );

                setError(
                    err.response?.data?.mensaje
                    || "No se pudo cargar el módulo de Pádel."
                );

            } finally {

                setCargando(false);
            }
        };

    useEffect(() => {

        cargar();

    }, []);

    /* =====================================================
       CONFIGURACIÓN HORARIA
    ===================================================== */

    const horaApertura =
        useMemo(() => {

            if (!configuracion) {
                return 7;
            }

            return Number(
                configuracion
                    .horaApertura
                    .substring(
                        0,
                        2
                    )
            );

        }, [
            configuracion,
        ]);

    const horaCierre =
        useMemo(() => {

            if (!configuracion) {
                return 23;
            }

            return Number(
                configuracion
                    .horaCierre
                    .substring(
                        0,
                        2
                    )
            );

        }, [
            configuracion,
        ]);

    const horaCambioTarifa =
        useMemo(() => {

            if (!configuracion) {
                return 17;
            }

            return Number(
                configuracion
                    .horaCambioTarifa
                    .substring(
                        0,
                        2
                    )
            );

        }, [
            configuracion,
        ]);

    const horas =
        useMemo(() => {

            const resultado =
                [];

            for (
                let hora =
                    horaApertura;
                hora < horaCierre;
                hora++
            ) {

                resultado.push(
                    hora
                );
            }

            return resultado;

        }, [
            horaApertura,
            horaCierre,
        ]);

    /* =====================================================
       RESERVAS DEL DÍA Y CANCHA
    ===================================================== */

    const reservasCanchaDia =
        useMemo(() => {

            if (
                !canchaId
                || !fecha
            ) {

                return [];
            }

            return reservas.filter(
                (reserva) =>
                    String(
                        reserva.canchaId
                    )
                    === String(
                        canchaId
                    )
                    &&
                    reserva.fecha
                    === fecha
                    &&
                    reserva.estado
                    === "RESERVADA"
            );

        }, [
            reservas,
            canchaId,
            fecha,
        ]);

    const horaOcupada = (hora) => {

        return reservasCanchaDia.some(
            (reserva) => {

                const inicio =
                    Number(
                        reserva
                            .horaInicio
                            .substring(
                                0,
                                2
                            )
                    );

                const fin =
                    Number(
                        reserva
                            .horaFin
                            .substring(
                                0,
                                2
                            )
                    );

                return (
                    hora >= inicio
                    &&
                    hora < fin
                );
            }
        );
    };

    const horaYaPaso = (hora) => {

        if (fecha !== hoyISO) {
            return false;
        }

        const ahora =
            new Date();

        return hora <=
            ahora.getHours();
    };

    const horaBloqueada = (hora) => {

        return (
            horaOcupada(
                hora
            )
            ||
            horaYaPaso(
                hora
            )
        );
    };

    /* =====================================================
       SELECCIÓN DE VARIAS HORAS
    ===================================================== */

    const horaSeleccionada = (hora) => {

        if (
            horaInicio === null
            || horaFin === null
        ) {

            return false;
        }

        return (
            hora >= horaInicio
            &&
            hora < horaFin
        );
    };

    const rangoDisponible = (
        inicio,
        fin
    ) => {

        for (
            let hora = inicio;
            hora < fin;
            hora++
        ) {

            if (
                horaBloqueada(
                    hora
                )
            ) {

                return false;
            }
        }

        return true;
    };

    const seleccionarHora = (hora) => {

        if (
            horaBloqueada(
                hora
            )
        ) {

            return;
        }

        setError("");
        setMensaje("");

        /*
         * No hay selección:
         * inicia con una hora.
         */
        if (horaInicio === null) {

            setHoraInicio(
                hora
            );

            setHoraFin(
                hora + 1
            );

            return;
        }

        /*
         * Si toca una hora anterior,
         * comienza un nuevo rango desde ahí.
         */
        if (hora < horaInicio) {

            setHoraInicio(
                hora
            );

            setHoraFin(
                hora + 1
            );

            return;
        }

        /*
         * Si toca la hora inicial y ya
         * había varias horas seleccionadas,
         * vuelve a dejar solo una hora.
         */
        if (
            hora === horaInicio
        ) {

            setHoraFin(
                horaInicio + 1
            );

            return;
        }

        /*
         * Extiende o reduce el rango desde
         * horaInicio hasta la hora tocada.
         */
        const nuevoFin =
            hora + 1;

        if (
            !rangoDisponible(
                horaInicio,
                nuevoFin
            )
        ) {

            setError(
                "No puedes seleccionar ese bloque porque existe una hora ocupada o no disponible dentro del rango."
            );

            return;
        }

        setHoraFin(
            nuevoFin
        );
    };

    const limpiarHorario =
        () => {

            setHoraInicio(
                null
            );

            setHoraFin(
                null
            );
        };

    const horasSeleccionadas =
        horaInicio !== null
        && horaFin !== null
            ? horaFin
                - horaInicio
            : 0;

    /* =====================================================
       PRECIOS
    ===================================================== */

    const precioCancha =
        useMemo(() => {

            if (
                horaInicio === null
                || horaFin === null
                || !configuracion
            ) {

                return 0;
            }

            let total =
                0;

            for (
                let hora =
                    horaInicio;
                hora < horaFin;
                hora++
            ) {

                total +=
                    hora
                    < horaCambioTarifa
                        ? Number(
                            configuracion
                                .tarifaDia
                        )
                        : Number(
                            configuracion
                                .tarifaNoche
                        );
            }

            return total;

        }, [
            horaInicio,
            horaFin,
            configuracion,
            horaCambioTarifa,
        ]);

    const precioExtras =
        useMemo(() => {

            if (!configuracion) {
                return 0;
            }

            return (
                cantidadPalas
                * Number(
                    configuracion
                        .precioPala
                )
                +
                paquetesPelotas
                * Number(
                    configuracion
                        .precioPaquetePelotas
                )
            );

        }, [
            cantidadPalas,
            paquetesPelotas,
            configuracion,
        ]);

    const total =
        precioCancha
        + precioExtras;

    const canchaSeleccionada =
        useMemo(() => {

            return canchas.find(
                (cancha) =>
                    String(
                        cancha.id
                    )
                    === String(
                        canchaId
                    )
            );

        }, [
            canchas,
            canchaId,
        ]);

    /* =====================================================
       CONFIRMAR RESERVA
    ===================================================== */

    const confirmar =
        async () => {

            if (!cliente) {

                setError(
                    "Selecciona un cliente."
                );

                return;
            }

            if (!canchaId) {

                setError(
                    "Selecciona una cancha."
                );

                return;
            }

            if (
                horaInicio === null
                || horaFin === null
            ) {

                setError(
                    "Selecciona al menos una hora."
                );

                return;
            }

            if (
                !rangoDisponible(
                    horaInicio,
                    horaFin
                )
            ) {

                setError(
                    "El horario seleccionado ya no se encuentra disponible."
                );

                return;
            }

            try {

                setGuardando(true);

                await reservarPadel({

                    clienteId:
                        Number(
                            cliente.id
                        ),

                    canchaId:
                        Number(
                            canchaId
                        ),

                    fecha,

                    horaInicio:
                        horaTexto(
                            horaInicio
                        ),

                    horaFin:
                        horaTexto(
                            horaFin
                        ),

                    cantidadPalas:
                        cantidadPalas,

                    paquetesPelotas:
                        paquetesPelotas,
                });

                setMensaje(
                    `Reservación registrada correctamente por ${horasSeleccionadas} hora${
                        horasSeleccionadas === 1
                            ? ""
                            : "s"
                    }.`
                );

                setError("");

                limpiarHorario();

                setCantidadPalas(0);
                setPaquetesPelotas(0);

                await cargar();

            } catch (err) {

                console.error(
                    "Error reservando Pádel:",
                    err
                );

                setError(
                    err.response?.data?.mensaje
                    || "No se pudo registrar la reservación."
                );

            } finally {

                setGuardando(false);
            }
        };

    /* =====================================================
       CANCELAR
    ===================================================== */

    const cancelar = async (
        reserva
    ) => {

        const confirmarCancelacion =
            window.confirm(
                "¿Cancelar esta reservación de Pádel?"
            );

        if (!confirmarCancelacion) {
            return;
        }

        try {

            await cancelarReservaPadel(
                reserva.id
            );

            setMensaje(
                "Reservación cancelada correctamente."
            );

            setError("");

            await cargar();

        } catch (err) {

            setError(
                err.response?.data?.mensaje
                || "No se pudo cancelar la reservación."
            );
        }
    };

    /* =====================================================
       BORRADO LÓGICO
    ===================================================== */

    const eliminarHistorial = async (
        reserva
    ) => {

        const confirmarEliminacion =
            window.confirm(
                "La reservación se ocultará del historial, pero permanecerá guardada en la base de datos. ¿Continuar?"
            );

        if (!confirmarEliminacion) {
            return;
        }

        try {

            await eliminarReservaPadel(
                reserva.id
            );

            setMensaje(
                "Reservación eliminada del historial visible."
            );

            setError("");

            await cargar();

        } catch (err) {

            setError(
                err.response?.data?.mensaje
                || "No se pudo eliminar la reservación."
            );
        }
    };

    /* =====================================================
       CAMBIAR FECHA
    ===================================================== */

    const moverDia = (cantidad) => {

        const nuevaFecha =
            new Date(
                `${fecha}T12:00:00`
            );

        nuevaFecha.setDate(
            nuevaFecha.getDate()
            + cantidad
        );

        const resultado =
            fechaLocal(
                nuevaFecha
            );

        if (
            resultado < hoyISO
        ) {

            return;
        }

        setFecha(
            resultado
        );

        limpiarHorario();

        setError("");
    };

    /* =====================================================
       CONFIGURACIÓN
    ===================================================== */

    const guardarConfiguracion =
        async () => {

            if (!configuracionForm) {
                return;
            }

            try {

                setGuardando(true);

                const actualizada =
                    await actualizarConfiguracionPadel({

                        tarifaDia:
                            Number(
                                configuracionForm
                                    .tarifaDia
                            ),

                        tarifaNoche:
                            Number(
                                configuracionForm
                                    .tarifaNoche
                            ),

                        precioPala:
                            Number(
                                configuracionForm
                                    .precioPala
                            ),

                        precioPaquetePelotas:
                            Number(
                                configuracionForm
                                    .precioPaquetePelotas
                            ),

                        horaApertura:
                            configuracionForm
                                .horaApertura,

                        horaCambioTarifa:
                            configuracionForm
                                .horaCambioTarifa,

                        horaCierre:
                            configuracionForm
                                .horaCierre,
                    });

                setConfiguracion(
                    actualizada
                );

                setConfiguracionForm({

                    tarifaDia:
                        actualizada
                            .tarifaDia,

                    tarifaNoche:
                        actualizada
                            .tarifaNoche,

                    precioPala:
                        actualizada
                            .precioPala,

                    precioPaquetePelotas:
                        actualizada
                            .precioPaquetePelotas,

                    horaApertura:
                        actualizada
                            .horaApertura
                            .substring(
                                0,
                                5
                            ),

                    horaCambioTarifa:
                        actualizada
                            .horaCambioTarifa
                            .substring(
                                0,
                                5
                            ),

                    horaCierre:
                        actualizada
                            .horaCierre
                            .substring(
                                0,
                                5
                            ),
                });

                limpiarHorario();

                setMostrarConfiguracion(
                    false
                );

                setMensaje(
                    "Configuración de Pádel actualizada correctamente."
                );

                setError("");

            } catch (err) {

                setError(
                    err.response?.data?.mensaje
                    || "No se pudo actualizar la configuración."
                );

            } finally {

                setGuardando(false);
            }
        };

    /* =====================================================
       RENDER
    ===================================================== */

    if (cargando) {

        return (
            <div className="page-loading">
                Cargando Pádel...
            </div>
        );
    }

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
                        Pádel
                    </h1>

                    <p>
                        Reserva una cancha, selecciona
                        varias horas continuas y agrega
                        equipo si el cliente lo necesita.
                    </p>

                </div>

                <button
                    type="button"
                    className="btn-secondary"
                    onClick={() =>
                        setMostrarConfiguracion(
                            !mostrarConfiguracion
                        )
                    }
                >

                    <Settings2
                        size={17}
                    />

                    Configurar precios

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

            {/* =================================================
                CONFIGURACIÓN
            ================================================== */}

            {mostrarConfiguracion
                && configuracionForm
                && (

                <section className="card padel-config-card">

                    <div className="section-heading">

                        <div>

                            <span className="page-eyebrow">
                                CONFIGURACIÓN
                            </span>

                            <h2>
                                Tarifas y horario
                            </h2>

                            <p>
                                Los cambios solo afectarán
                                nuevas reservaciones.
                            </p>

                        </div>

                        <Settings2
                            size={22}
                        />

                    </div>

                    <div className="form-grid">

                        <div className="form-group">

                            <label>
                                Precio hora diurna
                                <span className="required">
                                    *
                                </span>
                            </label>

                            <div className="input-prefix">

                                <span>
                                    $
                                </span>

                                <input
                                    type="number"
                                    min="1"
                                    step="0.01"
                                    value={
                                        configuracionForm
                                            .tarifaDia
                                    }
                                    onChange={
                                        (event) =>
                                            setConfiguracionForm({
                                                ...configuracionForm,
                                                tarifaDia:
                                                    event.target.value,
                                            })
                                    }
                                />

                            </div>

                        </div>

                        <div className="form-group">

                            <label>
                                Precio hora nocturna
                                <span className="required">
                                    *
                                </span>
                            </label>

                            <div className="input-prefix">

                                <span>
                                    $
                                </span>

                                <input
                                    type="number"
                                    min="1"
                                    step="0.01"
                                    value={
                                        configuracionForm
                                            .tarifaNoche
                                    }
                                    onChange={
                                        (event) =>
                                            setConfiguracionForm({
                                                ...configuracionForm,
                                                tarifaNoche:
                                                    event.target.value,
                                            })
                                    }
                                />

                            </div>

                        </div>

                        <div className="form-group">

                            <label>
                                Renta por pala
                                <span className="required">
                                    *
                                </span>
                            </label>

                            <div className="input-prefix">

                                <span>
                                    $
                                </span>

                                <input
                                    type="number"
                                    min="1"
                                    step="0.01"
                                    value={
                                        configuracionForm
                                            .precioPala
                                    }
                                    onChange={
                                        (event) =>
                                            setConfiguracionForm({
                                                ...configuracionForm,
                                                precioPala:
                                                    event.target.value,
                                            })
                                    }
                                />

                            </div>

                        </div>

                        <div className="form-group">

                            <label>
                                Paquete de 4 pelotas
                                <span className="required">
                                    *
                                </span>
                            </label>

                            <div className="input-prefix">

                                <span>
                                    $
                                </span>

                                <input
                                    type="number"
                                    min="1"
                                    step="0.01"
                                    value={
                                        configuracionForm
                                            .precioPaquetePelotas
                                    }
                                    onChange={
                                        (event) =>
                                            setConfiguracionForm({
                                                ...configuracionForm,
                                                precioPaquetePelotas:
                                                    event.target.value,
                                            })
                                    }
                                />

                            </div>

                        </div>

                        <div className="form-group">

                            <label>
                                Apertura
                                <span className="required">
                                    *
                                </span>
                            </label>

                            <input
                                type="time"
                                value={
                                    configuracionForm
                                        .horaApertura
                                }
                                onChange={
                                    (event) =>
                                        setConfiguracionForm({
                                            ...configuracionForm,
                                            horaApertura:
                                                event.target.value,
                                        })
                                }
                            />

                        </div>

                        <div className="form-group">

                            <label>
                                Inicio tarifa nocturna
                                <span className="required">
                                    *
                                </span>
                            </label>

                            <input
                                type="time"
                                value={
                                    configuracionForm
                                        .horaCambioTarifa
                                }
                                onChange={
                                    (event) =>
                                        setConfiguracionForm({
                                            ...configuracionForm,
                                            horaCambioTarifa:
                                                event.target.value,
                                        })
                                }
                            />

                        </div>

                        <div className="form-group">

                            <label>
                                Cierre
                                <span className="required">
                                    *
                                </span>
                            </label>

                            <input
                                type="time"
                                value={
                                    configuracionForm
                                        .horaCierre
                                }
                                onChange={
                                    (event) =>
                                        setConfiguracionForm({
                                            ...configuracionForm,
                                            horaCierre:
                                                event.target.value,
                                        })
                                }
                            />

                        </div>

                    </div>

                    <div className="form-actions">

                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() =>
                                setMostrarConfiguracion(
                                    false
                                )
                            }
                        >
                            Cancelar
                        </button>

                        <button
                            type="button"
                            className="btn-primary"
                            disabled={
                                guardando
                            }
                            onClick={
                                guardarConfiguracion
                            }
                        >

                            <Save
                                size={17}
                            />

                            Guardar configuración

                        </button>

                    </div>

                </section>
            )}

            {/* =================================================
                TARIFAS
            ================================================== */}

            {configuracion && (

                <div className="padel-pricing-strip">

                    <span>

                        <small>
                            Horario diurno
                        </small>

                        <strong>
                            {
                                configuracion
                                    .horaApertura
                                    .substring(
                                        0,
                                        5
                                    )
                            }
                            {" – "}
                            {
                                configuracion
                                    .horaCambioTarifa
                                    .substring(
                                        0,
                                        5
                                    )
                            }
                        </strong>

                        <b>
                            {
                                dinero(
                                    configuracion
                                        .tarifaDia
                                )
                            }
                            /h
                        </b>

                    </span>

                    <span>

                        <small>
                            Horario nocturno
                        </small>

                        <strong>
                            {
                                configuracion
                                    .horaCambioTarifa
                                    .substring(
                                        0,
                                        5
                                    )
                            }
                            {" – "}
                            {
                                configuracion
                                    .horaCierre
                                    .substring(
                                        0,
                                        5
                                    )
                            }
                        </strong>

                        <b>
                            {
                                dinero(
                                    configuracion
                                        .tarifaNoche
                                )
                            }
                            /h
                        </b>

                    </span>

                    <span>

                        <small>
                            Renta de pala
                        </small>

                        <strong>
                            Por unidad
                        </strong>

                        <b>
                            {
                                dinero(
                                    configuracion
                                        .precioPala
                                )
                            }
                        </b>

                    </span>

                    <span>

                        <small>
                            Pelotas
                        </small>

                        <strong>
                            Paquete de 4
                        </strong>

                        <b>
                            {
                                dinero(
                                    configuracion
                                        .precioPaquetePelotas
                                )
                            }
                        </b>

                    </span>

                </div>
            )}

            {/* =================================================
                PASO 1
            ================================================== */}

            <section className="card quick-booking-card">

                <div className="quick-booking-header">

                    <div className="quick-booking-number">
                        1
                    </div>

                    <div>

                        <h2>
                            Cliente y cancha
                        </h2>

                        <p>
                            Busca al cliente y selecciona
                            la cancha que utilizará.
                        </p>

                    </div>

                </div>

                <div className="padel-client-court-grid">

                    <ClienteSearch
                        value={
                            cliente
                        }
                        onChange={
                            setCliente
                        }
                    />

                    <div className="form-group">

                        <label>
                            Cancha
                            <span className="required">
                                *
                            </span>
                        </label>

                        <select
                            value={
                                canchaId
                            }
                            onChange={
                                (event) => {

                                    setCanchaId(
                                        event.target.value
                                    );

                                    limpiarHorario();
                                }
                            }
                        >

                            <option value="">
                                Selecciona una cancha
                            </option>

                            {canchas.map(
                                (cancha) => (

                                    <option
                                        key={
                                            cancha.id
                                        }
                                        value={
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

                        {canchas.length === 0 && (

                            <span className="input-error">
                                No existen canchas activas.
                            </span>
                        )}

                    </div>

                </div>

            </section>

            {/* =================================================
                PASO 2
            ================================================== */}

            {canchaId && (

                <section className="card quick-booking-card">

                    <div className="quick-booking-header">

                        <div className="quick-booking-number">
                            2
                        </div>

                        <div>

                            <h2>
                                Fecha y horario
                            </h2>

                            <p>
                                Puedes seleccionar varias
                                horas consecutivas.
                            </p>

                        </div>

                    </div>

                    <div className="padel-date-selector">

                        <button
                            type="button"
                            className="icon-action"
                            disabled={
                                fecha === hoyISO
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
                                value={
                                    fecha
                                }
                                onChange={
                                    (event) => {

                                        setFecha(
                                            event.target.value
                                        );

                                        limpiarHorario();
                                    }
                                }
                            />

                            <strong>
                                {
                                    fechaBonita(
                                        fecha
                                    )
                                }
                            </strong>

                        </div>

                        <button
                            type="button"
                            className="icon-action"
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

                    <div className="padel-time-instructions">

                        <Clock
                            size={17}
                        />

                        <span>
                            Toca la primera hora y después
                            toca otra hora para extender
                            el bloque. Por ejemplo,
                            17:00 → 19:00 reserva de
                            17:00 a 20:00.
                        </span>

                    </div>

                    <div className="padel-time-legend">

                        <span>
                            <i className="available" />
                            Disponible
                        </span>

                        <span>
                            <i className="selected" />
                            Seleccionado
                        </span>

                        <span>
                            <i className="occupied" />
                            No disponible
                        </span>

                    </div>

                    <div className="padel-time-grid">

                        {horas.map(
                            (hora) => {

                                const ocupada =
                                    horaOcupada(
                                        hora
                                    );

                                const pasada =
                                    horaYaPaso(
                                        hora
                                    );

                                const bloqueada =
                                    ocupada
                                    || pasada;

                                const seleccionada =
                                    horaSeleccionada(
                                        hora
                                    );

                                const precioHora =
                                    hora
                                    < horaCambioTarifa
                                        ? configuracion
                                            ?.tarifaDia
                                        : configuracion
                                            ?.tarifaNoche;

                                return (

                                    <button
                                        key={
                                            hora
                                        }
                                        type="button"
                                        disabled={
                                            bloqueada
                                        }
                                        className={
                                            `padel-time-button ${
                                                bloqueada
                                                    ? "occupied"
                                                    : ""
                                            } ${
                                                seleccionada
                                                    ? "selected"
                                                    : ""
                                            }`
                                        }
                                        onClick={() =>
                                            seleccionarHora(
                                                hora
                                            )
                                        }
                                    >

                                        <Clock
                                            size={15}
                                        />

                                        <strong>
                                            {
                                                horaTexto(
                                                    hora
                                                )
                                            }
                                        </strong>

                                        <small>
                                            {
                                                bloqueada
                                                    ? ocupada
                                                        ? "Ocupado"
                                                        : "Pasado"
                                                    : `${dinero(precioHora)}/h`
                                            }
                                        </small>

                                    </button>
                                );
                            }
                        )}

                    </div>

                    {horaInicio !== null
                        && horaFin !== null
                        && (

                        <div className="padel-selected-time">

                            <Check
                                size={18}
                            />

                            <div>

                                <span>
                                    Horario seleccionado
                                </span>

                                <strong>
                                    {
                                        horaTexto(
                                            horaInicio
                                        )
                                    }
                                    {" – "}
                                    {
                                        horaTexto(
                                            horaFin
                                        )
                                    }
                                </strong>

                            </div>

                            <div className="padel-selected-duration">

                                <strong>
                                    {
                                        horasSeleccionadas
                                    }
                                </strong>

                                <span>
                                    {horasSeleccionadas === 1
                                        ? "hora"
                                        : "horas"}
                                </span>

                            </div>

                            <button
                                type="button"
                                className="btn-secondary"
                                onClick={
                                    limpiarHorario
                                }
                            >
                                Cambiar
                            </button>

                        </div>
                    )}

                </section>
            )}

            {/* =================================================
                PASO 3
            ================================================== */}

            {horaInicio !== null
                && horaFin !== null
                && (

                <section className="card quick-booking-card">

                    <div className="quick-booking-header">

                        <div className="quick-booking-number">
                            3
                        </div>

                        <div>

                            <h2>
                                Equipo adicional
                            </h2>

                            <p>
                                Este paso es opcional.
                            </p>

                        </div>

                    </div>

                    <div className="padel-extras">

                        <div className="padel-extra-item">

                            <div>

                                <ShoppingBag
                                    size={21}
                                />

                                <span>

                                    <strong>
                                        Palas
                                    </strong>

                                    {
                                        dinero(
                                            configuracion
                                                ?.precioPala
                                        )
                                    }{" "}
                                    por unidad

                                </span>

                            </div>

                            <div className="padel-stepper">

                                <button
                                    type="button"
                                    disabled={
                                        cantidadPalas <= 0
                                    }
                                    onClick={() =>
                                        setCantidadPalas(
                                            Math.max(
                                                0,
                                                cantidadPalas - 1
                                            )
                                        )
                                    }
                                >

                                    <Minus
                                        size={16}
                                    />

                                </button>

                                <strong>
                                    {
                                        cantidadPalas
                                    }
                                </strong>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setCantidadPalas(
                                            cantidadPalas + 1
                                        )
                                    }
                                >

                                    <Plus
                                        size={16}
                                    />

                                </button>

                            </div>

                        </div>

                        <div className="padel-extra-item">

                            <div>

                                <ShoppingBag
                                    size={21}
                                />

                                <span>

                                    <strong>
                                        Paquetes de 4 pelotas
                                    </strong>

                                    {
                                        dinero(
                                            configuracion
                                                ?.precioPaquetePelotas
                                        )
                                    }{" "}
                                    por paquete

                                </span>

                            </div>

                            <div className="padel-stepper">

                                <button
                                    type="button"
                                    disabled={
                                        paquetesPelotas <= 0
                                    }
                                    onClick={() =>
                                        setPaquetesPelotas(
                                            Math.max(
                                                0,
                                                paquetesPelotas - 1
                                            )
                                        )
                                    }
                                >

                                    <Minus
                                        size={16}
                                    />

                                </button>

                                <strong>
                                    {
                                        paquetesPelotas
                                    }
                                </strong>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setPaquetesPelotas(
                                            paquetesPelotas + 1
                                        )
                                    }
                                >

                                    <Plus
                                        size={16}
                                    />

                                </button>

                            </div>

                        </div>

                    </div>

                </section>
            )}

            {/* =================================================
                RESUMEN
            ================================================== */}

            {cliente
                && canchaId
                && horaInicio !== null
                && horaFin !== null
                && (

                <section className="padel-checkout">

                    <div className="padel-checkout-info">

                        <span>
                            RESUMEN
                        </span>

                        <strong>
                            {
                                cliente.nombre
                            }{" "}
                            {
                                cliente.apellidos
                            }
                            {" · "}
                            {
                                canchaSeleccionada
                                    ?.nombre
                            }
                        </strong>

                        <small>
                            {
                                fechaBonita(
                                    fecha
                                )
                            }
                            {" · "}
                            {
                                horaTexto(
                                    horaInicio
                                )
                            }
                            {" – "}
                            {
                                horaTexto(
                                    horaFin
                                )
                            }
                            {" · "}
                            {
                                horasSeleccionadas
                            }
                            {" "}
                            {horasSeleccionadas === 1
                                ? "hora"
                                : "horas"}
                        </small>

                    </div>

                    <div className="padel-checkout-price">

                        <span>

                            Cancha

                            <strong>
                                {
                                    dinero(
                                        precioCancha
                                    )
                                }
                            </strong>

                        </span>

                        <span>

                            Extras

                            <strong>
                                {
                                    dinero(
                                        precioExtras
                                    )
                                }
                            </strong>

                        </span>

                        <div>

                            <span>
                                Total
                            </span>

                            <strong>
                                {
                                    dinero(
                                        total
                                    )
                                }
                            </strong>

                        </div>

                    </div>

                    <button
                        type="button"
                        className="btn-primary padel-confirm-button"
                        disabled={
                            guardando
                        }
                        onClick={
                            confirmar
                        }
                    >

                        <Check
                            size={18}
                        />

                        {guardando
                            ? "Guardando..."
                            : "Confirmar reservación"}

                    </button>

                </section>
            )}

            {/* =================================================
                HISTORIAL
            ================================================== */}

            <section className="card table-card">

                <div className="reservation-table-header">

                    <div>

                        <h2>
                            Próximas reservaciones
                        </h2>

                        <p>
                            Reservaciones visibles de los
                            próximos 60 días.
                        </p>

                    </div>

                    <div className="reservation-count">

                        {
                            reservas.filter(
                                reserva =>
                                    reserva.estado
                                    === "RESERVADA"
                            ).length
                        }
                        {" "}
                        activas

                    </div>

                </div>

                {reservas.length === 0 ? (

                    <div className="empty-state compact">

                        <CalendarDays
                            size={30}
                        />

                        <h3>
                            Sin reservaciones
                        </h3>

                        <p>
                            Las nuevas reservaciones
                            aparecerán aquí.
                        </p>

                    </div>

                ) : (

                    <div className="table-responsive">

                        <table className="tabla">

                            <thead>

                                <tr>

                                    <th>
                                        Cliente
                                    </th>

                                    <th>
                                        Cancha
                                    </th>

                                    <th>
                                        Fecha
                                    </th>

                                    <th>
                                        Horario
                                    </th>

                                    <th>
                                        Duración
                                    </th>

                                    <th>
                                        Extras
                                    </th>

                                    <th>
                                        Total
                                    </th>

                                    <th>
                                        Estado
                                    </th>

                                    <th>
                                        Acciones
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {reservas.map(
                                    (reserva) => {

                                        const inicio =
                                            Number(
                                                reserva
                                                    .horaInicio
                                                    .substring(
                                                        0,
                                                        2
                                                    )
                                            );

                                        const fin =
                                            Number(
                                                reserva
                                                    .horaFin
                                                    .substring(
                                                        0,
                                                        2
                                                    )
                                            );

                                        const duracion =
                                            fin - inicio;

                                        return (

                                            <tr
                                                key={
                                                    reserva.id
                                                }
                                            >

                                                <td>

                                                    <strong>
                                                        {
                                                            reserva
                                                                .nombreCliente
                                                        }
                                                    </strong>

                                                </td>

                                                <td>
                                                    {
                                                        reserva
                                                            .nombreCancha
                                                    }
                                                </td>

                                                <td>
                                                    {
                                                        new Date(
                                                            `${reserva.fecha}T12:00:00`
                                                        )
                                                        .toLocaleDateString(
                                                            "es-MX"
                                                        )
                                                    }
                                                </td>

                                                <td>

                                                    {
                                                        reserva
                                                            .horaInicio
                                                            .substring(
                                                                0,
                                                                5
                                                            )
                                                    }

                                                    {" - "}

                                                    {
                                                        reserva
                                                            .horaFin
                                                            .substring(
                                                                0,
                                                                5
                                                            )
                                                    }

                                                </td>

                                                <td>

                                                    {duracion}
                                                    {" "}
                                                    {duracion === 1
                                                        ? "hora"
                                                        : "horas"}

                                                </td>

                                                <td>

                                                    <span className="padel-table-extra">

                                                        {
                                                            reserva
                                                                .cantidadPalas
                                                        }{" "}
                                                        pala(s)

                                                    </span>

                                                    <span className="padel-table-extra">

                                                        {
                                                            reserva
                                                                .paquetesPelotas
                                                        }{" "}
                                                        paquete(s)

                                                    </span>

                                                </td>

                                                <td>

                                                    <strong>
                                                        {
                                                            dinero(
                                                                reserva.total
                                                            )
                                                        }
                                                    </strong>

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

                                                    <div className="table-actions">

                                                        {reserva.estado
                                                            === "RESERVADA"
                                                            && (

                                                            <button
                                                                type="button"
                                                                className="icon-action danger"
                                                                title="Cancelar reservación"
                                                                onClick={() =>
                                                                    cancelar(
                                                                        reserva
                                                                    )
                                                                }
                                                            >

                                                                <XCircle
                                                                    size={17}
                                                                />

                                                            </button>
                                                        )}

                                                        {reserva.estado
                                                            === "CANCELADA"
                                                            && (

                                                            <button
                                                                type="button"
                                                                className="icon-action danger"
                                                                title="Eliminar del historial"
                                                                onClick={() =>
                                                                    eliminarHistorial(
                                                                        reserva
                                                                    )
                                                                }
                                                            >

                                                                <Trash2
                                                                    size={17}
                                                                />

                                                            </button>
                                                        )}

                                                    </div>

                                                </td>

                                            </tr>
                                        );
                                    }
                                )}

                            </tbody>

                        </table>

                    </div>
                )}

            </section>

        </div>
    );
}

export default Padel;