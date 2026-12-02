import {
    BarChart3,
    CalendarDays,
    CreditCard,
    Dumbbell,
    FileSpreadsheet,
    FileText,
    LayoutDashboard,
    Search,
    ShoppingCart,
    Users,
} from "lucide-react";

import {
    useEffect,
    useMemo,
    useState,
} from "react";

import jsPDF
    from "jspdf";

import autoTable
    from "jspdf-autotable";

import * as XLSX
    from "xlsx";

import {
    obtenerReporteClases,
    obtenerReporteClientes,
    obtenerReporteMembresias,
    obtenerReportePadel,
    obtenerReporteVentas,
    obtenerResumen,
} from "../service/reporteService";

/* =========================================================
   CONFIGURACIÓN VISUAL
========================================================= */

const ESTILO_SCROLL_TABLA = {
    maxHeight: "420px",
    overflowY: "auto",
};

const ESTILO_SCROLL_CARD = {
    maxHeight: "280px",
    overflowY: "auto",
    paddingRight: "6px",
};

/* =========================================================
   COLORES ALPHA PARA PDF
========================================================= */

const PDF_NEGRO =
    [17, 17, 17];

const PDF_DORADO =
    [201, 160, 68];

const PDF_DORADO_OSCURO =
    [184, 138, 46];

const PDF_GRIS =
    [100, 100, 100];

const PDF_GRIS_CLARO =
    [247, 247, 247];

const PDF_BLANCO =
    [255, 255, 255];

