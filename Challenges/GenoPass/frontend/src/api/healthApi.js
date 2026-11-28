import { api } from "./client";
import { APP_CONFIG } from "../constants/config";

/** Wakes the backend (free hosting plans sleep when idle) and checks it is up. */
export function pingHealth() {
    return api.get("/health", { timeout: APP_CONFIG.HEALTH_TIMEOUT_MS });
}
