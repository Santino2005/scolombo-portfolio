import axios from "axios";
import { APP_CONFIG } from "../constants/config";

export const SERVER_UNREACHABLE_MESSAGE =
    "El servidor no responde. Puede estar iniciándose (plan gratuito): probá de nuevo en un minuto.";
export const INVALID_CREDENTIALS_MESSAGE = "Usuario o PIN incorrectos.";

const TIMEOUT_CODES = new Set(["ECONNABORTED", "ETIMEDOUT"]);
const GATEWAY_STATUSES = new Set([502, 503, 504]);

export function resolveApiBaseUrl(env) {
    if (env.VITE_API_URL) return env.VITE_API_URL;
    if (env.DEV) return APP_CONFIG.DEV_API_URL;
    return "";
}

/** Error thrown by every API call. `kind` lets the UI react to the cause. */
export class ApiError extends Error {
    constructor(message, { kind, status } = {}) {
        super(message);
        this.name = "ApiError";
        this.kind = kind;
        this.status = status;
    }
}

function readableText(value) {
    if (typeof value !== "string") return "";
    const text = value.trim();
    // Proxies (Render, Vercel) answer some errors with an HTML page.
    return text.startsWith("<") ? "" : text;
}

function apiMessage(data) {
    return readableText(data?.message) || readableText(data);
}

export function toApiError(error) {
    const response = error.response;

    if (!response) {
        const kind = TIMEOUT_CODES.has(error.code) ? "timeout" : "network";
        return new ApiError(SERVER_UNREACHABLE_MESSAGE, { kind });
    }

    const { status, data } = response;

    if (status === 401 || status === 403) {
        return new ApiError(INVALID_CREDENTIALS_MESSAGE, { kind: "auth", status });
    }

    if (GATEWAY_STATUSES.has(status)) {
        return new ApiError(
            `El servidor no está disponible en este momento (HTTP ${status}). Puede estar iniciándose: probá de nuevo en un minuto.`,
            { kind: "unavailable", status },
        );
    }

    if (status >= 500) {
        return new ApiError(
            apiMessage(data) || `Error interno del servidor (HTTP ${status}). Probá de nuevo más tarde.`,
            { kind: "server", status },
        );
    }

    return new ApiError(apiMessage(data) || `Error en la petición (HTTP ${status}).`, {
        kind: "http",
        status,
    });
}

export const api = axios.create({
    baseURL: resolveApiBaseUrl(import.meta.env),
    timeout: APP_CONFIG.REQUEST_TIMEOUT_MS,
    // No default Content-Type: axios picks JSON for plain objects and multipart
    // for FormData. Forcing JSON here turned the visitor photo upload into "{}".
});

api.interceptors.response.use(
    (response) => response,
    (error) => Promise.reject(toApiError(error)),
);
