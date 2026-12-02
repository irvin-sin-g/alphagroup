import {
    CalendarDays,
    CalendarRange,
    ChevronRight,
    Clock3,
    Dumbbell,
    Users,
} from "lucide-react";

import {
    Link,
} from "react-router-dom";

function Reservaciones() {

    const opciones = [
        {
            titulo:
                "Reservar clase",

            descripcion:
                "Indoor Cycling y Barre en una sola interfaz.",

            ruta:
                "/reservaciones/clases",

            icono:
                Dumbbell,
        },
        {
            titulo:
                "Programación",

            descripcion:
                "Grupos, calendario, sesiones e inscritos.",

            ruta:
                "/reservaciones/programacion",

            icono:
                CalendarRange,
        },
        {
            titulo:
                "Pádel",

            descripcion:
                "Reservaciones de canchas y renta de equipo.",

            ruta:
                "/reservaciones/padel",

            icono:
                CalendarDays,
        },
        {
            titulo:
                "Instructores",

            descripcion:
                "Personal y especialidades de las clases.",

            ruta:
                "/reservaciones/instructores",

            icono:
                Users,
        },
    ];

    return (
        <div className="page">

            <div className="page-header">

                <div>

                    <span className="page-eyebrow">
                        ALPHA GROUP
                    </span>

                    <h1>
                        Reservaciones
                    </h1>

                    <p>
                        Gestión de clases, grupos
                        y canchas.
                    </p>

                </div>

            </div>

            <div className="reservation-home-grid">

                {opciones.map(
                    opcion => {

                        const Icon =
                            opcion.icono;

                        return (

                            <Link
                                key={
                                    opcion.ruta
                                }
                                to={
                                    opcion.ruta
                                }
                                className="reservation-home-card"
                            >

                                <div className="reservation-home-icon">

                                    <Icon
                                        size={25}
                                    />

                                </div>

                                <div>

                                    <h2>
                                        {
                                            opcion.titulo
                                        }
                                    </h2>

                                    <p>
                                        {
                                            opcion.descripcion
                                        }
                                    </p>

                                </div>

                                <ChevronRight
                                    size={18}
                                />

                            </Link>
                        );
                    }
                )}

            </div>

            <div className="reservation-help">

                <Clock3 size={20} />

                <div>

                    <strong>
                        Operación rápida
                    </strong>

                    <span>
                        La reservación diaria está separada
                        de la programación administrativa.
                    </span>

                </div>

            </div>

        </div>
    );
}

export default Reservaciones;