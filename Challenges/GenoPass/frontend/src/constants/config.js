export const APP_CONFIG = {
    APP_NAME: "GenoPass PRO",
    APP_SUBTITLE: "SISTEMA DE CONTROL DE ACCESOS Y CREDENCIALES",
    DEFAULT_SECTOR: "Operaciones",
    STORAGE_KEYS: {
        GUARD_LOGGED: "guardLogged",
        GUARD_USER: "guardUsername",
    },
    // Only used by `npm run dev` when VITE_API_URL is not set. Production builds
    // must define VITE_API_URL.
    DEV_API_URL: "http://localhost:8080",
    REQUEST_TIMEOUT_MS: 20000,
    // A cold start on the free hosting plan can take close to a minute, so the
    // wake-up ping waits longer than a normal request.
    HEALTH_TIMEOUT_MS: 60000,
};
