import {
    CalendarDays,
    CreditCard,
    Dumbbell,
    Mail,
    Phone,
    UserRound,
} from "lucide-react";

import {
    useEffect,
    useState,
} from "react";

import {
    obtenerMiCuenta,
} from "../../service/miCuentaService";

function PortalCliente() {

    const [
        datos,
        setDatos,
    ] = useState(null);

    const [
        cargando,
        setCargando,
    ] = useState(true);

    const [
        error,
        setError,
    ] = useState("");

    useEffect(() => {

        const cargar =
            async () => {

                try {

                    setCargando(
                        true
                    );

                    setError("");

                    const resultado =
                        await obtenerMiCuenta();

                    setDatos(
                        resultado
                    );

                } catch (err) {

                    console.error(
                        "Error cargando portal:",
                        err
                    );

                    setError(
                        err.response?.data
                            ?.mensaje
                        || "No fue posible cargar tu información."
                    );

                } finally {

                    setCargando(
                        false
                    );
                }
            };

        cargar();

    }, []);

    if (cargando) {

        return (

            <div className="cliente-loading">
                Cargando tu información...
            </div>
        );
    }

    if (error) {

        return (

            <div className="alert alert-error">
                {error}
            </div>
        );
    }

    const cliente =
        datos?.cliente;

    const membresia =
        datos?.membresia;

    const planes =
        datos?.planes
        || [];

    return (

        <div className="cliente-page">

            <div className="cliente-hero">

                <span className="page-eyebrow">
                    MI ALPHA
                </span>

                <h1>
                    Hola, {cliente?.nombre}
                </h1>

                <p>
                    Consulta tus servicios,
                    vigencias y planes activos
                    en Alpha Group.
                </p>

            </div>

            <section className="card cliente-profile-card">

                <div className="section-heading">

                    <div>

                        <span className="page-eyebrow">
                            PERFIL
                        </span>

                        <h2>
                            Mis datos
                        </h2>

                    </div>

                    <UserRound
                        size={22}
                    />

                </div>

                <div className="cliente-profile-grid">

                    <div>

                        <UserRound
                            size={18}
                        />

                        <span>
                            Nombre
                        </span>

                        <strong>
                            {
                                cliente?.nombre
                            }{" "}
                            {
                                cliente?.apellidos
                            }
                        </strong>

                    </div>

                    <div>

                        <Phone
                            size={18}
                        />

                        <span>
                            Teléfono
                        </span>

                        <strong>
                            {
                                cliente?.telefono
                                || "No registrado"
                            }
                        </strong>

                    </div>

                    <div>

                        <Mail
                            size={18}
                        />

                        <span>
                            Correo
                        </span>

                        <strong>
                            {
                                cliente?.correo
                                || "No registrado"
                            }
                        </strong>

                    </div>

                </div>

            </section>

            <div className="cliente-services-grid">

                <section className="card cliente-service-card">

                    <div className="cliente-service-icon">

                        <CreditCard
                            size={24}
                        />

                    </div>

                    <span className="page-eyebrow">
                        GIMNASIO
                    </span>

                    <h2>
                        Mi membresía
                    </h2>

                    {membresia ? (

                        <>

                            <strong className="cliente-plan-name">
                                {
                                    membresia.nombreMembresia
                                }
                            </strong>

                            <div className="cliente-service-details">

                                <div>

                                    <span>
                                        Inicio
                                    </span>

                                    <strong>
                                        {
                                            membresia.fechaInicio
                                        }
                                    </strong>

                                </div>

                                <div>

                                    <span>
                                        Fin
                                    </span>

                                    <strong>
                                        {
                                            membresia.fechaFin
                                        }
                                    </strong>

                                </div>

                            </div>

                            <span
                                className={
                                    membresia.estado
                                    === "VIGENTE"
                                        ? "badge badge-vigente"
                                        : membresia.estado
                                        === "PENDIENTE"
                                            ? "badge badge-pendiente"
                                            : "badge badge-vencida"
                                }
                            >
                                {
                                    membresia.estado
                                }
                            </span>

                        </>

                    ) : (

                        <div className="cliente-no-service">

                            No tienes una membresía
                            Gym vigente.

                        </div>
                    )}

                </section>

                <section className="card cliente-service-card">

                    <div className="cliente-service-icon">

                        <Dumbbell
                            size={24}
                        />

                    </div>

                    <span className="page-eyebrow">
                        INDOOR / BARRE
                    </span>

                    <h2>
                        Mis planes
                    </h2>

                    {planes.length === 0 ? (

                        <div className="cliente-no-service">

                            No tienes planes
                            registrados.

                        </div>

                    ) : (

                        <div className="cliente-plans-list">

                            {planes.map(
                                (plan) => (

                                    <div
                                        className="cliente-plan-item"
                                        key={
                                            plan.id
                                        }
                                    >

                                        <div>

                                            <strong>
                                                {
                                                    plan.nombrePlan
                                                }
                                            </strong>

                                            <span>
                                                {
                                                    plan.tipoServicio
                                                }
                                            </span>

                                        </div>

                                        <div className="cliente-plan-meta">

                                            <span>
                                                {
                                                    plan.fechaInicio
                                                }
                                                {" - "}
                                                {
                                                    plan.fechaFin
                                                }
                                            </span>

                                            {plan.cantidadClases
                                                != null
                                                && (

                                                <span>
                                                    {
                                                        plan.clasesDisponibles
                                                    }{" "}
                                                    clases disponibles
                                                </span>
                                            )}

                                        </div>

                                        <span
                                            className={
                                                plan.estado
                                                === "VIGENTE"
                                                    ? "badge badge-vigente"
                                                    : plan.estado
                                                    === "PENDIENTE"
                                                        ? "badge badge-pendiente"
                                                        : "badge badge-vencida"
                                            }
                                        >
                                            {
                                                plan.estado
                                            }
                                        </span>

                                    </div>
                                )
                            )}

                        </div>
                    )}

                </section>

            </div>

            <section className="card cliente-coming-card">

                <CalendarDays
                    size={24}
                />

                <div>

                    <span className="page-eyebrow">
                        PRÓXIMA ETAPA
                    </span>

                    <h2>
                        Reservaciones en línea
                    </h2>

                    <p>
                        Aquí agregaremos la reserva
                        de Indoor Cycling, Barre y
                        Pádel utilizando únicamente
                        la identidad del cliente
                        autenticado.
                    </p>

                </div>

            </section>

        </div>
    );
}

export default PortalCliente;