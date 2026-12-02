import axios
    from "axios";
import { API_SERVICIOS } from "../config/urls";

const api =
    axios.create({
        baseURL:
            API_SERVICIOS,

        withCredentials:
            true,

        xsrfCookieName:
            "XSRF-TOKEN",

        xsrfHeaderName:
            "X-XSRF-TOKEN",

        withXSRFToken:
            true,

        headers: {
            "Content-Type":
                "application/json",
        },
    });

let csrfPendiente;

api.interceptors.request.use(async (config) => {
    const metodo = config.method?.toUpperCase() || "GET";
    const tieneCookie = document.cookie.split(";")
        .some((cookie) => cookie.trim().startsWith("XSRF-TOKEN="));

    if (!["GET", "HEAD", "OPTIONS", "TRACE"].includes(metodo) && !tieneCookie) {
        csrfPendiente ??= api.get("/auth/csrf").finally(() => {
            csrfPendiente = undefined;
        });
        await csrfPendiente;
    }
    return config;
});

export default api;
