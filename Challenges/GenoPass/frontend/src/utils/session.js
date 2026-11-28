import { APP_CONFIG } from "../constants/config";

const { GUARD_LOGGED, GUARD_USER } = APP_CONFIG.STORAGE_KEYS;

export function isGuardLogged() {
    return localStorage.getItem(GUARD_LOGGED) === "true";
}

export function saveGuardSession(username) {
    localStorage.setItem(GUARD_LOGGED, "true");
    localStorage.setItem(GUARD_USER, username);
}

export function clearGuardSession() {
    localStorage.removeItem(GUARD_LOGGED);
    localStorage.removeItem(GUARD_USER);
}
