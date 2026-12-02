import {
    ArrowLeft,
    LockKeyhole,
    Mail,
    UserRound,
    UserPlus,
} from "lucide-react";

import {
    useState,
} from "react";

import {
    Link,
    Navigate,
    useNavigate,
} from "react-router-dom";

import InternationalPhoneField
    from "../components/InternationalPhoneField";

import {
    useAuth,
} from "../context/AuthContext";

const FORMULARIO_INICIAL = {
    nombre:
        "",

    apellidos:
        "",

    telefono:
        "",

    correo:
        "",

    password:
        "",

    confirmarPassword:
        "",
};

function Registro() {

    const {
        usuario,
        cargando,
        registrarCliente,
    } = useAuth();

    const navigate =
        useNavigate();

    const [
        formulario,
        setFormulario,
    ] = useState(
        FORMULARIO_INICIAL
    );

    const [
        errores,
        setErrores,
    ] = useState({});

    const [
        enviando,
        setEnviando,
    ] = useState(false);

    const [
        errorGeneral,
        setErrorGeneral,
    ] = useState("");

    if (cargando) {

        return (

            <div className="auth-loading">
                Verificando sesión...
            </div>
        );
    }

    if (usuario) {

        return (

            <Navigate
                to={
                    usuario.rol
                    === "CLIENTE"
                        ? "/mi-cuenta"
                        : "/panel"
                }
                replace
            />
        );
    }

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

            setErrores(
                (anteriores) => ({
                    ...anteriores,

                    [campo]:
                        "",
                })
            );
        };

    const validar =
        () => {

            const nuevosErrores = {};

            if (
                !formulario
                    .nombre
                    .trim()
            ) {

                nuevosErrores.nombre =
                    "El nombre es obligatorio.";
            }

            if (
                !formulario
                    .apellidos
                    .trim()
            ) {

                nuevosErrores.apellidos =
                    "Los apellidos son obligatorios.";
            }

            if (
                !formulario.telefono
            ) {

                nuevosErrores.telefono =
                    "El teléfono es obligatorio.";
            }

            if (
                !formulario
                    .correo
                    .trim()
            ) {

                nuevosErrores.correo =
                    "El correo es obligatorio.";
            }

            if (
                formulario.password.length
                < 8
            ) {

                nuevosErrores.password =
                    "La contraseña debe contener al menos 8 caracteres.";
            }

            if (
                !formulario.confirmarPassword
            ) {

                nuevosErrores.confirmarPassword =
                    "Confirma tu contraseña.";

            } else if (
                formulario.password
                !== formulario.confirmarPassword
            ) {

                nuevosErrores.confirmarPassword =
                    "Las contraseñas no coinciden.";
            }

            setErrores(
                nuevosErrores
            );

            return Object.keys(
                nuevosErrores
            ).length === 0;
        };

    const manejarSubmit =
        async (
            event
        ) => {

            event.preventDefault();

            setErrorGeneral("");

            if (!validar()) {

                return;
            }

            try {

                setEnviando(
                    true
                );

                await registrarCliente({
                    nombre:
                        formulario
                            .nombre
                            .trim(),

                    apellidos:
                        formulario
                            .apellidos
                            .trim(),

                    telefono:
                        formulario.telefono,

                    correo:
                        formulario
                            .correo
                            .trim(),

                    password:
                        formulario.password,

                    confirmarPassword:
                        formulario.confirmarPassword,
                });

                navigate(
                    "/mi-cuenta",
                    {
                        replace:
                            true,
                    }
                );

            } catch (err) {

                console.error(
                    "Error registrando cliente:",
                    err
                );

                const erroresBackend =
                    err.response?.data
                        ?.errores;

                if (erroresBackend) {

                    setErrores(
                        (anteriores) => ({
                            ...anteriores,
                            ...erroresBackend,
                        })
                    );

                    const primerError =
                        Object.values(
                            erroresBackend
                        )[0];

                    if (primerError) {

                        setErrorGeneral(
                            primerError
                        );
                    }

                } else {

                    setErrorGeneral(
                        err.response?.data
                            ?.mensaje
                        || "No fue posible completar el registro."
                    );
                }

            } finally {

                setEnviando(
                    false
                );
            }
        };

    return (

        <div className="login-page">

            <div
                className="login-panel"
                style={{
                    width:
                        "min(620px, 100%)",
                }}
            >

                <div className="login-brand">

                    <div className="login-brand-mark">
                        A
                    </div>

                    <span>
                        ALPHA GROUP
                    </span>

                </div>

                <div className="login-heading">

                    <span className="page-eyebrow">
                        MI ALPHA
                    </span>

                    <h1>
                        Crear cuenta
                    </h1>

                    <p>
                        Regístrate para consultar
                        tus servicios y utilizar
                        el portal de clientes.
                    </p>

                </div>

                {errorGeneral && (

                    <div className="alert alert-error">
                        {errorGeneral}
                    </div>
                )}

                <form
                    onSubmit={
                        manejarSubmit
                    }
                    className="login-form"
                >

                    <div
                        style={{
                            display:
                                "grid",

                            gridTemplateColumns:
                                "repeat(2, minmax(0, 1fr))",

                            gap:
                                "16px",
                        }}
                    >

                        <div className="form-group">

                            <label htmlFor="nombre">
                                Nombre *
                            </label>

                            <div className="auth-input">

                                <UserRound
                                    size={18}
                                />

                                <input
                                    id="nombre"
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
                                    maxLength={100}
                                    autoComplete="given-name"
                                    required
                                />

                            </div>

                            {errores.nombre && (

                                <small className="field-error">
                                    {errores.nombre}
                                </small>
                            )}

                        </div>

                        <div className="form-group">

                            <label htmlFor="apellidos">
                                Apellidos *
                            </label>

                            <div className="auth-input">

                                <UserRound
                                    size={18}
                                />

                                <input
                                    id="apellidos"
                                    type="text"
                                    value={
                                        formulario.apellidos
                                    }
                                    onChange={
                                        (event) =>
                                            cambiarCampo(
                                                "apellidos",
                                                event.target.value
                                            )
                                    }
                                    maxLength={100}
                                    autoComplete="family-name"
                                    required
                                />

                            </div>

                            {errores.apellidos && (

                                <small className="field-error">
                                    {errores.apellidos}
                                </small>
                            )}

                        </div>

                    </div>

                    <div className="form-group">



                        <InternationalPhoneField
                            value={
                                formulario.telefono
                            }
                            onChange={
                                (telefono) =>
                                    cambiarCampo(
                                        "telefono",
                                        telefono
                                    )
                            }
                            error={
                                errores.telefono
                            }
                        />

                    </div>

                    <div className="form-group">

                        <label htmlFor="correo">
                            Correo electrónico *
                        </label>

                        <div className="auth-input">

                            <Mail
                                size={18}
                            />

                            <input
                                id="correo"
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
                                autoComplete="email"
                                required
                            />

                        </div>

                        {errores.correo && (

                            <small className="field-error">
                                {errores.correo}
                            </small>
                        )}

                    </div>

                    <div
                        style={{
                            display:
                                "grid",

                            gridTemplateColumns:
                                "repeat(2, minmax(0, 1fr))",

                            gap:
                                "16px",
                        }}
                    >

                        <div className="form-group">

                            <label htmlFor="password">
                                Contraseña *
                            </label>

                            <div className="auth-input">

                                <LockKeyhole
                                    size={18}
                                />

                                <input
                                    id="password"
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
                                    autoComplete="new-password"
                                    required
                                />

                            </div>

                            {errores.password && (

                                <small className="field-error">
                                    {errores.password}
                                </small>
                            )}

                        </div>

                        <div className="form-group">

                            <label htmlFor="confirmarPassword">
                                Confirmar *
                            </label>

                            <div className="auth-input">

                                <LockKeyhole
                                    size={18}
                                />

                                <input
                                    id="confirmarPassword"
                                    type="password"
                                    value={
                                        formulario.confirmarPassword
                                    }
                                    onChange={
                                        (event) =>
                                            cambiarCampo(
                                                "confirmarPassword",
                                                event.target.value
                                            )
                                    }
                                    minLength={8}
                                    autoComplete="new-password"
                                    required
                                />

                            </div>

                            {errores.confirmarPassword && (

                                <small className="field-error">
                                    {errores.confirmarPassword}
                                </small>
                            )}

                        </div>

                    </div>

                    <button
                        type="submit"
                        className="btn-primary login-button"
                        disabled={
                            enviando
                        }
                    >

                        <UserPlus
                            size={18}
                        />

                        {enviando
                            ? "Creando cuenta..."
                            : "Crear mi cuenta"}

                    </button>

                </form>

                <div
                    style={{
                        marginTop:
                            "22px",

                        textAlign:
                            "center",
                    }}
                >

                    <Link
                        to="/login"
                        style={{
                            display:
                                "inline-flex",

                            alignItems:
                                "center",

                            gap:
                                "7px",

                            color:
                                "#b88a2e",

                            fontWeight:
                                700,

                            textDecoration:
                                "none",
                        }}
                    >

                        <ArrowLeft
                            size={16}
                        />

                        Ya tengo una cuenta

                    </Link>

                </div>

            </div>

        </div>
    );
}

export default Registro;