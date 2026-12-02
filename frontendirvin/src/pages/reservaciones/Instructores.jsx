import {
    Camera,
    Dumbbell,
    Edit3,
    Plus,
    Printer,
    Search,
    Trash2,
    UserRound,
    X,
} from "lucide-react";

import {
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import BackButton
    from "../../components/BackButton";

import {
    actualizarInstructor,
    crearInstructor,
    eliminarInstructor,
    guardarFotoInstructor,
    obtenerFotoInstructorUrl,
    obtenerInstructores,
} from "../../service/instructorService";

/* =========================================================
   LADAS
========================================================= */

const LADAS = [
    {
        codigo: "+52",
        pais: "México",
        bandera: "🇲🇽",
    },
    {
        codigo: "+1",
        pais: "Estados Unidos / Canadá",
        bandera: "🇺🇸",
    },
    {
        codigo: "+502",
        pais: "Guatemala",
        bandera: "🇬🇹",
    },
    {
        codigo: "+503",
        pais: "El Salvador",
        bandera: "🇸🇻",
    },
    {
        codigo: "+504",
        pais: "Honduras",
        bandera: "🇭🇳",
    },
    {
        codigo: "+505",
        pais: "Nicaragua",
        bandera: "🇳🇮",
    },
    {
        codigo: "+506",
        pais: "Costa Rica",
        bandera: "🇨🇷",
    },
    {
        codigo: "+507",
        pais: "Panamá",
        bandera: "🇵🇦",
    },
];

const FORM_INICIAL = {
    nombre: "",
    apellidos: "",
    lada: "+52",
    telefono: "",
    especialidades: [],
};

function Instructores() {

    /* =====================================================
       STATE
    ===================================================== */

    const [
        instructores,
        setInstructores,
    ] = useState([]);

    const [
        busqueda,
        setBusqueda,
    ] = useState("");

    const [
        mostrarFormulario,
        setMostrarFormulario,
    ] = useState(false);

    const [
        editandoId,
        setEditandoId,
    ] = useState(null);

    const [
        form,
        setForm,
    ] = useState(
        FORM_INICIAL
    );

    const [
        foto,
        setFoto,
    ] = useState(null);

    const [
        fotoPreview,
        setFotoPreview,
    ] = useState(null);

    const [
        fotoVersion,
        setFotoVersion,
    ] = useState(
        Date.now()
    );

    const [
        cargando,
        setCargando,
    ] = useState(false);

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

    const fileInputRef =
        useRef(null);

    /* =====================================================
       CARGAR
    ===================================================== */

    const cargar =
        async () => {

            try {

                setCargando(true);

                const datos =
                    await obtenerInstructores();

                setInstructores(
                    datos
                );

                setError("");

            } catch (err) {

                console.error(
                    "Error cargando instructores:",
                    err
                );

                setError(
                    err.response?.data?.mensaje
                    || err.response?.data?.message
                    || "No se pudieron cargar los instructores."
                );

            } finally {

                setCargando(false);
            }
        };

    useEffect(() => {

        cargar();

    }, []);

    /* =====================================================
       BUSQUEDA
    ===================================================== */

    const instructoresFiltrados =
        useMemo(() => {

            const texto =
                busqueda
                    .trim()
                    .toLowerCase();

            if (!texto) {

                return instructores;
            }

            return instructores.filter(
                (instructor) => {

                    const nombreCompleto =
                        `${
                            instructor.nombre
                            || ""
                        } ${
                            instructor.apellidos
                            || ""
                        }`
                            .toLowerCase();

                    const telefono =
                        (
                            instructor.telefono
                            || ""
                        ).toLowerCase();

                    const especialidades =
                        (
                            instructor.especialidades
                            || []
                        )
                            .join(" ")
                            .toLowerCase();

                    return (
                        nombreCompleto
                            .includes(texto)
                        ||
                        telefono
                            .includes(texto)
                        ||
                        especialidades
                            .includes(texto)
                    );
                }
            );

        }, [
            instructores,
            busqueda,
        ]);

    /* =====================================================
       TELEFONO
    ===================================================== */

    const separarTelefono =
        (telefonoCompleto) => {

            if (!telefonoCompleto) {

                return {
                    lada: "+52",
                    telefono: "",
                };
            }

            const limpio =
                telefonoCompleto
                    .trim();

            const ladaEncontrada =
                [...LADAS]
                    .sort(
                        (a, b) =>
                            b.codigo.length
                            - a.codigo.length
                    )
                    .find(
                        (item) =>
                            limpio.startsWith(
                                item.codigo
                            )
                    );

            if (!ladaEncontrada) {

                return {
                    lada: "+52",
                    telefono:
                        limpio.replace(
                            /\D/g,
                            ""
                        ),
                };
            }

            return {
                lada:
                    ladaEncontrada.codigo,

                telefono:
                    limpio
                        .substring(
                            ladaEncontrada
                                .codigo
                                .length
                        )
                        .replace(
                            /\D/g,
                            ""
                        ),
            };
        };

    const telefonoCompleto =
        () => {

            const numero =
                form.telefono
                    .replace(
                        /\D/g,
                        ""
                    );

            if (!numero) {

                return "";
            }

            return `${form.lada} ${numero}`;
        };

    /* =====================================================
       ESPECIALIDADES
    ===================================================== */

    const toggleEspecialidad =
        (tipo) => {

            setForm(
                (actual) => {

                    const existe =
                        actual
                            .especialidades
                            .includes(
                                tipo
                            );

                    return {
                        ...actual,

                        especialidades:
                            existe
                                ? actual
                                    .especialidades
                                    .filter(
                                        (item) =>
                                            item
                                            !== tipo
                                    )
                                : [
                                    ...actual
                                        .especialidades,
                                    tipo,
                                ],
                    };
                }
            );
        };

    /* =====================================================
       NUEVO
    ===================================================== */

    const nuevo =
        () => {

            setEditandoId(null);

            setForm(
                FORM_INICIAL
            );

            setFoto(null);

            setFotoPreview(null);

            setError("");

            setMensaje("");

            setMostrarFormulario(
                true
            );
        };

    /* =====================================================
       EDITAR
    ===================================================== */

    const editar =
        (instructor) => {

            const telefono =
                separarTelefono(
                    instructor.telefono
                );

            setEditandoId(
                instructor.id
            );

            setForm({
                nombre:
                    instructor.nombre
                    || "",

                apellidos:
                    instructor.apellidos
                    || "",

                lada:
                    telefono.lada,

                telefono:
                    telefono.telefono,

                especialidades:
                    instructor.especialidades
                    || [],
            });

            setFoto(null);

            setFotoPreview(
                obtenerFotoInstructorUrl(
                    instructor.id,
                    fotoVersion
                )
            );

            setError("");

            setMensaje("");

            setMostrarFormulario(
                true
            );

            window.scrollTo({
                top: 0,
                behavior: "smooth",
            });
        };

    /* =====================================================
       FOTO
    ===================================================== */

    const seleccionarFoto =
        (event) => {

            const archivo =
                event.target.files?.[0];

            if (!archivo) {

                return;
            }

            if (
                !archivo.type
                    .startsWith(
                        "image/"
                    )
            ) {

                setError(
                    "Selecciona una imagen válida."
                );

                return;
            }

            setFoto(
                archivo
            );

            setFotoPreview(
                URL.createObjectURL(
                    archivo
                )
            );
        };

    /* =====================================================
       GUARDAR
    ===================================================== */

    const guardar =
        async (event) => {

            event.preventDefault();

            if (
                !form.nombre.trim()
            ) {

                setError(
                    "El nombre es obligatorio."
                );

                return;
            }

            if (
                !form.apellidos.trim()
            ) {

                setError(
                    "Los apellidos son obligatorios."
                );

                return;
            }

            if (
                form.especialidades
                    .length
                === 0
            ) {

                setError(
                    "Selecciona al menos una especialidad."
                );

                return;
            }

            const numero =
                form.telefono
                    .replace(
                        /\D/g,
                        ""
                    );

            if (
                numero
                &&
                numero.length < 7
            ) {

                setError(
                    "El número telefónico no parece válido."
                );

                return;
            }

            try {

                setGuardando(true);

                setError("");

                const datos = {
                    nombre:
                        form.nombre.trim(),

                    apellidos:
                        form.apellidos.trim(),

                    telefono:
                        telefonoCompleto(),

                    especialidades:
                        form.especialidades,
                };

                let instructor;

                if (editandoId) {

                    instructor =
                        await actualizarInstructor(
                            editandoId,
                            datos
                        );

                } else {

                    instructor =
                        await crearInstructor(
                            datos
                        );
                }

                const id =
                    instructor?.id
                    || editandoId;

                if (
                    foto
                    &&
                    id
                ) {

                    await guardarFotoInstructor(
                        id,
                        foto
                    );
                }

                setFotoVersion(
                    Date.now()
                );

                setMensaje(
                    editandoId
                        ? "Instructor actualizado correctamente."
                        : "Instructor registrado correctamente."
                );

                setMostrarFormulario(
                    false
                );

                setEditandoId(null);

                setForm(
                    FORM_INICIAL
                );

                setFoto(null);

                setFotoPreview(null);

                await cargar();

            } catch (err) {

                console.error(
                    "Error guardando instructor:",
                    err
                );

                setError(
                    err.response?.data?.mensaje
                    || err.response?.data?.message
                    || "No se pudo guardar el instructor."
                );

            } finally {

                setGuardando(false);
            }
        };

    /* =====================================================
       ELIMINAR
    ===================================================== */

    const eliminar =
        async (instructor) => {

            const nombre =
                `${instructor.nombre} ${instructor.apellidos}`;

            if (
                !window.confirm(
                    `¿Dar de baja a ${nombre}?`
                )
            ) {

                return;
            }

            try {

                await eliminarInstructor(
                    instructor.id
                );

                setMensaje(
                    "Instructor dado de baja correctamente."
                );

                setError("");

                await cargar();

            } catch (err) {

                setError(
                    err.response?.data?.mensaje
                    || err.response?.data?.message
                    || "No se pudo dar de baja al instructor."
                );
            }
        };

    /* =====================================================
       NOMBRE SERVICIO
    ===================================================== */

    const nombreServicio =
        (tipo) => {

            if (
                tipo === "INDOOR"
            ) {

                return "Indoor Cycling";
            }

            if (
                tipo === "BARRE"
            ) {

                return "Barre";
            }

            return tipo;
        };

    /* =====================================================
       IMPRIMIR CREDENCIAL
    ===================================================== */

    const imprimirCredencial =
        (instructor) => {

            const nombre =
                `${
                    instructor.nombre
                } ${
                    instructor.apellidos
                }`;

            const especialidades =
                (
                    instructor.especialidades
                    || []
                )
                    .map(
                        nombreServicio
                    )
                    .join(" · ");

            const fotoUrl =
                obtenerFotoInstructorUrl(
                    instructor.id,
                    fotoVersion
                );

            const ventana =
                window.open(
                    "",
                    "_blank",
                    "width=950,height=700"
                );

            if (!ventana) {

                setError(
                    "El navegador bloqueó la ventana de impresión."
                );

                return;
            }

            ventana.document.write(`
                <!DOCTYPE html>

                <html lang="es">

                <head>

                    <meta charset="UTF-8">

                    <title>
                        Credencial - ${nombre}
                    </title>

                    <style>

                        * {
                            box-sizing: border-box;
                        }

                        body {
                            margin: 0;
                            padding: 40px;

                            display: flex;
                            justify-content: center;
                            align-items: flex-start;

                            background: #f5f5f5;

                            color: #111111;

                            font-family:
                                Arial,
                                sans-serif;
                        }

                        .credential {
                            position: relative;

                            width: 856px;
                            height: 540px;

                            overflow: hidden;

                            padding: 45px;

                            background: #ffffff;

                            border:
                                1px solid
                                #dddddd;
                        }

                        .gold-line {
                            position: absolute;

                            top: 0;
                            left: 0;

                            width: 100%;
                            height: 12px;

                            background: #c9a044;
                        }

                        .black-side {
                            position: absolute;

                            top: 0;
                            right: 0;

                            width: 185px;
                            height: 100%;

                            background: #111111;

                            clip-path:
                                polygon(
                                    42% 0,
                                    100% 0,
                                    100% 100%,
                                    0 100%
                                );
                        }

                        .brand {
                            position: relative;

                            z-index: 2;

                            display: flex;
                            align-items: center;

                            gap: 14px;
                        }

                        .logo {
                            width: 50px;
                            height: 50px;

                            display: grid;
                            place-items: center;

                            border:
                                2px solid
                                #c9a044;

                            color: #b88a2e;

                            font-size: 31px;
                            font-weight: bold;
                        }

                        .brand h1 {
                            margin: 0;

                            font-size: 28px;

                            letter-spacing:
                                2px;
                        }

                        .brand span {
                            display: block;

                            margin-top: 3px;

                            color: #777777;

                            font-size: 12px;

                            letter-spacing:
                                2px;
                        }

                        .content {
                            position: relative;

                            z-index: 2;

                            display: grid;

                            grid-template-columns:
                                205px
                                1fr;

                            gap: 38px;

                            margin-top: 65px;
                        }

                        .photo {
                            width: 205px;
                            height: 240px;

                            overflow: hidden;

                            background: #eeeeee;

                            border:
                                4px solid
                                #c9a044;
                        }

                        .photo img {
                            width: 100%;
                            height: 100%;

                            object-fit: cover;
                        }

                        .info {
                            padding-top: 8px;
                        }

                        .label {
                            margin-bottom: 4px;

                            color: #b88a2e;

                            font-size: 11px;

                            font-weight: bold;

                            letter-spacing:
                                1.5px;
                        }

                        .name {
                            max-width: 390px;

                            margin-bottom: 22px;

                            font-size: 34px;

                            font-weight: 800;

                            line-height: 1.05;
                        }

                        .role {
                            margin-bottom: 25px;

                            font-size: 18px;

                            font-weight: bold;
                        }

                        .data {
                            margin-bottom: 14px;
                        }

                        .data strong {
                            display: block;

                            margin-bottom: 3px;

                            font-size: 11px;

                            color: #777777;

                            text-transform: uppercase;

                            letter-spacing:
                                1px;
                        }

                        .data span {
                            font-size: 16px;
                        }

                        .id {
                            position: absolute;

                            right: 34px;
                            bottom: 34px;

                            z-index: 3;

                            color: #c9a044;

                            font-size: 13px;

                            font-weight: bold;

                            transform:
                                rotate(-90deg);

                            transform-origin:
                                right bottom;
                        }

                        @media print {

                            @page {
                                size:
                                    85.6mm
                                    54mm;

                                margin: 0;
                            }

                            body {
                                padding: 0;

                                background: white;
                            }

                            .credential {
                                width: 85.6mm;
                                height: 54mm;

                                padding: 4.5mm;

                                border: 0;
                            }

                            .gold-line {
                                height: 1.2mm;
                            }

                            .black-side {
                                width: 18.5mm;
                            }

                            .logo {
                                width: 5mm;
                                height: 5mm;

                                font-size: 3mm;
                            }

                            .brand {
                                gap: 1.4mm;
                            }

                            .brand h1 {
                                font-size: 2.8mm;
                            }

                            .brand span {
                                font-size: 1.1mm;
                            }

                            .content {
                                grid-template-columns:
                                    20.5mm
                                    1fr;

                                gap: 3.8mm;

                                margin-top: 6.5mm;
                            }

                            .photo {
                                width: 20.5mm;
                                height: 24mm;

                                border-width:
                                    0.4mm;
                            }

                            .info {
                                padding-top:
                                    0.8mm;
                            }

                            .label {
                                margin-bottom:
                                    0.4mm;

                                font-size:
                                    1.1mm;
                            }

                            .name {
                                max-width:
                                    39mm;

                                margin-bottom:
                                    2.2mm;

                                font-size:
                                    3.4mm;
                            }

                            .role {
                                margin-bottom:
                                    2.5mm;

                                font-size:
                                    1.8mm;
                            }

                            .data {
                                margin-bottom:
                                    1.4mm;
                            }

                            .data strong {
                                margin-bottom:
                                    0.3mm;

                                font-size:
                                    1mm;
                            }

                            .data span {
                                font-size:
                                    1.6mm;
                            }

                            .id {
                                right: 3.4mm;
                                bottom: 3.4mm;

                                font-size:
                                    1.3mm;
                            }
                        }

                    </style>

                </head>

                <body>

                    <div class="credential">

                        <div class="gold-line"></div>

                        <div class="black-side"></div>

                        <div class="brand">

                            <div class="logo">
                                A
                            </div>

                            <div>

                                <h1>
                                    ALPHA GROUP
                                </h1>

                                <span>
                                    STAFF
                                </span>

                            </div>

                        </div>

                        <div class="content">

                            <div class="photo">

                                <img
                                    src="${fotoUrl}"
                                    alt="${nombre}"
                                    onerror="
                                        this.style.display='none';
                                        this.parentNode.innerHTML=
                                        '<div style=\\'height:100%;display:flex;align-items:center;justify-content:center;font-size:60px;font-weight:bold;color:#b88a2e;\\'>A</div>';
                                    "
                                >

                            </div>

                            <div class="info">

                                <div class="label">
                                    INSTRUCTOR
                                </div>

                                <div class="name">
                                    ${nombre}
                                </div>

                                <div class="role">
                                    ${especialidades || "Instructor"}
                                </div>

                                <div class="data">

                                    <strong>
                                        Teléfono
                                    </strong>

                                    <span>
                                        ${
                                            instructor.telefono
                                            || "No registrado"
                                        }
                                    </span>

                                </div>

                            </div>

                        </div>

                        <div class="id">
                            ID ${
                                instructor.id
                            }
                        </div>

                    </div>

                    <script>

                        window.onload = function () {

                            setTimeout(
                                function () {

                                    window.print();

                                },
                                300
                            );
                        };

                    </script>

                </body>

                </html>
            `);

            ventana.document.close();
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
                        Instructores
                    </h1>

                    <p>
                        Administra instructores de Indoor
                        Cycling y Barre.
                    </p>

                </div>

                <button
                    type="button"
                    className="btn-primary"
                    onClick={
                        nuevo
                    }
                >

                    <Plus
                        size={17}
                    />

                    Nuevo instructor

                </button>

            </div>

            {error && (

                <div className="alert alert-error">

                    {error}

                    <button
                        type="button"
                        className="btn-ghost"
                        onClick={() =>
                            setError("")
                        }
                    >
                        <X size={16} />
                    </button>

                </div>
            )}

            {mensaje && (

                <div className="alert alert-success">

                    {mensaje}

                    <button
                        type="button"
                        className="btn-ghost"
                        onClick={() =>
                            setMensaje("")
                        }
                    >
                        <X size={16} />
                    </button>

                </div>
            )}

            {/* =================================================
                FORMULARIO
            ================================================== */}

            {mostrarFormulario && (

                <form
                    className="card"
                    onSubmit={
                        guardar
                    }
                >

                    <div className="section-heading">

                        <div>

                            <span className="page-eyebrow">
                                {
                                    editandoId
                                        ? "EDICIÓN"
                                        : "NUEVO REGISTRO"
                                }
                            </span>

                            <h2>

                                {
                                    editandoId
                                        ? "Editar instructor"
                                        : "Registrar instructor"
                                }

                            </h2>

                            <p>
                                Registra sus datos,
                                especialidades y fotografía.
                            </p>

                        </div>

                        <button
                            type="button"
                            className="icon-action"
                            onClick={() => {

                                setMostrarFormulario(
                                    false
                                );

                                setEditandoId(
                                    null
                                );

                                setForm(
                                    FORM_INICIAL
                                );

                                setFoto(null);

                                setFotoPreview(null);
                            }}
                        >

                            <X
                                size={17}
                            />

                        </button>

                    </div>

                    <div className="cliente-form-layout">

                        {/* =====================================
                            FOTO
                        ====================================== */}

                        <div>

                            <label
                                className="photo-selector"
                                htmlFor="foto-instructor"
                            >

                                <div className="photo-preview">

                                    {fotoPreview ? (

                                        <img
                                            src={
                                                fotoPreview
                                            }
                                            alt="Instructor"
                                            onError={
                                                (event) => {

                                                    event.currentTarget.style.display =
                                                        "none";
                                                }
                                            }
                                        />

                                    ) : (

                                        <div className="photo-placeholder">

                                            <Camera
                                                size={32}
                                            />

                                            <span>
                                                Agregar foto
                                            </span>

                                        </div>
                                    )}

                                </div>

                                <span className="btn-secondary">

                                    <Camera
                                        size={15}
                                    />

                                    Seleccionar

                                </span>

                            </label>

                            <input
                                ref={
                                    fileInputRef
                                }
                                id="foto-instructor"
                                type="file"
                                accept="image/*"
                                hidden
                                onChange={
                                    seleccionarFoto
                                }
                            />

                        </div>

                        {/* =====================================
                            DATOS
                        ====================================== */}

                        <div className="form-grid">

                            <div className="form-group">

                                <label>
                                    Nombre *
                                </label>

                                <input
                                    type="text"
                                    maxLength="80"
                                    value={
                                        form.nombre
                                    }
                                    onChange={
                                        (event) =>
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
                                    Apellidos *
                                </label>

                                <input
                                    type="text"
                                    maxLength="100"
                                    value={
                                        form.apellidos
                                    }
                                    onChange={
                                        (event) =>
                                            setForm({
                                                ...form,

                                                apellidos:
                                                    event.target.value,
                                            })
                                    }
                                    required
                                />

                            </div>

                            {/* =================================
                                TELEFONO CON LADA
                            ================================== */}

                            <div className="form-group form-full">

                                <label>
                                    Teléfono
                                </label>

                                <div className="phone-field">

                                    <select
                                        className="phone-country"
                                        value={
                                            form.lada
                                        }
                                        onChange={
                                            (event) =>
                                                setForm({
                                                    ...form,

                                                    lada:
                                                        event.target.value,
                                                })
                                        }
                                    >

                                        {LADAS.map(
                                            (item) => (

                                                <option
                                                    key={
                                                        `${item.pais}-${item.codigo}`
                                                    }
                                                    value={
                                                        item.codigo
                                                    }
                                                >

                                                    {
                                                        item.bandera
                                                    }
                                                    {" "}
                                                    {
                                                        item.codigo
                                                    }
                                                    {" · "}
                                                    {
                                                        item.pais
                                                    }

                                                </option>

                                            )
                                        )}

                                    </select>

                                    <input
                                        className="phone-input"
                                        type="tel"
                                        inputMode="numeric"
                                        placeholder="7471234567"
                                        value={
                                            form.telefono
                                        }
                                        onChange={
                                            (event) => {

                                                const valor =
                                                    event.target.value
                                                        .replace(
                                                            /\D/g,
                                                            ""
                                                        )
                                                        .slice(
                                                            0,
                                                            15
                                                        );

                                                setForm({
                                                    ...form,

                                                    telefono:
                                                        valor,
                                                });
                                            }
                                        }
                                    />

                                </div>

                                <small className="input-help">

                                    Se guardará como{" "}

                                    <strong>

                                        {
                                            form.telefono
                                                ? `${form.lada} ${form.telefono}`
                                                : "—"
                                        }

                                    </strong>

                                </small>

                            </div>

                            {/* =================================
                                ESPECIALIDADES
                            ================================== */}

                            <div className="form-group form-full">

                                <label>
                                    Especialidades *
                                </label>

                                <div className="weekday-selector">

                                    <button
                                        type="button"
                                        className={
                                            form
                                                .especialidades
                                                .includes(
                                                    "INDOOR"
                                                )
                                                ? "active"
                                                : ""
                                        }
                                        onClick={() =>
                                            toggleEspecialidad(
                                                "INDOOR"
                                            )
                                        }
                                    >

                                        Indoor Cycling

                                    </button>

                                    <button
                                        type="button"
                                        className={
                                            form
                                                .especialidades
                                                .includes(
                                                    "BARRE"
                                                )
                                                ? "active"
                                                : ""
                                        }
                                        onClick={() =>
                                            toggleEspecialidad(
                                                "BARRE"
                                            )
                                        }
                                    >

                                        Barre

                                    </button>

                                </div>

                                <small className="input-help">
                                    Puede impartir uno o ambos servicios.
                                </small>

                            </div>

                        </div>

                    </div>

                    <div className="form-actions">

                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => {

                                setMostrarFormulario(
                                    false
                                );

                                setEditandoId(
                                    null
                                );

                                setForm(
                                    FORM_INICIAL
                                );

                                setFoto(null);

                                setFotoPreview(null);
                            }}
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={
                                guardando
                            }
                        >

                            {
                                guardando
                                    ? "Guardando..."
                                    : editandoId
                                        ? "Guardar cambios"
                                        : "Registrar instructor"
                            }

                        </button>

                    </div>

                </form>
            )}

            {/* =================================================
                BUSCADOR
            ================================================== */}

            <div className="toolbar">

                <div className="search-box">

                    <Search
                        size={17}
                    />

                    <input
                        type="text"
                        placeholder="Buscar por nombre, teléfono o especialidad..."
                        value={
                            busqueda
                        }
                        onChange={
                            (event) =>
                                setBusqueda(
                                    event.target.value
                                )
                        }
                    />

                </div>

                <div className="reservation-count">

                    {
                        instructoresFiltrados.length
                    }
                    {" "}
                    instructores

                </div>

            </div>

            {/* =================================================
                TABLA
            ================================================== */}

            <section className="card table-card">

                <div className="reservation-table-header">

                    <div>

                        <h2>
                            Instructores registrados
                        </h2>

                        <p>
                            Personal disponible para
                            programación de clases.
                        </p>

                    </div>

                    <UserRound
                        size={22}
                    />

                </div>

                {cargando ? (

                    <div className="empty-state compact">

                        <p>
                            Cargando instructores...
                        </p>

                    </div>

                ) : instructoresFiltrados.length
                    === 0 ? (

                    <div className="empty-state">

                        <UserRound
                            size={34}
                        />

                        <h3>
                            Sin instructores
                        </h3>

                        <p>
                            No se encontraron instructores
                            que coincidan con la búsqueda.
                        </p>

                    </div>

                ) : (

                    <div className="table-responsive">

                        <table className="tabla">

                            <thead>

                                <tr>

                                    <th>
                                        Instructor
                                    </th>

                                    <th>
                                        Teléfono
                                    </th>

                                    <th>
                                        Especialidades
                                    </th>

                                    <th>
                                        Credencial
                                    </th>

                                    <th>
                                        Acciones
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {instructoresFiltrados.map(
                                    (instructor) => (

                                        <tr
                                            key={
                                                instructor.id
                                            }
                                        >

                                            <td>

                                                <div className="person-cell">

                                                    <div className="avatar">

                                                        <img
                                                            src={
                                                                obtenerFotoInstructorUrl(
                                                                    instructor.id,
                                                                    fotoVersion
                                                                )
                                                            }
                                                            alt={
                                                                instructor.nombre
                                                            }
                                                            onError={
                                                                (event) => {

                                                                    event.currentTarget.style.display =
                                                                        "none";
                                                                }
                                                            }
                                                        />

                                                    </div>

                                                    <div>

                                                        <strong>

                                                            {
                                                                instructor.nombre
                                                            }
                                                            {" "}
                                                            {
                                                                instructor.apellidos
                                                            }

                                                        </strong>

                                                        <small>
                                                            ID #{instructor.id}
                                                        </small>

                                                    </div>

                                                </div>

                                            </td>

                                            <td>

                                                {
                                                    instructor.telefono
                                                    || "—"
                                                }

                                            </td>

                                            <td>

                                                <div className="filter-pills">

                                                    {(
                                                        instructor
                                                            .especialidades
                                                        || []
                                                    ).map(
                                                        (tipo) => (

                                                            <span
                                                                key={
                                                                    tipo
                                                                }
                                                                className="badge badge-pendiente"
                                                            >

                                                                {
                                                                    nombreServicio(
                                                                        tipo
                                                                    )
                                                                }

                                                            </span>

                                                        )
                                                    )}

                                                </div>

                                            </td>

                                            <td>

                                                <button
                                                    type="button"
                                                    className="btn-secondary"
                                                    onClick={() =>
                                                        imprimirCredencial(
                                                            instructor
                                                        )
                                                    }
                                                >

                                                    <Printer
                                                        size={15}
                                                    />

                                                    Imprimir

                                                </button>

                                            </td>

                                            <td>

                                                <div className="table-actions">

                                                    <button
                                                        type="button"
                                                        className="icon-action"
                                                        title="Editar instructor"
                                                        onClick={() =>
                                                            editar(
                                                                instructor
                                                            )
                                                        }
                                                    >

                                                        <Edit3
                                                            size={16}
                                                        />

                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="icon-action danger"
                                                        title="Dar de baja"
                                                        onClick={() =>
                                                            eliminar(
                                                                instructor
                                                            )
                                                        }
                                                    >

                                                        <Trash2
                                                            size={16}
                                                        />

                                                    </button>

                                                </div>

                                            </td>

                                        </tr>

                                    )
                                )}

                            </tbody>

                        </table>

                    </div>
                )}

            </section>

        </div>
    );
}

export default Instructores;