function Reportes() {

    /* =====================================================
       FECHAS
    ===================================================== */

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

    const inicioMes =
        new Date(
            hoy.getFullYear(),
            hoy.getMonth(),
            1
        );

    const [
        inicio,
        setInicio,
    ] = useState(
        iso(
            inicioMes
        )
    );

    const [
        fin,
        setFin,
    ] = useState(
        iso(
            hoy
        )
    );

    const [
        periodo,
        setPeriodo,
    ] = useState(
        "MES"
    );

    /* =====================================================
       ÁREA
    ===================================================== */

    const [
        area,
        setArea,
    ] = useState(
        "RESUMEN"
    );

    const [
        subareaReservaciones,
        setSubareaReservaciones,
    ] = useState(
        "CLASES"
    );

    const [
        tipoClase,
        setTipoClase,
    ] = useState("");

    /* =====================================================
       CLIENTES
    ===================================================== */

    const [
        busquedaCliente,
        setBusquedaCliente,
    ] = useState("");

    const [
        filtroServicioCliente,
        setFiltroServicioCliente,
    ] = useState(
        "TODOS"
    );

    /* =====================================================
       DATOS
    ===================================================== */

    const [
        datos,
        setDatos,
    ] = useState(null);

    const [
        cargando,
        setCargando,
    ] = useState(false);

    const [
        error,
        setError,
    ] = useState("");

    /* =====================================================
       PERIODO
    ===================================================== */

    const aplicarPeriodo =
        (opcion) => {

            const ahora =
                new Date();

            let desde =
                new Date();

            if (
                opcion === "HOY"
            ) {

                desde =
                    new Date(
                        ahora
                    );

            } else if (
                opcion === "7DIAS"
            ) {

                desde.setDate(
                    ahora.getDate()
                    - 6
                );

            } else if (
                opcion === "MES"
            ) {

                desde =
                    new Date(
                        ahora.getFullYear(),
                        ahora.getMonth(),
                        1
                    );
            }

            setPeriodo(
                opcion
            );

            if (
                opcion
                !== "PERSONALIZADO"
            ) {

                setInicio(
                    iso(
                        desde
                    )
                );

                setFin(
                    iso(
                        ahora
                    )
                );
            }
        };

    /* =====================================================
       CARGA
       CONSERVA LA LÓGICA FUNCIONAL ANTERIOR
    ===================================================== */

    const cargar =
        async () => {

            if (
                !inicio
                || !fin
            ) {

                return;
            }

            if (
                inicio > fin
            ) {

                setError(
                    "La fecha inicial no puede ser posterior a la fecha final."
                );

                return;
            }

            try {

                setCargando(
                    true
                );

                setError("");

                let resultado;

                if (
                    area === "RESUMEN"
                ) {

                    resultado =
                        await obtenerResumen(
                            inicio,
                            fin
                        );

                } else if (
                    area === "VENTAS"
                ) {

                    resultado =
                        await obtenerReporteVentas(
                            inicio,
                            fin
                        );

                } else if (
                    area === "MEMBRESIAS"
                ) {

                    resultado =
                        await obtenerReporteMembresias(
                            inicio,
                            fin
                        );

                } else if (
                    area === "RESERVACIONES"
                ) {

                    if (
                        subareaReservaciones
                        === "CLASES"
                    ) {

                        resultado =
                            await obtenerReporteClases(
                                inicio,
                                fin,
                                tipoClase
                                || null
                            );

                    } else {

                        resultado =
                            await obtenerReportePadel(
                                inicio,
                                fin
                            );
                    }

                } else if (
                    area === "CLIENTES"
                ) {

                    resultado =
                        await obtenerReporteClientes(
                            fin
                        );
                }

                setDatos(
                    resultado
                );

            } catch (err) {

                console.error(
                    "Error generando reporte:",
                    err
                );

                setDatos(
                    null
                );

                setError(
                    err.response?.data?.mensaje
                    || err.response?.data?.message
                    || "No se pudo generar el reporte."
                );

            } finally {

                setCargando(
                    false
                );
            }
        };

    useEffect(() => {

        cargar();

    }, [
        area,
        inicio,
        fin,
        subareaReservaciones,
        tipoClase,
    ]);

    /* =====================================================
       FORMATOS
    ===================================================== */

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

    const dineroPdf =
        (valor) => {

            return `$${Number(
                valor || 0
            ).toLocaleString(
                "es-MX",
                {
                    minimumFractionDigits:
                        2,

                    maximumFractionDigits:
                        2,
                }
            )}`;
        };

    const porcentaje =
        (valor) => {

            return `${Number(
                valor || 0
            ).toFixed(1)}%`;
        };

    const fechaHora =
        (valor) => {

            if (!valor) {

                return "—";
            }

            return new Date(
                valor
            ).toLocaleString(
                "es-MX"
            );
        };

    /* =====================================================
       GRÁFICA WEB
    ===================================================== */

    const GraficaBarras =
        ({
            titulo,
            subtitulo,
            filas = [],
            formatoValor =
                (valor) => valor,
        }) => {

            const maximo =
                Math.max(
                    ...filas.map(
                        (item) =>
                            Number(
                                item.valor
                                || 0
                            )
                    ),
                    1
                );

            return (

                <section className="card">

                    <div className="section-heading">

                        <div>

                            <span className="page-eyebrow">
                                GRÁFICA
                            </span>

                            <h2>
                                {titulo}
                            </h2>

                            {subtitulo && (

                                <p>
                                    {subtitulo}
                                </p>
                            )}

                        </div>

                        <BarChart3
                            size={20}
                        />

                    </div>

                    <div
                        style={
                            ESTILO_SCROLL_CARD
                        }
                    >

                        {filas.length === 0 ? (

                            <div className="empty-state compact">

                                <p>
                                    Sin información para mostrar.
                                </p>

                            </div>

                        ) : (

                            filas.map(
                                (item) => {

                                    const valor =
                                        Number(
                                            item.valor
                                            || 0
                                        );

                                    const ancho =
                                        Math.max(
                                            (
                                                valor
                                                / maximo
                                            )
                                            * 100,
                                            valor > 0
                                                ? 3
                                                : 0
                                        );

                                    return (

                                        <div
                                            key={
                                                item.nombre
                                            }
                                            style={{
                                                marginBottom:
                                                    "16px",
                                            }}
                                        >

                                            <div
                                                style={{
                                                    display:
                                                        "flex",

                                                    justifyContent:
                                                        "space-between",

                                                    alignItems:
                                                        "center",

                                                    gap:
                                                        "14px",

                                                    marginBottom:
                                                        "6px",
                                                }}
                                            >

                                                <strong
                                                    style={{
                                                        fontSize:
                                                            "13px",
                                                    }}
                                                >
                                                    {
                                                        item.nombre
                                                    }
                                                </strong>

                                                <span
                                                    style={{
                                                        flexShrink:
                                                            0,

                                                        color:
                                                            "#b88a2e",

                                                        fontWeight:
                                                            700,

                                                        fontSize:
                                                            "13px",
                                                    }}
                                                >
                                                    {
                                                        formatoValor(
                                                            valor
                                                        )
                                                    }
                                                </span>

                                            </div>

                                            <div
                                                style={{
                                                    width:
                                                        "100%",

                                                    height:
                                                        "9px",

                                                    overflow:
                                                        "hidden",

                                                    borderRadius:
                                                        "999px",

                                                    background:
                                                        "#eeeeee",
                                                }}
                                            >

                                                <div
                                                    style={{
                                                        width:
                                                            `${ancho}%`,

                                                        height:
                                                            "100%",

                                                        borderRadius:
                                                            "999px",

                                                        background:
                                                            "linear-gradient(90deg, #c9a044 0%, #b88a2e 100%)",

                                                        transition:
                                                            "width .25s ease",
                                                    }}
                                                />

                                            </div>

                                        </div>
                                    );
                                }
                            )
                        )}

                    </div>

                </section>
            );
        };

    /* =====================================================
       TABLA WEB
    ===================================================== */

    const TablaReporte =
        ({
            titulo,
            subtitulo,
            children,
        }) => {

            return (

                <section className="card table-card">

                    <div className="reservation-table-header">

                        <div>

                            <h2>
                                {titulo}
                            </h2>

                            {subtitulo && (

                                <p>
                                    {subtitulo}
                                </p>
                            )}

                        </div>

                    </div>

                    <div
                        className="table-responsive"
                        style={
                            ESTILO_SCROLL_TABLA
                        }
                    >

                        {children}

                    </div>

                </section>
            );
        };

    /* =====================================================
       KPI
    ===================================================== */

    const Kpi =
        ({
            titulo,
            valor,
            subtitulo,
        }) => {

            return (

                <div className="report-kpi">

                    <span>
                        {titulo}
                    </span>

                    <strong>
                        {valor}
                    </strong>

                    {subtitulo && (

                        <small>
                            {subtitulo}
                        </small>
                    )}

                </div>
            );
        };

    /* =====================================================
       CLIENTES FILTRADOS
    ===================================================== */

    const clientesFiltrados =
        useMemo(() => {

            if (
                area !== "CLIENTES"
                || !datos?.detalle
            ) {

                return [];
            }

            const texto =
                busquedaCliente
                    .trim()
                    .toLowerCase();

            return datos.detalle.filter(
                (cliente) => {

                    const coincideTexto =
                        !texto
                        ||
                        cliente.nombre
                            ?.toLowerCase()
                            .includes(
                                texto
                            )
                        ||
                        cliente.telefono
                            ?.toLowerCase()
                            .includes(
                                texto
                            )
                        ||
                        cliente.correo
                            ?.toLowerCase()
                            .includes(
                                texto
                            );

                    if (
                        !coincideTexto
                    ) {

                        return false;
                    }

                    if (
                        filtroServicioCliente
                        === "GYM"
                    ) {

                        return cliente.gym;
                    }

                    if (
                        filtroServicioCliente
                        === "INDOOR"
                    ) {

                        return cliente.indoor;
                    }

                    if (
                        filtroServicioCliente
                        === "BARRE"
                    ) {

                        return cliente.barre;
                    }

                    if (
                        filtroServicioCliente
                        === "SIN_SERVICIO"
                    ) {

                        return (
                            cliente.serviciosActivos
                            === 0
                        );
                    }

                    return true;
                }
            );

        }, [
            area,
            datos,
            busquedaCliente,
            filtroServicioCliente,
        ]);

    /* =====================================================
       TITULO REPORTE
    ===================================================== */

    const obtenerTitulo =
        () => {

            if (
                area === "RESUMEN"
            ) {

                return "Resumen General";
            }

            if (
                area === "VENTAS"
            ) {

                return "Reporte de Ventas";
            }

            if (
                area === "MEMBRESIAS"
            ) {

                return "Reporte de Membresías";
            }

            if (
                area === "RESERVACIONES"
            ) {

                return subareaReservaciones
                === "CLASES"
                    ? "Reporte de Clases"
                    : "Reporte de Pádel";
            }

            return "Estado de Clientes";
        };

    /* =====================================================
       FILAS EXPORTABLES
    ===================================================== */

    const filasExportacion =
        useMemo(() => {

            if (!datos) {

                return [];
            }

            if (
                area === "VENTAS"
            ) {

                return (
                    datos.detalle?.map(
                        (item) => ({
                            Venta:
                                item.id,

                            Fecha:
                                fechaHora(
                                    item.fecha
                                ),

                            Método:
                                item.metodoPago,

                            Productos:
                                item.cantidadProductos,

                            Total:
                                item.total,
                        })
                    )
                    || []
                );
            }

            if (
                area === "MEMBRESIAS"
            ) {

                return (
                    datos.detalle?.map(
                        (item) => ({
                            Cliente:
                                item.cliente,

                            Membresía:
                                item.membresia,

                            Inicio:
                                item.fechaInicio,

                            Fin:
                                item.fechaFin,

                            Estado:
                                item.estado,

                            Pagado:
                                item.precioPagado,
                        })
                    )
                    || []
                );
            }

            if (
                area === "RESERVACIONES"
                &&
                subareaReservaciones
                === "CLASES"
            ) {

                return (
                    datos.sesiones?.map(
                        (item) => ({
                            Fecha:
                                item.fecha,

                            Servicio:
                                item.servicio,

                            Grupo:
                                item.grupo,

                            Instructor:
                                item.instructor,

                            Inicio:
                                item.horaInicio,

                            Fin:
                                item.horaFin,

                            Cupo:
                                item.cupo,

                            Reservaciones:
                                item.reservaciones,

                            Estado:
                                item.estado,
                        })
                    )
                    || []
                );
            }

            if (
                area === "RESERVACIONES"
                &&
                subareaReservaciones
                === "PADEL"
            ) {

                return (
                    datos.detalle?.map(
                        (item) => ({
                            Fecha:
                                item.fecha,

                            Cliente:
                                item.cliente,

                            Cancha:
                                item.cancha,

                            Inicio:
                                item.horaInicio,

                            Fin:
                                item.horaFin,

                            Horas:
                                item.horas,

                            Palas:
                                item.palas,

                            Pelotas:
                                item.paquetesPelotas,

                            Total:
                                item.total,

                            Estado:
                                item.estado,
                        })
                    )
                    || []
                );
            }

            if (
                area === "CLIENTES"
            ) {

                return clientesFiltrados.map(
                    (item) => ({
                        Cliente:
                            item.nombre,

                        Teléfono:
                            item.telefono,

                        Correo:
                            item.correo,

                        Gym:
                            item.gym
                                ? "Sí"
                                : "No",

                        Indoor:
                            item.indoor
                                ? "Sí"
                                : "No",

                        Barre:
                            item.barre
                                ? "Sí"
                                : "No",

                        Servicios:
                            item.serviciosActivos,
                    })
                );
            }

            return (
                datos.actividadServicios?.map(
                    (item) => ({
                        Servicio:
                            item.servicio,

                        Actividad:
                            item.cantidad,
                    })
                )
                || []
            );

        }, [
            datos,
            area,
            subareaReservaciones,
            clientesFiltrados,
        ]);

    /* =====================================================
       EXCEL
    ===================================================== */

    const exportarExcel =
        () => {

            if (!datos) {

                return;
            }

            const libro =
                XLSX.utils.book_new();

            const resumen = [
                {
                    Reporte:
                        obtenerTitulo(),

                    Desde:
                        area === "CLIENTES"
                            ? "—"
                            : inicio,

                    Hasta:
                        area === "CLIENTES"
                            ? "Estado actual"
                            : fin,
                },
            ];

            const hojaResumen =
                XLSX.utils.json_to_sheet(
                    resumen
                );

            XLSX.utils.book_append_sheet(
                libro,
                hojaResumen,
                "Resumen"
            );

            if (
                filasExportacion.length
                > 0
            ) {

                const hojaDetalle =
                    XLSX.utils.json_to_sheet(
                        filasExportacion
                    );

                XLSX.utils.book_append_sheet(
                    libro,
                    hojaDetalle,
                    "Detalle"
                );
            }

            XLSX.writeFile(
                libro,
                `AlphaGroup_${obtenerTitulo()
                    .replaceAll(
                        " ",
                        "_"
                    )}_${inicio}_${fin}.xlsx`
            );
        };

    /* =====================================================
       PDF - INDICADORES
    ===================================================== */

    const obtenerIndicadoresPdf =
        () => {

            if (
                area === "RESUMEN"
            ) {

                return [
                    {
                        titulo:
                            "Ingresos totales",

                        valor:
                            dineroPdf(
                                datos.ingresosTotales
                            ),
                    },
                    {
                        titulo:
                            "Ventas POS",

                        valor:
                            datos.ventas,

                        detalle:
                            dineroPdf(
                                datos.ingresosVentas
                            ),
                    },
                    {
                        titulo:
                            "Membresías",

                        valor:
                            datos.membresiasContratadas,

                        detalle:
                            dineroPdf(
                                datos.ingresosMembresias
                            ),
                    },
                    {
                        titulo:
                            "Clases",

                        valor:
                            datos.clasesReservadas,
                    },
                    {
                        titulo:
                            "Pádel",

                        valor:
                            datos.reservasPadel,

                        detalle:
                            dineroPdf(
                                datos.ingresosPadel
                            ),
                    },
                ];
            }

            if (
                area === "VENTAS"
            ) {

                return [
                    {
                        titulo:
                            "Ingresos",

                        valor:
                            dineroPdf(
                                datos.ingresos
                            ),
                    },
                    {
                        titulo:
                            "Ventas",

                        valor:
                            datos.ventasRealizadas,
                    },
                    {
                        titulo:
                            "Ticket promedio",

                        valor:
                            dineroPdf(
                                datos.ticketPromedio
                            ),
                    },
                    {
                        titulo:
                            "Productos vendidos",

                        valor:
                            datos.productosVendidos,
                    },
                ];
            }

            if (
                area === "MEMBRESIAS"
            ) {

                return [
                    {
                        titulo:
                            "Contratadas",

                        valor:
                            datos.contratadas,
                    },
                    {
                        titulo:
                            "Ingresos",

                        valor:
                            dineroPdf(
                                datos.ingresos
                            ),
                    },
                    {
                        titulo:
                            "Vigentes",

                        valor:
                            datos.vigentes,
                    },
                    {
                        titulo:
                            "Por vencer",

                        valor:
                            datos.porVencer,
                    },
                    {
                        titulo:
                            "Vencidas",

                        valor:
                            datos.vencidas,
                    },
                ];
            }

            if (
                area === "RESERVACIONES"
                &&
                subareaReservaciones
                === "CLASES"
            ) {

                return [
                    {
                        titulo:
                            "Reservaciones",

                        valor:
                            datos.reservaciones,
                    },
                    {
                        titulo:
                            "Sesiones",

                        valor:
                            datos.sesionesProgramadas,
                    },
                    {
                        titulo:
                            "Canceladas",

                        valor:
                            datos.sesionesCanceladas,
                    },
                    {
                        titulo:
                            "Ocupación",

                        valor:
                            porcentaje(
                                datos.ocupacionPromedio
                            ),
                    },
                    {
                        titulo:
                            "Clientes",

                        valor:
                            datos.clientesAtendidos,
                    },
                ];
            }

            if (
                area === "RESERVACIONES"
                &&
                subareaReservaciones
                === "PADEL"
            ) {

                return [
                    {
                        titulo:
                            "Reservaciones",

                        valor:
                            datos.reservaciones,
                    },
                    {
                        titulo:
                            "Horas",

                        valor:
                            datos.horasReservadas,
                    },
                    {
                        titulo:
                            "Ingreso cancha",

                        valor:
                            dineroPdf(
                                datos.ingresosCancha
                            ),
                    },
                    {
                        titulo:
                            "Extras",

                        valor:
                            dineroPdf(
                                datos.ingresosExtras
                            ),
                    },
                    {
                        titulo:
                            "Ingreso total",

                        valor:
                            dineroPdf(
                                datos.ingresosTotales
                            ),
                    },
                ];
            }

            return [
                {
                    titulo:
                        "Clientes activos",

                    valor:
                        datos.clientesActivos,
                },
                {
                    titulo:
                        "Gym",

                    valor:
                        datos.conGym,
                },
                {
                    titulo:
                        "Indoor",

                    valor:
                        datos.conIndoor,
                },
                {
                    titulo:
                        "Barre",

                    valor:
                        datos.conBarre,
                },
                {
                    titulo:
                        "Sin servicio",

                    valor:
                        datos.sinServicioActivo,
                },
            ];
        };

    /* =====================================================
       PDF - GRÁFICA
    ===================================================== */

    const obtenerGraficaPdf =
        () => {

            if (
                area === "RESUMEN"
            ) {

                return {
                    titulo:
                        "Ingresos por área",

                    filas: [
                        {
                            nombre:
                                "Ventas POS",

                            valor:
                                datos.ingresosVentas,
                        },
                        {
                            nombre:
                                "Membresías",

                            valor:
                                datos.ingresosMembresias,
                        },
                        {
                            nombre:
                                "Indoor / Barre",

                            valor:
                                datos.ingresosPlanesClases,
                        },
                        {
                            nombre:
                                "Pádel",

                            valor:
                                datos.ingresosPadel,
                        },
                    ],

                    dinero:
                        true,
                };
            }

            if (
                area === "VENTAS"
            ) {

                return {
                    titulo:
                        "Productos más vendidos",

                    filas:
                        datos.productos
                            ?.slice(
                                0,
                                7
                            )
                            .map(
                                (item) => ({
                                    nombre:
                                        item.nombre,

                                    valor:
                                        item.cantidad,
                                })
                            )
                        || [],
                };
            }

            if (
                area === "MEMBRESIAS"
            ) {

                return {
                    titulo:
                        "Contrataciones por membresía",

                    filas:
                        datos.planes
                            ?.slice(
                                0,
                                7
                            )
                            .map(
                                (item) => ({
                                    nombre:
                                        item.nombre,

                                    valor:
                                        item.contrataciones,
                                })
                            )
                        || [],
                };
            }

            if (
                area === "RESERVACIONES"
                &&
                subareaReservaciones
                === "CLASES"
            ) {

                return {
                    titulo:
                        "Reservaciones por grupo",

                    filas:
                        datos.grupos
                            ?.slice(
                                0,
                                7
                            )
                            .map(
                                (item) => ({
                                    nombre:
                                        item.nombre,

                                    valor:
                                        item.reservaciones,
                                })
                            )
                        || [],
                };
            }

            if (
                area === "RESERVACIONES"
                &&
                subareaReservaciones
                === "PADEL"
            ) {

                return {
                    titulo:
                        "Horas por cancha",

                    filas:
                        datos.canchas
                            ?.slice(
                                0,
                                7
                            )
                            .map(
                                (item) => ({
                                    nombre:
                                        item.nombre,

                                    valor:
                                        item.horas,
                                })
                            )
                        || [],
                };
            }

            return {
                titulo:
                    "Clientes por servicio",

                filas: [
                    {
                        nombre:
                            "Gym",

                        valor:
                            datos.conGym,
                    },
                    {
                        nombre:
                            "Indoor Cycling",

                        valor:
                            datos.conIndoor,
                    },
                    {
                        nombre:
                            "Barre",

                        valor:
                            datos.conBarre,
                    },
                    {
                        nombre:
                            "Sin servicio",

                        valor:
                            datos.sinServicioActivo,
                    },
                    {
                        nombre:
                            "Varios servicios",

                        valor:
                            datos.conMasDeUnServicio,
                    },
                ],
            };
        };

    /* =====================================================
       PDF - HEADER
    ===================================================== */

    const dibujarHeaderPdf =
        (
            pdf,
            titulo
        ) => {

            const anchoPagina =
                pdf.internal.pageSize.getWidth();

            pdf.setFillColor(
                ...PDF_NEGRO
            );

            pdf.rect(
                0,
                0,
                anchoPagina,
                30,
                "F"
            );

            pdf.setFillColor(
                ...PDF_DORADO
            );

            pdf.rect(
                0,
                30,
                anchoPagina,
                2,
                "F"
            );

            pdf.setFont(
                "helvetica",
                "bold"
            );

            pdf.setFontSize(
                21
            );

            pdf.setTextColor(
                ...PDF_DORADO
            );

            pdf.text(
                "ALPHA GROUP",
                14,
                13
            );

            pdf.setFontSize(
                10
            );

            pdf.setTextColor(
                ...PDF_BLANCO
            );

            pdf.text(
                titulo,
                14,
                22
            );

            pdf.setFont(
                "helvetica",
                "normal"
            );

            pdf.setFontSize(
                8
            );

            pdf.setTextColor(
                220,
                220,
                220
            );

            const textoPeriodo =
                area === "CLIENTES"
                    ? "Estado actual de servicios"
                    : `Periodo: ${inicio} - ${fin}`;

            pdf.text(
                textoPeriodo,
                anchoPagina - 14,
                17,
                {
                    align:
                        "right",
                }
            );
        };

    /* =====================================================
       PDF - KPI
    ===================================================== */

    const dibujarKpisPdf =
        (
            pdf,
            indicadores,
            yInicial
        ) => {

            const anchoPagina =
                pdf.internal.pageSize.getWidth();

            const margen =
                14;

            const espacio =
                4;

            const cantidad =
                Math.min(
                    indicadores.length,
                    5
                );

            const anchoDisponible =
                anchoPagina
                - margen * 2
                - espacio
                * (cantidad - 1);

            const anchoTarjeta =
                anchoDisponible
                / cantidad;

            indicadores
                .slice(
                    0,
                    cantidad
                )
                .forEach(
                    (
                        indicador,
                        index
                    ) => {

                        const x =
                            margen
                            + index
                            * (
                                anchoTarjeta
                                + espacio
                            );

                        pdf.setFillColor(
                            ...PDF_GRIS_CLARO
                        );

                        pdf.roundedRect(
                            x,
                            yInicial,
                            anchoTarjeta,
                            22,
                            2,
                            2,
                            "F"
                        );

                        pdf.setFillColor(
                            ...PDF_DORADO
                        );

                        pdf.roundedRect(
                            x,
                            yInicial,
                            2.3,
                            22,
                            1,
                            1,
                            "F"
                        );

                        pdf.setFont(
                            "helvetica",
                            "normal"
                        );

                        pdf.setFontSize(
                            6.5
                        );

                        pdf.setTextColor(
                            ...PDF_GRIS
                        );

                        pdf.text(
                            String(
                                indicador.titulo
                            ).toUpperCase(),
                            x + 6,
                            yInicial + 7
                        );

                        pdf.setFont(
                            "helvetica",
                            "bold"
                        );

                        pdf.setFontSize(
                            12
                        );

                        pdf.setTextColor(
                            ...PDF_NEGRO
                        );

                        pdf.text(
                            String(
                                indicador.valor
                                ?? 0
                            ),
                            x + 6,
                            yInicial + 15
                        );

                        if (
                            indicador.detalle
                        ) {

                            pdf.setFont(
                                "helvetica",
                                "normal"
                            );

                            pdf.setFontSize(
                                6
                            );

                            pdf.setTextColor(
                                ...PDF_DORADO_OSCURO
                            );

                            pdf.text(
                                String(
                                    indicador.detalle
                                ),
                                x + 6,
                                yInicial + 19.5
                            );
                        }
                    }
                );

            return yInicial + 30;
        };

    /* =====================================================
       PDF - GRÁFICA DE BARRAS
    ===================================================== */

    const dibujarGraficaPdf =
        (
            pdf,
            configuracion,
            yInicial
        ) => {

            const filas =
                configuracion?.filas
                || [];

            if (
                filas.length === 0
            ) {

                return yInicial;
            }

            pdf.setFont(
                "helvetica",
                "bold"
            );

            pdf.setFontSize(
                10
            );

            pdf.setTextColor(
                ...PDF_NEGRO
            );

            pdf.text(
                configuracion.titulo,
                14,
                yInicial
            );

            pdf.setDrawColor(
                ...PDF_DORADO
            );

            pdf.setLineWidth(
                0.6
            );

            pdf.line(
                14,
                yInicial + 2,
                64,
                yInicial + 2
            );

            let y =
                yInicial + 10;

            const maximo =
                Math.max(
                    ...filas.map(
                        (item) =>
                            Number(
                                item.valor
                                || 0
                            )
                    ),
                    1
                );

            filas
                .slice(
                    0,
                    7
                )
                .forEach(
                    (item) => {

                        const valor =
                            Number(
                                item.valor
                                || 0
                            );

                        const ancho =
                            Math.max(
                                (
                                    valor
                                    / maximo
                                )
                                * 92,
                                valor > 0
                                    ? 1
                                    : 0
                            );

                        pdf.setFont(
                            "helvetica",
                            "normal"
                        );

                        pdf.setFontSize(
                            7.2
                        );

                        pdf.setTextColor(
                            ...PDF_GRIS
                        );

                        const nombre =
                            String(
                                item.nombre
                            ).length > 28
                                ? `${String(
                                    item.nombre
                                ).substring(
                                    0,
                                    26
                                )}...`
                                : String(
                                    item.nombre
                                );

                        pdf.text(
                            nombre,
                            14,
                            y
                        );

                        pdf.setFillColor(
                            232,
                            232,
                            232
                        );

                        pdf.roundedRect(
                            70,
                            y - 4,
                            94,
                            4,
                            1.5,
                            1.5,
                            "F"
                        );

                        if (
                            valor > 0
                        ) {

                            pdf.setFillColor(
                                ...PDF_DORADO
                            );

                            pdf.roundedRect(
                                70,
                                y - 4,
                                ancho,
                                4,
                                1.5,
                                1.5,
                                "F"
                            );
                        }

                        pdf.setFont(
                            "helvetica",
                            "bold"
                        );

                        pdf.setTextColor(
                            ...PDF_NEGRO
                        );

                        const textoValor =
                            configuracion.dinero
                                ? dineroPdf(
                                    valor
                                )
                                : String(
                                    valor
                                );

                        pdf.text(
                            textoValor,
                            170,
                            y
                        );

                        y += 8;
                    }
                );

            return y + 2;
        };

    /* =====================================================
       PDF - FOOTER
    ===================================================== */

    const dibujarFooterPdf =
        (
            pdf,
            pagina,
            totalPaginas
        ) => {

            const anchoPagina =
                pdf.internal.pageSize.getWidth();

            const altoPagina =
                pdf.internal.pageSize.getHeight();

            pdf.setDrawColor(
                220,
                220,
                220
            );

            pdf.setLineWidth(
                0.3
            );

            pdf.line(
                14,
                altoPagina - 11,
                anchoPagina - 14,
                altoPagina - 11
            );

            pdf.setFont(
                "helvetica",
                "normal"
            );

            pdf.setFontSize(
                6.5
            );

            pdf.setTextColor(
                ...PDF_GRIS
            );

            pdf.text(
                "Alpha Group · Sistema Web de Gestión",
                14,
                altoPagina - 6
            );

            pdf.text(
                `Página ${pagina} de ${totalPaginas}`,
                anchoPagina - 14,
                altoPagina - 6,
                {
                    align:
                        "right",
                }
            );
        };

    /* =====================================================
       PDF
    ===================================================== */

    const exportarPdf =
        () => {

            if (!datos) {

                return;
            }

            const pdf =
                new jsPDF({
                    orientation:
                        "landscape",

                    unit:
                        "mm",

                    format:
                        "letter",
                });

            const titulo =
                obtenerTitulo();

            dibujarHeaderPdf(
                pdf,
                titulo
            );

            let y =
                42;

            const indicadores =
                obtenerIndicadoresPdf();

            y =
                dibujarKpisPdf(
                    pdf,
                    indicadores,
                    y
                );

            const grafica =
                obtenerGraficaPdf();

            y =
                dibujarGraficaPdf(
                    pdf,
                    grafica,
                    y
                );

            /* =============================================
               TABLA DE DETALLE
            ============================================== */

            if (
                filasExportacion.length
                > 0
            ) {

                if (
                    y > 128
                ) {

                    pdf.addPage();

                    dibujarHeaderPdf(
                        pdf,
                        titulo
                    );

                    y =
                        42;
                }

                pdf.setFont(
                    "helvetica",
                    "bold"
                );

                pdf.setFontSize(
                    10
                );

                pdf.setTextColor(
                    ...PDF_NEGRO
                );

                pdf.text(
                    "DETALLE DEL REPORTE",
                    14,
                    y
                );

                pdf.setDrawColor(
                    ...PDF_DORADO
                );

                pdf.setLineWidth(
                    0.6
                );

                pdf.line(
                    14,
                    y + 2,
                    67,
                    y + 2
                );

                const columnas =
                    Object.keys(
                        filasExportacion[0]
                    );

                const cuerpo =
                    filasExportacion.map(
                        (fila) =>
                            columnas.map(
                                (columna) => {

                                    const valor =
                                        fila[columna];

                                    if (
                                        valor === null
                                        || valor
                                        === undefined
                                    ) {

                                        return "";
                                    }

                                    if (
                                        columna
                                        .toLowerCase()
                                        .includes(
                                            "total"
                                        )
                                        ||
                                        columna
                                        .toLowerCase()
                                        .includes(
                                            "pagado"
                                        )
                                    ) {

                                        const numero =
                                            Number(
                                                valor
                                            );

                                        if (
                                            !Number.isNaN(
                                                numero
                                            )
                                        ) {

                                            return dineroPdf(
                                                numero
                                            );
                                        }
                                    }

                                    return String(
                                        valor
                                    );
                                }
                            )
                    );

                autoTable(
                    pdf,
                    {
                        startY:
                            y + 6,

                        head: [
                            columnas,
                        ],

                        body:
                            cuerpo,

                        margin: {
                            left:
                                14,

                            right:
                                14,

                            bottom:
                                17,
                        },

                        theme:
                            "plain",

                        styles: {
                            font:
                                "helvetica",

                            fontSize:
                                6.6,

                            cellPadding:
                                2.4,

                            valign:
                                "middle",

                            textColor:
                                PDF_NEGRO,

                            lineColor:
                                [
                                    230,
                                    230,
                                    230,
                                ],

                            lineWidth:
                                0.2,
                        },

                        headStyles: {
                            fillColor:
                                PDF_NEGRO,

                            textColor:
                                PDF_DORADO,

                            fontStyle:
                                "bold",

                            fontSize:
                                6.7,

                            lineColor:
                                PDF_NEGRO,
                        },

                        alternateRowStyles: {
                            fillColor:
                                PDF_GRIS_CLARO,
                        },

                        columnStyles: {
                            0: {
                                fontStyle:
                                    "bold",
                            },
                        },

                        didDrawPage:
                            (data) => {

                                if (
                                    data.pageNumber
                                    > 1
                                ) {

                                    pdf.setFillColor(
                                        ...PDF_NEGRO
                                    );

                                    pdf.rect(
                                        0,
                                        0,
                                        pdf.internal.pageSize
                                            .getWidth(),
                                        10,
                                        "F"
                                    );

                                    pdf.setFillColor(
                                        ...PDF_DORADO
                                    );

                                    pdf.rect(
                                        0,
                                        10,
                                        pdf.internal.pageSize
                                            .getWidth(),
                                        1.5,
                                        "F"
                                    );

                                    pdf.setFont(
                                        "helvetica",
                                        "bold"
                                    );

                                    pdf.setFontSize(
                                        8
                                    );

                                    pdf.setTextColor(
                                        ...PDF_DORADO
                                    );

                                    pdf.text(
                                        `ALPHA GROUP · ${titulo}`,
                                        14,
                                        6.7
                                    );
                                }
                            },
                    }
                );
            }

            /* =============================================
               FOOTERS
            ============================================== */

            const totalPaginas =
                pdf.internal
                    .getNumberOfPages();

            for (
                let pagina = 1;
                pagina <= totalPaginas;
                pagina++
            ) {

                pdf.setPage(
                    pagina
                );

                dibujarFooterPdf(
                    pdf,
                    pagina,
                    totalPaginas
                );
            }

            pdf.save(
                `AlphaGroup_${titulo
                    .replaceAll(
                        " ",
                        "_"
                    )}_${inicio}_${fin}.pdf`
            );
        };

    /* =====================================================
       RESUMEN
    ===================================================== */

    const renderResumen =
        () => {

            if (!datos) {

                return null;
            }

            return (

                <>

                    <div className="report-kpi-grid">

                        <Kpi
                            titulo="Ingresos totales"
                            valor={
                                dinero(
                                    datos.ingresosTotales
                                )
                            }
                        />

                        <Kpi
                            titulo="Ventas POS"
                            valor={
                                datos.ventas
                            }
                            subtitulo={
                                dinero(
                                    datos.ingresosVentas
                                )
                            }
                        />

                        <Kpi
                            titulo="Membresías"
                            valor={
                                datos.membresiasContratadas
                            }
                            subtitulo={
                                dinero(
                                    datos.ingresosMembresias
                                )
                            }
                        />

                        <Kpi
                            titulo="Planes de clases"
                            valor={
                                datos.planesClasesContratados
                            }
                            subtitulo={
                                dinero(
                                    datos.ingresosPlanesClases
                                )
                            }
                        />

                        <Kpi
                            titulo="Clases reservadas"
                            valor={
                                datos.clasesReservadas
                            }
                        />

                        <Kpi
                            titulo="Reservas Pádel"
                            valor={
                                datos.reservasPadel
                            }
                            subtitulo={
                                dinero(
                                    datos.ingresosPadel
                                )
                            }
                        />

                    </div>

                    <div className="report-two-columns">

                        <GraficaBarras
                            titulo="Ingresos por área"
                            subtitulo="Distribución de ingresos durante el periodo."
                            formatoValor={
                                dinero
                            }
                            filas={[
                                {
                                    nombre:
                                        "Ventas POS",

                                    valor:
                                        datos.ingresosVentas,
                                },
                                {
                                    nombre:
                                        "Membresías",

                                    valor:
                                        datos.ingresosMembresias,
                                },
                                {
                                    nombre:
                                        "Indoor / Barre",

                                    valor:
                                        datos.ingresosPlanesClases,
                                },
                                {
                                    nombre:
                                        "Pádel",

                                    valor:
                                        datos.ingresosPadel,
                                },
                            ]}
                        />

                        <GraficaBarras
                            titulo="Actividad por servicio"
                            subtitulo="Operaciones registradas por área."
                            filas={
                                datos.actividadServicios
                                    ?.map(
                                        (item) => ({
                                            nombre:
                                                item.servicio,

                                            valor:
                                                item.cantidad,
                                        })
                                    )
                                || []
                            }
                        />

                    </div>

                    <div className="report-two-columns">

                        <section className="card">

                            <div className="section-heading">

                                <div>

                                    <h2>
                                        Métodos de pago
                                    </h2>

                                    <p>
                                        Ventas agrupadas
                                        por forma de pago.
                                    </p>

                                </div>

                            </div>

                            <div
                                className="report-ranking"
                                style={
                                    ESTILO_SCROLL_CARD
                                }
                            >

                                {datos.metodosPago?.map(
                                    (item) => (

                                        <div
                                            key={
                                                item.metodo
                                            }
                                        >

                                            <span>
                                                {
                                                    item.metodo
                                                }
                                            </span>

                                            <strong>
                                                {
                                                    dinero(
                                                        item.total
                                                    )
                                                }
                                            </strong>

                                            <small>
                                                {
                                                    item.operaciones
                                                }{" "}
                                                operaciones
                                            </small>

                                        </div>
                                    )
                                )}

                            </div>

                        </section>

                        <section className="card">

                            <div className="section-heading">

                                <div>

                                    <h2>
                                        Actividad
                                    </h2>

                                    <p>
                                        Resumen por servicio.
                                    </p>

                                </div>

                            </div>

                            <div
                                className="report-ranking"
                                style={
                                    ESTILO_SCROLL_CARD
                                }
                            >

                                {datos.actividadServicios
                                    ?.map(
                                        (item) => (

                                            <div
                                                key={
                                                    item.servicio
                                                }
                                            >

                                                <span>
                                                    {
                                                        item.servicio
                                                    }
                                                </span>

                                                <strong>
                                                    {
                                                        item.cantidad
                                                    }
                                                </strong>

                                            </div>
                                        )
                                    )}

                            </div>

                        </section>

                    </div>

                </>
            );
        };

    /* =====================================================
       VENTAS
    ===================================================== */

    const renderVentas =
        () => {

            if (!datos) {

                return null;
            }

            return (

                <>

                    <div className="report-kpi-grid">

                        <Kpi
                            titulo="Ingresos"
                            valor={
                                dinero(
                                    datos.ingresos
                                )
                            }
                        />

                        <Kpi
                            titulo="Ventas realizadas"
                            valor={
                                datos.ventasRealizadas
                            }
                        />

                        <Kpi
                            titulo="Ticket promedio"
                            valor={
                                dinero(
                                    datos.ticketPromedio
                                )
                            }
                        />

                        <Kpi
                            titulo="Productos vendidos"
                            valor={
                                datos.productosVendidos
                            }
                        />

                    </div>

                    <div className="report-two-columns">

                        <GraficaBarras
                            titulo="Ingresos por método de pago"
                            formatoValor={
                                dinero
                            }
                            filas={
                                datos.metodosPago
                                    ?.map(
                                        (item) => ({
                                            nombre:
                                                item.metodo,

                                            valor:
                                                item.total,
                                        })
                                    )
                                || []
                            }
                        />

                        <GraficaBarras
                            titulo="Productos más vendidos"
                            filas={
                                datos.productos
                                    ?.map(
                                        (item) => ({
                                            nombre:
                                                item.nombre,

                                            valor:
                                                item.cantidad,
                                        })
                                    )
                                || []
                            }
                        />

                    </div>

                    <TablaReporte
                        titulo="Detalle de ventas"
                        subtitulo={
                            `${datos.detalle?.length || 0} registros`
                        }
                    >

                        <table className="tabla">

                            <thead>

                                <tr>
                                    <th>Venta</th>
                                    <th>Fecha</th>
                                    <th>Método</th>
                                    <th>Productos</th>
                                    <th>Total</th>
                                </tr>

                            </thead>

                            <tbody>

                                {datos.detalle?.map(
                                    (item) => (

                                        <tr
                                            key={
                                                item.id
                                            }
                                        >

                                            <td>
                                                #{item.id}
                                            </td>

                                            <td>
                                                {
                                                    fechaHora(
                                                        item.fecha
                                                    )
                                                }
                                            </td>

                                            <td>
                                                {
                                                    item.metodoPago
                                                }
                                            </td>

                                            <td>
                                                {
                                                    item.cantidadProductos
                                                }
                                            </td>

                                            <td>

                                                <strong>
                                                    {
                                                        dinero(
                                                            item.total
                                                        )
                                                    }
                                                </strong>

                                            </td>

                                        </tr>
                                    )
                                )}

                            </tbody>

                        </table>

                    </TablaReporte>

                </>
            );
        };

    /* =====================================================
       MEMBRESÍAS
    ===================================================== */

    const renderMembresias =
        () => {

            if (!datos) {

                return null;
            }

            return (

                <>

                    <div className="report-kpi-grid">

                        <Kpi
                            titulo="Contratadas"
                            valor={
                                datos.contratadas
                            }
                        />

                        <Kpi
                            titulo="Ingresos"
                            valor={
                                dinero(
                                    datos.ingresos
                                )
                            }
                        />

                        <Kpi
                            titulo="Vigentes"
                            valor={
                                datos.vigentes
                            }
                        />

                        <Kpi
                            titulo="Por vencer"
                            valor={
                                datos.porVencer
                            }
                            subtitulo="Próximos 7 días"
                        />

                        <Kpi
                            titulo="Vencidas"
                            valor={
                                datos.vencidas
                            }
                        />

                    </div>

                    <div className="report-two-columns">

                        <GraficaBarras
                            titulo="Contrataciones por membresía"
                            subtitulo="Cantidad de contrataciones de cada plan."
                            filas={
                                datos.planes
                                    ?.map(
                                        (item) => ({
                                            nombre:
                                                item.nombre,

                                            valor:
                                                item.contrataciones,
                                        })
                                    )
                                || []
                            }
                        />

                        <GraficaBarras
                            titulo="Estado de membresías"
                            subtitulo="Distribución general."
                            filas={[
                                {
                                    nombre:
                                        "Vigentes",

                                    valor:
                                        datos.vigentes,
                                },
                                {
                                    nombre:
                                        "Por vencer",

                                    valor:
                                        datos.porVencer,
                                },
                                {
                                    nombre:
                                        "Vencidas",

                                    valor:
                                        datos.vencidas,
                                },
                            ]}
                        />

                    </div>

                    <div className="report-two-columns">

                        <GraficaBarras
                            titulo="Origen del acceso Gym"
                            subtitulo="Acceso directo o incluido en otro servicio."
                            filas={
                                datos.origenGym
                                    ?.map(
                                        (item) => ({
                                            nombre:
                                                item.origen,

                                            valor:
                                                item.clientes,
                                        })
                                    )
                                || []
                            }
                        />

                        <section className="card">

                            <div className="section-heading">

                                <div>

                                    <h2>
                                        Ingresos por plan
                                    </h2>

                                    <p>
                                        Contrataciones e ingreso
                                        generado.
                                    </p>

                                </div>

                            </div>

                            <div
                                className="report-ranking"
                                style={
                                    ESTILO_SCROLL_CARD
                                }
                            >

                                {datos.planes?.map(
                                    (item) => (

                                        <div
                                            key={
                                                item.nombre
                                            }
                                        >

                                            <span>
                                                {
                                                    item.nombre
                                                }
                                            </span>

                                            <strong>
                                                {
                                                    item.contrataciones
                                                }
                                            </strong>

                                            <small>
                                                {
                                                    dinero(
                                                        item.ingresos
                                                    )
                                                }
                                            </small>

                                        </div>
                                    )
                                )}

                            </div>

                        </section>

                    </div>

                    <TablaReporte
                        titulo="Contrataciones"
                        subtitulo={
                            `${datos.detalle?.length || 0} registros`
                        }
                    >

                        <table className="tabla">

                            <thead>

                                <tr>
                                    <th>Cliente</th>
                                    <th>Plan</th>
                                    <th>Inicio</th>
                                    <th>Fin</th>
                                    <th>Pagado</th>
                                    <th>Estado</th>
                                </tr>

                            </thead>

                            <tbody>

                                {datos.detalle?.map(
                                    (item) => (

                                        <tr
                                            key={
                                                item.id
                                            }
                                        >

                                            <td>

                                                <strong>
                                                    {
                                                        item.cliente
                                                    }
                                                </strong>

                                            </td>

                                            <td>
                                                {
                                                    item.membresia
                                                }
                                            </td>

                                            <td>
                                                {
                                                    item.fechaInicio
                                                }
                                            </td>

                                            <td>
                                                {
                                                    item.fechaFin
                                                }
                                            </td>

                                            <td>
                                                {
                                                    dinero(
                                                        item.precioPagado
                                                    )
                                                }
                                            </td>

                                            <td>

                                                <span
                                                    className={
                                                        item.estado
                                                        === "VIGENTE"
                                                            ? "badge badge-vigente"
                                                            : item.estado
                                                            === "PENDIENTE"
                                                                ? "badge badge-pendiente"
                                                                : "badge badge-vencida"
                                                    }
                                                >
                                                    {
                                                        item.estado
                                                    }
                                                </span>

                                            </td>

                                        </tr>
                                    )
                                )}

                            </tbody>

                        </table>

                    </TablaReporte>

                </>
            );
        };

    /* =====================================================
       CLASES
    ===================================================== */

    const renderClases =
        () => {

            if (!datos) {

                return null;
            }

            return (

                <>

                    <div className="report-subfilters">

                        <div className="filter-pills">

                            <button
                                type="button"
                                className={
                                    tipoClase === ""
                                        ? "active"
                                        : ""
                                }
                                onClick={() =>
                                    setTipoClase("")
                                }
                            >
                                Todas
                            </button>

                            <button
                                type="button"
                                className={
                                    tipoClase
                                    === "INDOOR"
                                        ? "active"
                                        : ""
                                }
                                onClick={() =>
                                    setTipoClase(
                                        "INDOOR"
                                    )
                                }
                            >
                                Indoor
                            </button>

                            <button
                                type="button"
                                className={
                                    tipoClase
                                    === "BARRE"
                                        ? "active"
                                        : ""
                                }
                                onClick={() =>
                                    setTipoClase(
                                        "BARRE"
                                    )
                                }
                            >
                                Barre
                            </button>

                        </div>

                    </div>

                    <div className="report-kpi-grid">

                        <Kpi
                            titulo="Reservaciones"
                            valor={
                                datos.reservaciones
                            }
                        />

                        <Kpi
                            titulo="Sesiones programadas"
                            valor={
                                datos.sesionesProgramadas
                            }
                        />

                        <Kpi
                            titulo="Sesiones canceladas"
                            valor={
                                datos.sesionesCanceladas
                            }
                        />

                        <Kpi
                            titulo="Ocupación"
                            valor={
                                porcentaje(
                                    datos.ocupacionPromedio
                                )
                            }
                        />

                        <Kpi
                            titulo="Clientes atendidos"
                            valor={
                                datos.clientesAtendidos
                            }
                        />

                    </div>

                    <div className="report-two-columns">

                        <GraficaBarras
                            titulo="Reservaciones por grupo"
                            filas={
                                datos.grupos
                                    ?.map(
                                        (item) => ({
                                            nombre:
                                                item.nombre,

                                            valor:
                                                item.reservaciones,
                                        })
                                    )
                                || []
                            }
                        />

                        <GraficaBarras
                            titulo="Actividad por instructor"
                            filas={
                                datos.instructores
                                    ?.map(
                                        (item) => ({
                                            nombre:
                                                item.nombre,

                                            valor:
                                                item.reservaciones,
                                        })
                                    )
                                || []
                            }
                        />

                    </div>

                    <div className="report-two-columns">

                        <section className="card">

                            <div className="section-heading">

                                <div>

                                    <h2>
                                        Grupos
                                    </h2>

                                </div>

                            </div>

                            <div
                                className="report-ranking"
                                style={
                                    ESTILO_SCROLL_CARD
                                }
                            >

                                {datos.grupos?.map(
                                    (item) => (

                                        <div
                                            key={
                                                item.id
                                            }
                                        >

                                            <span>
                                                {
                                                    item.nombre
                                                }
                                            </span>

                                            <strong>
                                                {
                                                    porcentaje(
                                                        item.ocupacion
                                                    )
                                                }
                                            </strong>

                                            <small>
                                                {
                                                    item.reservaciones
                                                }{" "}
                                                reservaciones
                                            </small>

                                        </div>
                                    )
                                )}

                            </div>

                        </section>

                        <section className="card">

                            <div className="section-heading">

                                <div>

                                    <h2>
                                        Instructores
                                    </h2>

                                </div>

                            </div>

                            <div
                                className="report-ranking"
                                style={
                                    ESTILO_SCROLL_CARD
                                }
                            >

                                {datos.instructores?.map(
                                    (item) => (

                                        <div
                                            key={
                                                item.id
                                            }
                                        >

                                            <span>
                                                {
                                                    item.nombre
                                                }
                                            </span>

                                            <strong>
                                                {
                                                    item.sesiones
                                                }
                                            </strong>

                                            <small>
                                                {
                                                    item.reservaciones
                                                }{" "}
                                                reservaciones
                                            </small>

                                        </div>
                                    )
                                )}

                            </div>

                        </section>

                    </div>

                    <TablaReporte
                        titulo="Sesiones"
                        subtitulo={
                            `${datos.sesiones?.length || 0} registros`
                        }
                    >

                        <table className="tabla">

                            <thead>

                                <tr>
                                    <th>Fecha</th>
                                    <th>Servicio</th>
                                    <th>Grupo</th>
                                    <th>Instructor</th>
                                    <th>Horario</th>
                                    <th>Ocupación</th>
                                    <th>Estado</th>
                                </tr>

                            </thead>

                            <tbody>

                                {datos.sesiones?.map(
                                    (item) => (

                                        <tr
                                            key={
                                                item.id
                                            }
                                        >

                                            <td>
                                                {
                                                    item.fecha
                                                }
                                            </td>

                                            <td>
                                                {
                                                    item.servicio
                                                }
                                            </td>

                                            <td>

                                                <strong>
                                                    {
                                                        item.grupo
                                                    }
                                                </strong>

                                            </td>

                                            <td>
                                                {
                                                    item.instructor
                                                }
                                            </td>

                                            <td>

                                                {
                                                    item.horaInicio
                                                        ?.substring(
                                                            0,
                                                            5
                                                        )
                                                }

                                                {" - "}

                                                {
                                                    item.horaFin
                                                        ?.substring(
                                                            0,
                                                            5
                                                        )
                                                }

                                            </td>

                                            <td>
                                                {
                                                    item.reservaciones
                                                }
                                                /
                                                {
                                                    item.cupo
                                                }
                                            </td>

                                            <td>

                                                <span
                                                    className={
                                                        item.estado
                                                        === "PROGRAMADA"
                                                            ? "badge badge-vigente"
                                                            : "badge badge-vencida"
                                                    }
                                                >
                                                    {
                                                        item.estado
                                                    }
                                                </span>

                                            </td>

                                        </tr>
                                    )
                                )}

                            </tbody>

                        </table>

                    </TablaReporte>

                </>
            );
        };

    /* =====================================================
       PÁDEL
    ===================================================== */

    const renderPadel =
        () => {

            if (!datos) {

                return null;
            }

            return (

                <>

                    <div className="report-kpi-grid">

                        <Kpi
                            titulo="Reservaciones"
                            valor={
                                datos.reservaciones
                            }
                        />

                        <Kpi
                            titulo="Horas reservadas"
                            valor={
                                datos.horasReservadas
                            }
                        />

                        <Kpi
                            titulo="Ingreso cancha"
                            valor={
                                dinero(
                                    datos.ingresosCancha
                                )
                            }
                        />

                        <Kpi
                            titulo="Ingresos extras"
                            valor={
                                dinero(
                                    datos.ingresosExtras
                                )
                            }
                        />

                        <Kpi
                            titulo="Ingreso total"
                            valor={
                                dinero(
                                    datos.ingresosTotales
                                )
                            }
                        />

                        <Kpi
                            titulo="Canceladas"
                            valor={
                                datos.reservacionesCanceladas
                            }
                        />

                    </div>

                    <div className="report-two-columns">

                        <GraficaBarras
                            titulo="Horas por cancha"
                            filas={
                                datos.canchas
                                    ?.map(
                                        (item) => ({
                                            nombre:
                                                item.nombre,

                                            valor:
                                                item.horas,
                                        })
                                    )
                                || []
                            }
                        />

                        <GraficaBarras
                            titulo="Ingresos por cancha"
                            formatoValor={
                                dinero
                            }
                            filas={
                                datos.canchas
                                    ?.map(
                                        (item) => ({
                                            nombre:
                                                item.nombre,

                                            valor:
                                                item.ingresos,
                                        })
                                    )
                                || []
                            }
                        />

                    </div>

                    <section className="card">

                        <div className="section-heading">

                            <div>

                                <h2>
                                    Equipo adicional
                                </h2>

                            </div>

                        </div>

                        <div className="report-ranking">

                            <div>

                                <span>
                                    Palas rentadas
                                </span>

                                <strong>
                                    {
                                        datos.palasRentadas
                                    }
                                </strong>

                            </div>

                            <div>

                                <span>
                                    Paquetes de pelotas
                                </span>

                                <strong>
                                    {
                                        datos.paquetesPelotas
                                    }
                                </strong>

                            </div>

                        </div>

                    </section>

                    <TablaReporte
                        titulo="Reservaciones de Pádel"
                        subtitulo={
                            `${datos.detalle?.length || 0} registros`
                        }
                    >

                        <table className="tabla">

                            <thead>

                                <tr>
                                    <th>Fecha</th>
                                    <th>Cliente</th>
                                    <th>Cancha</th>
                                    <th>Horario</th>
                                    <th>Horas</th>
                                    <th>Total</th>
                                    <th>Estado</th>
                                </tr>

                            </thead>

                            <tbody>

                                {datos.detalle?.map(
                                    (item) => (

                                        <tr
                                            key={
                                                item.id
                                            }
                                        >

                                            <td>
                                                {
                                                    item.fecha
                                                }
                                            </td>

                                            <td>

                                                <strong>
                                                    {
                                                        item.cliente
                                                    }
                                                </strong>

                                            </td>

                                            <td>
                                                {
                                                    item.cancha
                                                }
                                            </td>

                                            <td>

                                                {
                                                    item.horaInicio
                                                        ?.substring(
                                                            0,
                                                            5
                                                        )
                                                }

                                                {" - "}

                                                {
                                                    item.horaFin
                                                        ?.substring(
                                                            0,
                                                            5
                                                        )
                                                }

                                            </td>

                                            <td>
                                                {
                                                    item.horas
                                                }
                                            </td>

                                            <td>
                                                {
                                                    dinero(
                                                        item.total
                                                    )
                                                }
                                            </td>

                                            <td>

                                                <span
                                                    className={
                                                        item.estado
                                                        === "RESERVADA"
                                                            ? "badge badge-vigente"
                                                            : "badge badge-vencida"
                                                    }
                                                >
                                                    {
                                                        item.estado
                                                    }
                                                </span>

                                            </td>

                                        </tr>
                                    )
                                )}

                            </tbody>

                        </table>

                    </TablaReporte>

                </>
            );
        };

    /* =====================================================
       CLIENTES
    ===================================================== */

    const renderClientes =
        () => {

            if (!datos) {

                return null;
            }

            return (

                <>

                    <div className="report-kpi-grid">

                        <Kpi
                            titulo="Clientes activos"
                            valor={
                                datos.clientesActivos
                            }
                        />

                        <Kpi
                            titulo="Con Gym"
                            valor={
                                datos.conGym
                            }
                        />

                        <Kpi
                            titulo="Con Indoor"
                            valor={
                                datos.conIndoor
                            }
                        />

                        <Kpi
                            titulo="Con Barre"
                            valor={
                                datos.conBarre
                            }
                        />

                        <Kpi
                            titulo="Sin servicio"
                            valor={
                                datos.sinServicioActivo
                            }
                        />

                        <Kpi
                            titulo="Varios servicios"
                            valor={
                                datos.conMasDeUnServicio
                            }
                        />

                    </div>

                    <GraficaBarras
                        titulo="Clientes por servicio"
                        subtitulo="Distribución del estado actual de servicios."
                        filas={[
                            {
                                nombre:
                                    "Gym",

                                valor:
                                    datos.conGym,
                            },
                            {
                                nombre:
                                    "Indoor Cycling",

                                valor:
                                    datos.conIndoor,
                            },
                            {
                                nombre:
                                    "Barre",

                                valor:
                                    datos.conBarre,
                            },
                            {
                                nombre:
                                    "Sin servicio",

                                valor:
                                    datos.sinServicioActivo,
                            },
                            {
                                nombre:
                                    "Varios servicios",

                                valor:
                                    datos.conMasDeUnServicio,
                            },
                        ]}
                    />

                    <section className="card table-card">

                        <div className="reservation-table-header">

                            <div>

                                <h2>
                                    Estado de servicios
                                </h2>

                                <p>
                                    Busca clientes y consulta
                                    sus servicios.
                                </p>

                            </div>

                            <div className="reservation-count">

                                {
                                    clientesFiltrados.length
                                }
                                {" "}
                                resultados

                            </div>

                        </div>

                        <div
                            className="toolbar"
                            style={{
                                padding:
                                    "16px 20px 0",
                            }}
                        >

                            <div className="search-box">

                                <Search
                                    size={17}
                                />

                                <input
                                    type="text"
                                    placeholder="Buscar por nombre, teléfono o correo..."
                                    value={
                                        busquedaCliente
                                    }
                                    onChange={
                                        (event) =>
                                            setBusquedaCliente(
                                                event.target.value
                                            )
                                    }
                                />

                            </div>

                            <div className="filter-pills">

                                <button
                                    type="button"
                                    className={
                                        filtroServicioCliente
                                        === "TODOS"
                                            ? "active"
                                            : ""
                                    }
                                    onClick={() =>
                                        setFiltroServicioCliente(
                                            "TODOS"
                                        )
                                    }
                                >
                                    Todos
                                </button>

                                <button
                                    type="button"
                                    className={
                                        filtroServicioCliente
                                        === "GYM"
                                            ? "active"
                                            : ""
                                    }
                                    onClick={() =>
                                        setFiltroServicioCliente(
                                            "GYM"
                                        )
                                    }
                                >
                                    Gym
                                </button>

                                <button
                                    type="button"
                                    className={
                                        filtroServicioCliente
                                        === "INDOOR"
                                            ? "active"
                                            : ""
                                    }
                                    onClick={() =>
                                        setFiltroServicioCliente(
                                            "INDOOR"
                                        )
                                    }
                                >
                                    Indoor
                                </button>

                                <button
                                    type="button"
                                    className={
                                        filtroServicioCliente
                                        === "BARRE"
                                            ? "active"
                                            : ""
                                    }
                                    onClick={() =>
                                        setFiltroServicioCliente(
                                            "BARRE"
                                        )
                                    }
                                >
                                    Barre
                                </button>

                                <button
                                    type="button"
                                    className={
                                        filtroServicioCliente
                                        === "SIN_SERVICIO"
                                            ? "active"
                                            : ""
                                    }
                                    onClick={() =>
                                        setFiltroServicioCliente(
                                            "SIN_SERVICIO"
                                        )
                                    }
                                >
                                    Sin servicio
                                </button>

                            </div>

                        </div>

                        {clientesFiltrados.length
                            === 0 ? (

                            <div className="empty-state compact">

                                <Search
                                    size={30}
                                />

                                <h3>
                                    Sin resultados
                                </h3>

                                <p>
                                    No hay clientes que coincidan
                                    con la búsqueda.
                                </p>

                            </div>

                        ) : (

                            <div
                                className="table-responsive"
                                style={
                                    ESTILO_SCROLL_TABLA
                                }
                            >

                                <table className="tabla">

                                    <thead>

                                        <tr>
                                            <th>Cliente</th>
                                            <th>Teléfono</th>
                                            <th>Correo</th>
                                            <th>Gym</th>
                                            <th>Indoor</th>
                                            <th>Barre</th>
                                            <th>Servicios</th>
                                        </tr>

                                    </thead>

                                    <tbody>

                                        {clientesFiltrados.map(
                                            (item) => (

                                                <tr
                                                    key={
                                                        item.id
                                                    }
                                                >

                                                    <td>

                                                        <strong>
                                                            {
                                                                item.nombre
                                                            }
                                                        </strong>

                                                    </td>

                                                    <td>
                                                        {
                                                            item.telefono
                                                            || "—"
                                                        }
                                                    </td>

                                                    <td>
                                                        {
                                                            item.correo
                                                            || "—"
                                                        }
                                                    </td>

                                                    <td>

                                                        <span
                                                            className={
                                                                item.gym
                                                                    ? "report-service-yes"
                                                                    : "report-service-no"
                                                            }
                                                        >
                                                            {
                                                                item.gym
                                                                    ? "Sí"
                                                                    : "No"
                                                            }
                                                        </span>

                                                    </td>

                                                    <td>

                                                        <span
                                                            className={
                                                                item.indoor
                                                                    ? "report-service-yes"
                                                                    : "report-service-no"
                                                            }
                                                        >
                                                            {
                                                                item.indoor
                                                                    ? "Sí"
                                                                    : "No"
                                                            }
                                                        </span>

                                                    </td>

                                                    <td>

                                                        <span
                                                            className={
                                                                item.barre
                                                                    ? "report-service-yes"
                                                                    : "report-service-no"
                                                            }
                                                        >
                                                            {
                                                                item.barre
                                                                    ? "Sí"
                                                                    : "No"
                                                            }
                                                        </span>

                                                    </td>

                                                    <td>
                                                        {
                                                            item.serviciosActivos
                                                        }
                                                    </td>

                                                </tr>
                                            )
                                        )}

                                    </tbody>

                                </table>

                            </div>
                        )}

                    </section>

                </>
            );
        };

    /* =====================================================
       CONTENIDO
    ===================================================== */

    const renderContenido =
        () => {

            if (
                cargando
            ) {

                return (

                    <div className="report-loading">

                        <div className="report-loading-dot" />

                        Generando reporte...

                    </div>
                );
            }

            if (!datos) {

                return (

                    <div className="empty-state">

                        <FileText
                            size={34}
                        />

                        <h3>
                            Sin información
                        </h3>

                        <p>
                            No fue posible obtener información
                            para este reporte.
                        </p>

                    </div>
                );
            }

            if (
                area === "RESUMEN"
            ) {

                return renderResumen();
            }

            if (
                area === "VENTAS"
            ) {

                return renderVentas();
            }

            if (
                area === "MEMBRESIAS"
            ) {

                return renderMembresias();
            }

            if (
                area === "RESERVACIONES"
            ) {

                return subareaReservaciones
                === "CLASES"
                    ? renderClases()
                    : renderPadel();
            }

            return renderClientes();
        };

    /* =====================================================
       RENDER
    ===================================================== */

    return (

        <div className="page">

            <div className="page-header">

                <div>

                    <span className="page-eyebrow">
                        INFORMACIÓN
                    </span>

                    <h1>
                        Centro de reportes
                    </h1>

                    <p>
                        Consulta resultados operativos,
                        ventas, membresías, reservaciones
                        y clientes.
                    </p>

                </div>

                <div className="page-header-actions">

                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={
                            exportarPdf
                        }
                        disabled={
                            !datos
                            || cargando
                        }
                    >

                        <FileText
                            size={17}
                        />

                        PDF

                    </button>

                    <button
                        type="button"
                        className="btn-secondary"
                        onClick={
                            exportarExcel
                        }
                        disabled={
                            !datos
                            || cargando
                        }
                    >

                        <FileSpreadsheet
                            size={17}
                        />

                        Excel

                    </button>

                </div>

            </div>

            {error && (

                <div className="alert alert-error">
                    {error}
                </div>
            )}

            {/* =================================================
                PERIODO
                CLIENTES NO UTILIZA FILTRO DE FECHA
            ================================================== */}

            {area !== "CLIENTES"
                && (

                <section className="report-period">

                    <div className="filter-pills">

                        <button
                            type="button"
                            className={
                                periodo === "HOY"
                                    ? "active"
                                    : ""
                            }
                            onClick={() =>
                                aplicarPeriodo(
                                    "HOY"
                                )
                            }
                        >
                            Hoy
                        </button>

                        <button
                            type="button"
                            className={
                                periodo === "7DIAS"
                                    ? "active"
                                    : ""
                            }
                            onClick={() =>
                                aplicarPeriodo(
                                    "7DIAS"
                                )
                            }
                        >
                            7 días
                        </button>

                        <button
                            type="button"
                            className={
                                periodo === "MES"
                                    ? "active"
                                    : ""
                            }
                            onClick={() =>
                                aplicarPeriodo(
                                    "MES"
                                )
                            }
                        >
                            Este mes
                        </button>

                        <button
                            type="button"
                            className={
                                periodo
                                === "PERSONALIZADO"
                                    ? "active"
                                    : ""
                            }
                            onClick={() =>
                                aplicarPeriodo(
                                    "PERSONALIZADO"
                                )
                            }
                        >
                            Personalizado
                        </button>

                    </div>

                    {periodo
                        === "PERSONALIZADO"
                        && (

                        <div className="report-date-range">

                            <input
                                type="date"
                                value={
                                    inicio
                                }
                                max={
                                    fin
                                }
                                onChange={
                                    (event) =>
                                        setInicio(
                                            event.target.value
                                        )
                                }
                            />

                            <span>
                                a
                            </span>

                            <input
                                type="date"
                                value={
                                    fin
                                }
                                min={
                                    inicio
                                }
                                onChange={
                                    (event) =>
                                        setFin(
                                            event.target.value
                                        )
                                }
                            />

                        </div>
                    )}

                </section>
            )}

            {/* =================================================
                MÓDULOS
            ================================================== */}

            <div className="report-area-tabs">

                <button
                    type="button"
                    className={
                        area === "RESUMEN"
                            ? "active"
                            : ""
                    }
                    onClick={() =>
                        setArea(
                            "RESUMEN"
                        )
                    }
                >

                    <LayoutDashboard
                        size={17}
                    />

                    Resumen

                </button>

                <button
                    type="button"
                    className={
                        area === "VENTAS"
                            ? "active"
                            : ""
                    }
                    onClick={() =>
                        setArea(
                            "VENTAS"
                        )
                    }
                >

                    <ShoppingCart
                        size={17}
                    />

                    Ventas

                </button>

                <button
                    type="button"
                    className={
                        area === "MEMBRESIAS"
                            ? "active"
                            : ""
                    }
                    onClick={() =>
                        setArea(
                            "MEMBRESIAS"
                        )
                    }
                >

                    <CreditCard
                        size={17}
                    />

                    Membresías

                </button>

                <button
                    type="button"
                    className={
                        area === "RESERVACIONES"
                            ? "active"
                            : ""
                    }
                    onClick={() =>
                        setArea(
                            "RESERVACIONES"
                        )
                    }
                >

                    <CalendarDays
                        size={17}
                    />

                    Reservaciones

                </button>

                <button
                    type="button"
                    className={
                        area === "CLIENTES"
                            ? "active"
                            : ""
                    }
                    onClick={() =>
                        setArea(
                            "CLIENTES"
                        )
                    }
                >

                    <Users
                        size={17}
                    />

                    Clientes

                </button>

            </div>

            {/* =================================================
                RESERVACIONES
            ================================================== */}

            {area === "RESERVACIONES"
                && (

                <div className="report-reservation-tabs">

                    <button
                        type="button"
                        className={
                            subareaReservaciones
                            === "CLASES"
                                ? "active"
                                : ""
                        }
                        onClick={() =>
                            setSubareaReservaciones(
                                "CLASES"
                            )
                        }
                    >

                        <Dumbbell
                            size={16}
                        />

                        Clases

                    </button>

                    <button
                        type="button"
                        className={
                            subareaReservaciones
                            === "PADEL"
                                ? "active"
                                : ""
                        }
                        onClick={() =>
                            setSubareaReservaciones(
                                "PADEL"
                            )
                        }
                    >

                        <CalendarDays
                            size={16}
                        />

                        Pádel

                    </button>

                </div>
            )}

            {renderContenido()}

        </div>
    );
}

export default Reportes;