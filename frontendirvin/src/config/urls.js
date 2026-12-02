export const API_SERVICIOS = (
    import.meta.env.VITE_API_SERVICIOS || "/servicios-api"
).replace(/\/+$/, "");

export const API_COMPLEMENTARIOS = (
    import.meta.env.VITE_API_COMPLEMENTARIOS || "/api"
).replace(/\/+$/, "");

const FRONT_COMPLEMENTARIOS =
    import.meta.env.VITE_FRONT_COMPLEMENTARIOS
    || (import.meta.env.DEV ? "http://localhost:5174" : "/complementarios");

const construirUrl = (
    base,
    ruta = ""
) => {

    const baseLimpia =
        base.replace(
            /\/+$/,
            ""
        );

    const rutaLimpia =
        ruta
            ? `/${String(ruta).replace(/^\/+/, "")}`
            : "";

    return `${baseLimpia}${rutaLimpia}`;
};

const urlComplementarios = (
    ruta = ""
) => {

    return construirUrl(
        FRONT_COMPLEMENTARIOS,
        ruta
    );
};

export {
    FRONT_COMPLEMENTARIOS,
    urlComplementarios,
};
