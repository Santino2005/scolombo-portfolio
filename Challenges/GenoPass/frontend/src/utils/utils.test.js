import { describe, expect, it } from "vitest";
import { formatDate, formatDateTime, formatTime } from "./dateFormatter";
import { getDemoCredentials } from "./demoCredentials";
import { clearGuardSession, isGuardLogged, saveGuardSession } from "./session";
import { APP_CONFIG } from "../constants/config";

describe("dateFormatter", () => {
    const iso = "2026-11-27T10:05:00";

    it("formats dates and times in es-AR", () => {
        expect(formatDate(iso)).toBe("27/11/2026");
        expect(formatTime(iso)).toMatch(/^10:05/);
        expect(formatDateTime(iso)).toMatch(/^27\/11\/2026 10:05/);
    });

    it.each([formatDate, formatTime, formatDateTime])("returns '-' for empty values (%o)", (fn) => {
        expect(fn(null)).toBe("-");
        expect(fn("")).toBe("-");
    });

    it("returns '-' for invalid dates", () => {
        expect(formatDate("not-a-date")).toBe("-");
        expect(formatTime("not-a-date")).toBe("-");
    });
});

describe("session", () => {
    it("saves, reads and clears the guard session", () => {
        expect(isGuardLogged()).toBe(false);
        saveGuardSession("guardia");
        expect(isGuardLogged()).toBe(true);
        expect(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.GUARD_USER)).toBe("guardia");
        clearGuardSession();
        expect(isGuardLogged()).toBe(false);
        expect(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.GUARD_USER)).toBeNull();
    });
});

describe("getDemoCredentials", () => {
    it("returns the credentials when both variables are set", () => {
        expect(getDemoCredentials({ VITE_DEMO_USERNAME: " demo ", VITE_DEMO_PIN: "1111" })).toEqual({
            username: "demo",
            pin: "1111",
        });
    });

    it("returns null when any variable is missing or blank", () => {
        expect(getDemoCredentials({})).toBeNull();
        expect(getDemoCredentials({ VITE_DEMO_USERNAME: "demo" })).toBeNull();
        expect(getDemoCredentials({ VITE_DEMO_USERNAME: "demo", VITE_DEMO_PIN: "  " })).toBeNull();
    });

    it("reads import.meta.env by default", () => {
        expect(() => getDemoCredentials()).not.toThrow();
    });
});
