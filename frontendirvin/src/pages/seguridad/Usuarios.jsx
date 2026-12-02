import {
    Edit3,
    Plus,
    Search,
    ShieldCheck,
    UserRound,
} from "lucide-react";

import {
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    obtenerClientes,
} from "../../service/clienteService";

import {
    actualizarUsuario,
    crearUsuario,
    obtenerUsuarios,
} from "../../service/usuarioService";

const FORMULARIO_INICIAL = {
    nombre:
        "",

    correo:
        "",

    password:
        "",

    rol:
        "RECEPCIONISTA",

    clienteId:
        "",

    activo:
        true,
};

function Usuarios() {

    const [
        usuarios,
        setUsuarios,
    ] = useState([]);

    const [
        clientes,
        setClientes,
    ] = useState([]);

    const [
        formulario,
        setFormulario,
    ] = useState(
        FORMULARIO_INICIAL
    );

    const [
        usuarioEditando,
        setUsuarioEditando,
    ] = useState(null);

    const [
        busqueda,
        setBusqueda,
    ] = useState("");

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

    const cargarDatos =
        async () => {

            try {

                setCargando(
                    true
                );

                setError("");

                const [
                    usuariosData,
                    clientesData,
                ] =
                    await Promise.all([
                        obtenerUsuarios(),
                        obtenerClientes(),
                    ]);

                setUsuarios(
                    usuariosData
                );

                setClientes(
                    clientesData
                );

            } catch (err) {

                console.error(
                    "Error cargando usuarios:",
                    err
                );

                setError(
                    err.response?.data
                        ?.mensaje
                    || "No se pudieron cargar los usuarios."
                );

            } finally {

                setCargando(
                    false
                );
            }
        };

    useEffect(() => {

        cargarDatos();

    }, []);

    const usuariosFiltrados =
        useMemo(() => {

            const texto =
                busqueda
                    .trim()
                    .toLowerCase();

            if (!texto) {

                return usuarios;
            }

            return usuarios.filter(
                (usuario) => {

                    return (
                        usuario.nombre
                            ?.toLowerCase()
                            .includes(
                                texto
                            )
                        ||
                        usuario.correo
                            ?.toLowerCase()
                            .includes(
                                texto
                            )
                        ||
                        usuario.rol
                            ?.toLowerCase()
                            .includes(
                                texto
                            )
                        ||
                        usuario.clienteNombre
                            ?.toLowerCase()
                            .includes(
                                texto
                            )
                    );
                }
            );

        }, [
            usuarios,
            busqueda,
        ]);

    const cambiarCampo =
        (
            campo,
            valor
        ) => {

            setFormulario(
                (anterior) => ({
                    ...anterior,
                    [campo]:
                        valor,
                })
            );
        };

    const seleccionarCliente =
        (
            clienteId
        ) => {

            cambiarCampo(
                "clienteId",
                clienteId
            );

            const cliente =
                clientes.find(
                    (item) =>
                        String(
                            item.id
                        )
                        === String(
                            clienteId
                        )
                );

            if (!cliente) {

                return;
            }

            setFormulario(
                (anterior) => ({
                    ...anterior,

                    clienteId:
                        String(
                            cliente.id
                        ),

                    nombre:
                        `${cliente.nombre} ${cliente.apellidos}`,

                    correo:
                        cliente.correo
                        || anterior.correo,
                })
            );
        };

    const limpiarFormulario =
        () => {

            setFormulario(
                FORMULARIO_INICIAL
            );

            setUsuarioEditando(
                null
            );

            setError("");
            setMensaje("");
        };

    const editar =
        (
            usuario
        ) => {

            setUsuarioEditando(
                usuario
            );

            setFormulario({
                nombre:
                    usuario.nombre
                    || "",

                correo:
                    usuario.correo
                    || "",

                password:
                    "",

                rol:
                    usuario.rol,

                clienteId:
                    usuario.clienteId
                    ? String(
                        usuario.clienteId
                    )
                    : "",

                activo:
                    usuario.activo,
            });

            setError("");
            setMensaje("");

            window.scrollTo({
                top:
                    0,

                behavior:
                    "smooth",
            });
        };

    const guardar =
        async (
            event
        ) => {

            event.preventDefault();

            setError("");
            setMensaje("");

            if (
                formulario.rol
                === "CLIENTE"
                && !formulario.clienteId
            ) {

                setError(
                    "Selecciona el cliente relacionado."
                );

                return;
            }

            if (
                !usuarioEditando
                && !formulario
                    .password
                    .trim()
            ) {

                setError(
                    "La contraseña es obligatoria para un usuario nuevo."
                );

                return;
            }

            const payload = {
                nombre:
                    formulario
                        .nombre
                        .trim(),

                correo:
                    formulario
                        .correo
                        .trim(),

                password:
                    formulario
                        .password
                        .trim()
                        ? formulario.password
                        : null,

                rol:
                    formulario.rol,

                clienteId:
                    formulario.rol
                    === "CLIENTE"
                        ? Number(
                            formulario.clienteId
                        )
                        : null,

                activo:
                    formulario.activo,
            };

            try {

                setGuardando(
                    true
                );

                if (
                    usuarioEditando
                ) {

                    await actualizarUsuario(
                        usuarioEditando.id,
                        payload
                    );

                    setMensaje(
                        "Usuario actualizado correctamente."
                    );

                } else {

                    await crearUsuario(
                        payload
                    );

                    setMensaje(
                        "Usuario creado correctamente."
                    );
                }

                setFormulario(
                    FORMULARIO_INICIAL
                );

                setUsuarioEditando(
                    null
                );

                await cargarDatos();

            } catch (err) {

                console.error(
                    "Error guardando usuario:",
                    err
                );

                setError(
                    err.response?.data
                        ?.mensaje
                    || "No fue posible guardar el usuario."
                );

            } finally {

                setGuardando(
                    false
                );
            }
        };

    return (

        <div className="page">

            <div className="page-header">

                <div>

                    <span className="page-eyebrow">
                        SEGURIDAD
                    </span>

                    <h1>
                        Usuarios y roles
                    </h1>

                    <p>
                        Administra quién puede
                        ingresar al sistema y qué
                        permisos tiene.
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

            <div className="security-layout">

                <section className="card security-form-card">

                    <div className="section-heading">

                        <div>

                            <span className="page-eyebrow">
                                {
                                    usuarioEditando
                                        ? "EDITAR"
                                        : "NUEVO"
                                }
                            </span>

                            <h2>
                                {
                                    usuarioEditando
                                        ? "Editar usuario"
                                        : "Crear usuario"
                                }
                            </h2>

                        </div>

                        {
                            usuarioEditando
                                ? (
                                    <Edit3
                                        size={20}
                                    />
                                )
                                : (
                                    <Plus
                                        size={20}
                                    />
                                )
                        }

                    </div>

                    <form
                        onSubmit={
                            guardar
                        }
                    >

                        <div className="form-grid">

                            <div className="form-group form-full">

                                <label>
                                    Rol *
                                </label>

                                <select
                                    value={
                                        formulario.rol
                                    }
                                    onChange={
                                        (event) => {

                                            const rol =
                                                event.target.value;

                                            setFormulario(
                                                (anterior) => ({
                                                    ...anterior,

                                                    rol,

                                                    clienteId:
                                                        rol
                                                        === "CLIENTE"
                                                            ? anterior.clienteId
                                                            : "",
                                                })
                                            );
                                        }
                                    }
                                >

                                    <option value="ADMIN">
                                        Administrador
                                    </option>

                                    <option value="RECEPCIONISTA">
                                        Recepcionista
                                    </option>

                                    <option value="CLIENTE">
                                        Cliente
                                    </option>

                                </select>

                            </div>

                            {formulario.rol
                                === "CLIENTE"
                                && (

                                <div className="form-group form-full">

                                    <label>
                                        Cliente relacionado *
                                    </label>

                                    <select
                                        value={
                                            formulario.clienteId
                                        }
                                        onChange={
                                            (event) =>
                                                seleccionarCliente(
                                                    event.target.value
                                                )
                                        }
                                        required
                                    >

                                        <option value="">
                                            Selecciona un cliente
                                        </option>

                                        {clientes.map(
                                            (cliente) => (

                                                <option
                                                    value={
                                                        cliente.id
                                                    }
                                                    key={
                                                        cliente.id
                                                    }
                                                >
                                                    {
                                                        cliente.nombre
                                                    }{" "}
                                                    {
                                                        cliente.apellidos
                                                    }
                                                    {
                                                        cliente.correo
                                                            ? ` - ${cliente.correo}`
                                                            : ""
                                                    }
                                                </option>
                                            )
                                        )}

                                    </select>

                                </div>
                            )}

                            <div className="form-group form-full">

                                <label>
                                    Nombre *
                                </label>

                                <input
                                    type="text"
                                    value={
                                        formulario.nombre
                                    }
                                    onChange={
                                        (event) =>
                                            cambiarCampo(
                                                "nombre",
                                                event.target.value
                                            )
                                    }
                                    maxLength={120}
                                    required
                                />

                            </div>

                            <div className="form-group form-full">

                                <label>
                                    Correo *
                                </label>

                                <input
                                    type="email"
                                    value={
                                        formulario.correo
                                    }
                                    onChange={
                                        (event) =>
                                            cambiarCampo(
                                                "correo",
                                                event.target.value
                                            )
                                    }
                                    required
                                />

                            </div>

                            <div className="form-group form-full">

                                <label>
                                    {
                                        usuarioEditando
                                            ? "Nueva contraseña"
                                            : "Contraseña *"
                                    }
                                </label>

                                <input
                                    type="password"
                                    value={
                                        formulario.password
                                    }
                                    onChange={
                                        (event) =>
                                            cambiarCampo(
                                                "password",
                                                event.target.value
                                            )
                                    }
                                    minLength={8}
                                    placeholder={
                                        usuarioEditando
                                            ? "Déjala vacía para conservar la actual"
                                            : "Mínimo 8 caracteres"
                                    }
                                    required={
                                        !usuarioEditando
                                    }
                                />

                            </div>

                            <div className="form-group form-full">

                                <label className="security-checkbox">

                                    <input
                                        type="checkbox"
                                        checked={
                                            formulario.activo
                                        }
                                        onChange={
                                            (event) =>
                                                cambiarCampo(
                                                    "activo",
                                                    event.target.checked
                                                )
                                        }
                                    />

                                    <span>
                                        Usuario activo
                                    </span>

                                </label>

                            </div>

                        </div>

                        <div className="form-actions">

                            {usuarioEditando && (

                                <button
                                    type="button"
                                    className="btn-secondary"
                                    onClick={
                                        limpiarFormulario
                                    }
                                >
                                    Cancelar
                                </button>
                            )}

                            <button
                                type="submit"
                                className="btn-primary"
                                disabled={
                                    guardando
                                }
                            >

                                <ShieldCheck
                                    size={17}
                                />

                                {
                                    guardando
                                        ? "Guardando..."
                                        : usuarioEditando
                                            ? "Guardar cambios"
                                            : "Crear usuario"
                                }

                            </button>

                        </div>

                    </form>

                </section>

                <section className="card table-card">

                    <div className="reservation-table-header">

                        <div>

                            <h2>
                                Usuarios registrados
                            </h2>

                            <p>
                                {
                                    usuariosFiltrados.length
                                }{" "}
                                usuarios
                            </p>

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
                                value={
                                    busqueda
                                }
                                onChange={
                                    (event) =>
                                        setBusqueda(
                                            event.target.value
                                        )
                                }
                                placeholder="Buscar usuario..."
                            />

                        </div>

                    </div>

                    {cargando ? (

                        <div className="empty-state compact">
                            Cargando usuarios...
                        </div>

                    ) : usuariosFiltrados.length
                        === 0 ? (

                        <div className="empty-state compact">

                            <UserRound
                                size={30}
                            />

                            <h3>
                                Sin resultados
                            </h3>

                        </div>

                    ) : (

                        <div
                            className="table-responsive"
                            style={{
                                maxHeight:
                                    "520px",

                                overflowY:
                                    "auto",
                            }}
                        >

                            <table className="tabla">

                                <thead>

                                    <tr>
                                        <th>Usuario</th>
                                        <th>Rol</th>
                                        <th>Cliente</th>
                                        <th>Estado</th>
                                        <th>Acciones</th>
                                    </tr>

                                </thead>

                                <tbody>

                                    {usuariosFiltrados.map(
                                        (usuario) => (

                                            <tr
                                                key={
                                                    usuario.id
                                                }
                                            >

                                                <td>

                                                    <strong>
                                                        {
                                                            usuario.nombre
                                                        }
                                                    </strong>

                                                    <small className="security-email">
                                                        {
                                                            usuario.correo
                                                        }
                                                    </small>

                                                </td>

                                                <td>

                                                    <span className="security-role">

                                                        {
                                                            usuario.rol
                                                            === "ADMIN"
                                                                ? "Administrador"
                                                                : usuario.rol
                                                                === "RECEPCIONISTA"
                                                                    ? "Recepcionista"
                                                                    : "Cliente"
                                                        }

                                                    </span>

                                                </td>

                                                <td>
                                                    {
                                                        usuario.clienteNombre
                                                        || "—"
                                                    }
                                                </td>

                                                <td>

                                                    <span
                                                        className={
                                                            usuario.activo
                                                                ? "badge badge-vigente"
                                                                : "badge badge-vencida"
                                                        }
                                                    >
                                                        {
                                                            usuario.activo
                                                                ? "ACTIVO"
                                                                : "INACTIVO"
                                                        }
                                                    </span>

                                                </td>

                                                <td>

                                                    <button
                                                        type="button"
                                                        className="btn-secondary btn-small"
                                                        onClick={() =>
                                                            editar(
                                                                usuario
                                                            )
                                                        }
                                                    >

                                                        <Edit3
                                                            size={15}
                                                        />

                                                        Editar

                                                    </button>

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

        </div>
    );
}

export default Usuarios;