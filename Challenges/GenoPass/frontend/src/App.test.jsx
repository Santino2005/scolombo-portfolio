import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import App from "./App";
import { APP_CONFIG } from "./constants/config";

vi.mock("./api/healthApi", () => ({ pingHealth: vi.fn(() => new Promise(() => {})) }));
vi.mock("./api/visitApi", () => ({
    getTodayVisits: vi.fn().mockResolvedValue({ data: [] }),
    getVisitHistory: vi.fn().mockResolvedValue({ data: [] }),
    downloadVisitHistoryExcel: vi.fn(),
    registerEntry: vi.fn(),
    registerExit: vi.fn(),
    getActiveCredentialByDni: vi.fn(),
}));
vi.mock("./api/visitorApi", () => ({
    countVisitors: vi.fn().mockResolvedValue({ data: 0 }),
    createVisitor: vi.fn(),
    findVisitorByDni: vi.fn(),
}));

function renderAt(path) {
    window.history.pushState({}, "", path);
    return render(<App />);
}

describe("App routing", () => {
    it("sends unknown routes to the login page", () => {
        renderAt("/no-existe");
        expect(window.location.pathname).toBe("/login");
        expect(screen.getByRole("button", { name: "Ingresar al Sistema" })).toBeInTheDocument();
    });

    it("protects the guard and visitor pages", () => {
        renderAt("/visitor");
        expect(window.location.pathname).toBe("/login");
    });

    it("renders the guard page for a logged-in guard", async () => {
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.GUARD_LOGGED, "true");
        renderAt("/guard");
        expect(await screen.findByText("Registro de Visitas en Vivo")).toBeInTheDocument();
    });

    it("renders the visitor portal for a logged-in guard", () => {
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.GUARD_LOGGED, "true");
        renderAt("/visitor");
        expect(screen.getByText("Portal de Autogestión")).toBeInTheDocument();
    });

    it("redirects /login to the guard page when already logged in", async () => {
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.GUARD_LOGGED, "true");
        renderAt("/login");
        expect(window.location.pathname).toBe("/guard");
        expect(await screen.findByText("Registro de Visitas en Vivo")).toBeInTheDocument();
    });
});
