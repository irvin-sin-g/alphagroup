import {
    Camera,
    Edit3,
    Eye,
    Plus,
    Search,
    UserRoundX,
    Users
} from "lucide-react";

import {
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    Link,
} from "react-router-dom";

import InternationalPhoneField
    from "../../components/InternationalPhoneField";

import {
    actualizarCliente,
    crearCliente,
    eliminarCliente,
    guardarFotoCliente,
    obtenerClientes,
    obtenerFotoClienteUrl,
} from "../../service/clienteService";

const formularioInicial = {
    nombre: "",
    apellidos: "",
    telefono: "",
    correo: "",
    password: "",
};

function Clientes() {
    const { tieneRol } = useAuth();

    const [
        clientes,
        setClientes,
    ] = useState([]);

    const [
        busqueda,
        setBusqueda,
    ] = useState("");

    const [
        formulario,
        setFormulario,
    ] = useState(
        formularioInicial
    );

    const [
        editandoId,
        setEditandoId,
    ] = useState(null);

    const [
        mostrarFormulario,
        setMostrarFormulario,
    ] = useState(false);

    const [
        foto,
        setFoto,
    ] = useState(null);

    const [
        fotoPreview,
        setFotoPreview,
    ] = useState(null);

    const [
        errores,
        setErrores,
    ] = useState({});

    const [
        error,
        setError,
    ] = useState("");

    const [
        mensaje,
        setMensaje,
    ] = useState("");

    useEffect(() => {
        cargarClientes();
    }, []);

    const cargarClientes =
        async () => {

            try {

                const datos =
                    await obtenerClientes();

                setClientes(datos);
                setError("");

            } catch (err) {

                console.error(err);

                setError(
                    "No se pudieron cargar los clientes."
                );
            }
        };

    const clientesFiltrados =
        useMemo(() => {

            const texto =
                busqueda
                    .trim()
                    .toLowerCase();

            return clientes.filter(
                (cliente) => {

                    const completo =
                        `${cliente.nombre} ${cliente.apellidos}`
                            .toLowerCase();

                    return (
                        completo.includes(texto)
                        || (
                            cliente.telefono
                            || ""
                        ).includes(texto)
                        || (
                            cliente.correo
                            || ""
                        )
                            .toLowerCase()
                            .includes(texto)
                    );
                }
            );

        }, [
            clientes,
            busqueda,
        ]);

    const manejarCambio = (
        event
    ) => {

        const {
            name,
            value,
        } = event.target;

        setFormulario(
            (anterior) => ({
                ...anterior,
                [name]: value,
            })
        );

        setErrores(
            (anterior) => ({
                ...anterior,
                [name]: "",
            })
        );
    };

    const validarFormulario = () => {

        const nuevos = {};

        if (!formulario.nombre.trim()) {
            nuevos.nombre =
                "Ingresa el nombre del cliente.";
        }

        if (!formulario.apellidos.trim()) {
            nuevos.apellidos =
                "Ingresa los apellidos del cliente.";
        }

        if (
            formulario.correo
            && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/
                .test(
                    formulario.correo
                )
        ) {
            nuevos.correo =
                "Ingresa un correo electrónico válido.";
        }

        if (!editandoId && !formulario.correo.trim()) nuevos.correo = "Ingresa el correo de acceso.";
        if ((!editandoId || formulario.password) && (formulario.password || "").length < 8) {
            nuevos.password = "Ingresa una contraseña inicial de al menos 8 caracteres.";
        }

        setErrores(nuevos);

        return (
            Object.keys(nuevos)
                .length === 0
        );
    };

    const seleccionarFoto = (
        event
    ) => {

        const archivo =
            event.target.files?.[0];

        if (!archivo) {
            return;
        }

        if (
            ![
                "image/jpeg",
                "image/png",
            ].includes(
                archivo.type
            )
        ) {
            setError(
                "La fotografía debe ser JPG, JPEG o PNG."
            );
            return;
        }

        if (
            archivo.size
            > 5 * 1024 * 1024
        ) {
            setError(
                "La fotografía no puede superar los 5 MB."
            );
            return;
        }

        setFoto(archivo);

        setFotoPreview(
            URL.createObjectURL(
                archivo
            )
        );

        setError("");
    };

    const guardar = async (
        event
    ) => {

        event.preventDefault();

        if (!validarFormulario()) {
            return;
        }

        try {

            setError("");

            let clienteGuardado;

            if (editandoId) {

                clienteGuardado =
                    await actualizarCliente(
                        editandoId,
                        { ...formulario, password: formulario.password || null }
                    );

            } else {

                clienteGuardado =
                    await crearCliente(
                        formulario
                    );
            }

            if (foto) {

                await guardarFotoCliente(
                    clienteGuardado.id,
                    foto
                );
            }

            setMensaje(
                editandoId
                    ? "Cliente actualizado correctamente."
                    : "Cliente registrado correctamente."
            );

            cerrarFormulario(
                false
            );

            await cargarClientes();

        } catch (err) {

            const datos =
                err.response?.data;

            setError(
                datos?.mensaje
                || "No se pudo guardar el cliente."
            );

            if (datos?.errores) {
                setErrores(
                    datos.errores
                );
            }
        }
    };

    const nuevoCliente = () => {

        cerrarFormulario();

        setMostrarFormulario(
            true
        );
    };

    const editar = (
        cliente
    ) => {

        setFormulario({
            nombre:
                cliente.nombre,
            apellidos:
                cliente.apellidos,
            telefono:
                cliente.telefono || "",
            correo:
                cliente.correo || "",
        });

        setEditandoId(
            cliente.id
        );

        setFoto(null);

        setFotoPreview(
            cliente.tieneFoto
                ? obtenerFotoClienteUrl(
                    cliente.id,
                    Date.now()
                )
                : null
        );

        setErrores({});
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

    const darDeBaja = async (
        cliente
    ) => {

        const confirmar =
            window.confirm(
                `¿Dar de baja a ${cliente.nombre} ${cliente.apellidos}? Su historial permanecerá almacenado.`
            );

        if (!confirmar) {
            return;
        }

        try {

            await eliminarCliente(
                cliente.id
            );

            setMensaje(
                "Cliente dado de baja correctamente."
            );

            await cargarClientes();

        } catch (err) {

            setError(
                err.response?.data?.mensaje
                || "No se pudo dar de baja al cliente."
            );
        }
    };

    const cerrarFormulario = (
        limpiarMensaje = true
    ) => {

        setFormulario(
            formularioInicial
        );

        setEditandoId(null);
        setFoto(null);
        setFotoPreview(null);
        setErrores({});
        setMostrarFormulario(false);
        setError("");

        if (limpiarMensaje) {
            setMensaje("");
        }
    };

    return (
        <div className="page">

            <div className="page-header">

                <div>
                    <span className="page-eyebrow">
                        GIMNASIO
                    </span>

                    <h1>
                        Clientes
                    </h1>

                    <p>
                        Registra y administra
                        los clientes de Alpha Group.
                    </p>
                </div>

                <button
                    type="button"
                    className="btn-primary"
                    onClick={nuevoCliente}
                >
                    <Plus size={17} />
                    Nuevo cliente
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

            {mostrarFormulario && (

                <form
                    className="card form-card"
                    onSubmit={guardar}
                >

                    <div className="section-heading">

                        <div>
                            <h2>
                                {editandoId
                                    ? "Editar cliente"
                                    : "Registrar cliente"}
                            </h2>

                            <p>
                                Los campos con
                                <span className="required">
                                    *
                                </span>
                                {" "}
                                son obligatorios.
                            </p>
                        </div>

                    </div>

                    <div className="cliente-form-layout">

                        <div className="photo-column">

                            <label className="photo-selector">

                                <div className="photo-preview">

                                    {fotoPreview ? (

                                        <img
                                            src={
                                                fotoPreview
                                            }
                                            alt="Vista previa"
                                        />

                                    ) : (

                                        <div className="photo-placeholder">
                                            <Camera
                                                size={30}
                                            />
                                            <span>
                                                Sin fotografía
                                            </span>
                                        </div>
                                    )}

                                </div>

                                <span className="btn-secondary">
                                    <Camera
                                        size={16}
                                    />
                                    Seleccionar foto
                                </span>

                                <input
                                    type="file"
                                    accept="image/jpeg,image/png"
                                    onChange={
                                        seleccionarFoto
                                    }
                                    hidden
                                />

                            </label>

                            <span className="input-help center">
                                JPG, JPEG o PNG.
                                Máximo 5 MB.
                            </span>

                        </div>

                        <div className="form-grid">

                            <div className="form-group">

                                <label>
                                    Nombre
                                    <span className="required">
                                        *
                                    </span>
                                </label>

                                <input
                                    name="nombre"
                                    value={
                                        formulario.nombre
                                    }
                                    onChange={
                                        manejarCambio
                                    }
                                    placeholder="Ej. Juan Carlos"
                                    maxLength="100"
                                    className={
                                        errores.nombre
                                            ? "input-invalid"
                                            : ""
                                    }
                                />

                                {errores.nombre && (
                                    <span className="input-error">
                                        {errores.nombre}
                                    </span>
                                )}

                                <span className="input-help">
                                    Nombre o nombres del cliente.
                                </span>

                            </div>

                            <div className="form-group">

                                <label>
                                    Apellidos
                                    <span className="required">
                                        *
                                    </span>
                                </label>

                                <input
                                    name="apellidos"
                                    value={
                                        formulario.apellidos
                                    }
                                    onChange={
                                        manejarCambio
                                    }
                                    placeholder="Ej. Hernández Martínez"
                                    maxLength="100"
                                    className={
                                        errores.apellidos
                                            ? "input-invalid"
                                            : ""
                                    }
                                />

                                {errores.apellidos && (
                                    <span className="input-error">
                                        {errores.apellidos}
                                    </span>
                                )}

                                <span className="input-help">
                                    Apellido paterno y materno,
                                    si aplica.
                                </span>

                            </div>

                            <InternationalPhoneField
                                value={
                                    formulario.telefono
                                }
                                onChange={
                                    (telefono) =>
                                        setFormulario(
                                            (anterior) => ({
                                                ...anterior,
                                                telefono,
                                            })
                                        )
                                }
                                error={
                                    errores.telefono
                                }
                            />

                            <div className="form-group">

                                <label>
                                    Correo electrónico
                                </label>

                                <input
                                    type="email"
                                    name="correo"
                                    value={
                                        formulario.correo
                                    }
                                    onChange={
                                        manejarCambio
                                    }
                                    placeholder="Ej. cliente@correo.com"
                                    maxLength="100"
                                    className={
                                        errores.correo
                                            ? "input-invalid"
                                            : ""
                                    }
                                />

                                {errores.correo && (
                                    <span className="input-error">
                                        {errores.correo}
                                    </span>
                                )}

                                <span className="input-help">
                                    Correo para iniciar sesión.
                                </span>

                            </div>
                            {(!editandoId || tieneRol("ADMIN")) && <div className="form-group">
                                <label htmlFor="cliente-password">Contraseña de acceso {!editandoId && "*"}</label>
                                <input
                                    id="cliente-password"
                                    name="password"
                                    type="password"
                                    autoComplete="new-password"
                                    value={formulario.password || ""}
                                    onChange={manejarCambio}
                                    minLength={8}
                                    maxLength={72}
                                    required={!editandoId}
                                />
                                {errores.password && <small className="input-error">{errores.password}</small>}
                            </div>}


                        </div>

                    </div>

                    <div className="form-actions">

                        <button
                            type="button"
                            className="btn-secondary"
                            onClick={() =>
                                cerrarFormulario()
                            }
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            className="btn-primary"
                        >
                            {editandoId
                                ? "Guardar cambios"
                                : "Registrar cliente"}
                        </button>

                    </div>

                </form>
            )}

            <div className="toolbar">

                <div className="search-box">
                    <Search size={18} />

                    <input
                        placeholder="Buscar por nombre, teléfono o correo..."
                        value={busqueda}
                        onChange={
                            (event) =>
                                setBusqueda(
                                    event.target.value
                                )
                        }
                    />
                </div>

                <span className="result-count">
                    {
                        clientesFiltrados.length
                    }{" "}
                    cliente(s)
                </span>

            </div>

            <div className="card table-card">

                {clientesFiltrados.length
                    === 0 ? (

                    <div className="empty-state">
                        <Users
                            size={34}
                        />
                        <h3>
                            No se encontraron clientes
                        </h3>
                        <p>
                            Registra uno nuevo o cambia
                            los criterios de búsqueda.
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
                                        Teléfono
                                    </th>
                                    <th>
                                        Correo
                                    </th>
                                    <th className="table-actions-column">
                                        Acciones
                                    </th>
                                </tr>
                            </thead>

                            <tbody>

                                {clientesFiltrados.map(
                                    (cliente) => (

                                        <tr
                                            key={
                                                cliente.id
                                            }
                                        >

                                            <td>

                                                <div className="person-cell">

                                                    <div className="avatar">

                                                        {cliente.tieneFoto ? (

                                                            <img
                                                                src={
                                                                    obtenerFotoClienteUrl(
                                                                        cliente.id,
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

                                                    <div>
                                                        <strong>
                                                            {
                                                                cliente.nombre
                                                            }{" "}
                                                            {
                                                                cliente.apellidos
                                                            }
                                                        </strong>

                                                        <small>
                                                            Cliente #{
                                                                cliente.id
                                                            }
                                                        </small>
                                                    </div>

                                                </div>

                                            </td>

                                            <td>
                                                {
                                                    cliente.telefono
                                                    || "—"
                                                }
                                            </td>

                                            <td>
                                                {
                                                    cliente.correo
                                                    || "—"
                                                }
                                            </td>

                                            <td>

                                                <div className="table-actions">

                                                    <Link
                                                        className="icon-action"
                                                        title="Ver cliente"
                                                        to={`/membresias/clientes/${cliente.id}`}
                                                    >
                                                        <Eye
                                                            size={17}
                                                        />
                                                    </Link>

                                                    <button
                                                        type="button"
                                                        className="icon-action"
                                                        title="Editar"
                                                        onClick={() =>
                                                            editar(
                                                                cliente
                                                            )
                                                        }
                                                    >
                                                        <Edit3
                                                            size={17}
                                                        />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="icon-action danger"
                                                        title="Dar de baja"
                                                        onClick={() =>
                                                            darDeBaja(
                                                                cliente
                                                            )
                                                        }
                                                    >
                                                        <UserRoundX
                                                            size={17}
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

            </div>

        </div>
    );
}

export default Clientes;
import { useAuth } from "../../context/AuthContext";
