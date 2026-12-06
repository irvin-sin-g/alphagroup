import { useRegresoComplementarios } from "../config/regresoComplementarios";
import {
    LockKeyhole,
    LogIn,
    Mail,
    UserPlus,
} from "lucide-react";

import {
    useState,
} from "react";

import {
    Link,
    Navigate,
    useLocation,
} from "react-router-dom";

import {
    useAuth,
} from "../context/AuthContext";

function Login() {

    const {
        usuario,
        cargando,
        iniciarSesion,
    } = useAuth();

    const location =
        useLocation();

    const [
        correo,
        setCorreo,
    ] = useState("");

    const [
        password,
        setPassword,
    ] = useState("");

    const [
        enviando,
        setEnviando,
    ] = useState(false);

    const [
        error,
        setError,
    ] = useState("");

    const regreso = useRegresoComplementarios(usuario);

    if (usuario && regreso) return null;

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
                    location.state?.from
                    || (usuario.rol === "CLIENTE" ? "/mi-cuenta" : "/panel")
                }
                replace
            />
        );
    }

    const manejarSubmit =
        async (
            event
        ) => {

            event.preventDefault();

            setError("");

            try {

                setEnviando(
                    true
                );

                await iniciarSesion(correo, password);

            } catch (err) {

                console.error(
                    "Error iniciando sesión:",
                    err
                );

                if (
                    err.response?.status
                    === 401
                ) {

                    setError(
                        "Correo o contraseña incorrectos."
                    );

                } else {

                    setError(
                        err.response?.data
                            ?.mensaje
                        || "No fue posible iniciar sesión."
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

            <div className="login-panel">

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
                        ACCESO
                    </span>

                    <h1>
                        Iniciar sesión
                    </h1>

                    <p>
                        Ingresa con tu cuenta para
                        acceder al sistema.
                    </p>

                </div>

                {error && (

                    <div className="alert alert-error">
                        {error}
                    </div>
                )}

                <form
                    onSubmit={
                        manejarSubmit
                    }
                    className="login-form"
                >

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
                                    correo
                                }
                                onChange={
                                    (event) =>
                                        setCorreo(
                                            event
                                                .target
                                                .value
                                        )
                                }
                                placeholder="correo@ejemplo.com"
                                autoComplete="email"
                                required
                            />

                        </div>

                    </div>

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
                                    password
                                }
                                onChange={
                                    (event) =>
                                        setPassword(
                                            event
                                                .target
                                                .value
                                        )
                                }
                                placeholder="Tu contraseña"
                                autoComplete="current-password"
                                required
                            />

                        </div>

                    </div>

                    <button
                        type="submit"
                        className="btn-primary login-button"
                        disabled={
                            enviando
                        }
                    >

                        <LogIn
                            size={18}
                        />

                        {enviando
                            ? "Ingresando..."
                            : "Ingresar"}

                    </button>

                </form>

                <div
                    style={{
                        marginTop:
                            "20px",

                        paddingTop:
                            "20px",

                        borderTop:
                            "1px solid #ededed",

                        textAlign:
                            "center",
                    }}
                >

                    <p
                        style={{
                            margin:
                                "0 0 10px",

                            color:
                                "#777",

                            fontSize:
                                "13px",
                        }}
                    >
                        ¿Eres cliente y aún no tienes cuenta?
                    </p>

                    <Link
                        to={"/registro" + regreso}
                        className="btn-secondary"
                        style={{
                            display:
                                "inline-flex",

                            textDecoration:
                                "none",
                        }}
                    >

                        <UserPlus
                            size={17}
                        />

                        Crear cuenta

                    </Link>

                </div>

                <div className="login-footer">
                    Sistema Web de Gestión
                </div>

            </div>

        </div>
    );
}

export default Login;
