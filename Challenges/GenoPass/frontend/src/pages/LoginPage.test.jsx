import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import LoginPage from "./LoginPage";
import { loginGuard, registerGuard } from "../api/guardApi";
import { pingHealth } from "../api/healthApi";
import { ApiError, SERVER_UNREACHABLE_MESSAGE } from "../api/client";
import { APP_CONFIG } from "../constants/config";

vi.mock("../api/guardApi", () => ({ loginGuard: vi.fn(), registerGuard: vi.fn() }));
vi.mock("../api/healthApi", () => ({ pingHealth: vi.fn() }));

const timeoutError = () => new ApiError(SERVER_UNREACHABLE_MESSAGE, { kind: "timeout" });

function renderLogin() {
    return render(
        <MemoryRouter initialEntries={["/login"]}>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/guard" element={<h1>Panel de guardia</h1>} />
            </Routes>
        </MemoryRouter>,
    );
}

async function fillAndSubmit(user, username = "guardia", pin = "1234") {
    await user.type(screen.getByLabelText("Usuario"), username);
    await user.type(screen.getByLabelText("PIN de Seguridad"), pin);
    await user.click(screen.getByRole("button", { name: "Ingresar al Sistema" }));
}

describe("LoginPage", () => {
    beforeEach(() => {
        pingHealth.mockResolvedValue({ data: { status: "UP" } });
    });

    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it("redirects to the guard page when the guard is already logged in", () => {
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.GUARD_LOGGED, "true");
        renderLogin();
        expect(screen.getByRole("heading", { name: "Panel de guardia" })).toBeInTheDocument();
        expect(pingHealth).not.toHaveBeenCalled();
    });

    it("pings the backend health endpoint on mount to wake it up", async () => {
        renderLogin();
        expect(pingHealth).toHaveBeenCalledTimes(1);
        expect(await screen.findByText("Servidor en línea")).toBeInTheDocument();
    });

    it("announces that it is connecting while the health ping is pending", () => {
        pingHealth.mockReturnValue(new Promise(() => {}));
        renderLogin();
        expect(screen.getByRole("status")).toHaveTextContent("Conectando con el servidor");
    });

    it("announces that the server may be starting when the health ping fails", async () => {
        pingHealth.mockRejectedValue(timeoutError());
        renderLogin();
        expect(await screen.findByText(/puede estar iniciándose/i)).toBeInTheDocument();
    });

    it("logs in, stores the session and navigates to the guard page", async () => {
        const user = userEvent.setup();
        loginGuard.mockResolvedValue({ data: "Login successful" });
        renderLogin();
        await fillAndSubmit(user);
        expect(loginGuard).toHaveBeenCalledWith("guardia", "1234");
        expect(await screen.findByRole("heading", { name: "Panel de guardia" })).toBeInTheDocument();
        expect(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.GUARD_LOGGED)).toBe("true");
        expect(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.GUARD_USER)).toBe("guardia");
    });

    it("shows a 'waking up the server' state with a retry when the login times out", async () => {
        const user = userEvent.setup();
        loginGuard.mockRejectedValueOnce(timeoutError());
        renderLogin();
        await fillAndSubmit(user);

        const alert = await screen.findByRole("alert");
        expect(alert).toHaveTextContent("Despertando el servidor");
        expect(alert).toHaveTextContent(SERVER_UNREACHABLE_MESSAGE);
        expect(screen.getByLabelText("Usuario")).toHaveValue("guardia");

        loginGuard.mockResolvedValueOnce({ data: "Login successful" });
        await user.click(screen.getByRole("button", { name: "Reintentar" }));
        expect(loginGuard).toHaveBeenCalledTimes(2);
        expect(await screen.findByRole("heading", { name: "Panel de guardia" })).toBeInTheDocument();
    });

    it("shows the waking state when the gateway reports the server as unavailable", async () => {
        const user = userEvent.setup();
        loginGuard.mockRejectedValue(
            new ApiError("No disponible (HTTP 503)", { kind: "unavailable", status: 503 }),
        );
        renderLogin();
        await fillAndSubmit(user);
        expect(await screen.findByRole("button", { name: "Reintentar" })).toBeInTheDocument();
    });

    it("shows invalid credentials without offering a retry", async () => {
        const user = userEvent.setup();
        loginGuard.mockRejectedValue(
            new ApiError("Usuario o PIN incorrectos.", { kind: "auth", status: 401 }),
        );
        renderLogin();
        await fillAndSubmit(user);
        expect(await screen.findByRole("alert")).toHaveTextContent("Usuario o PIN incorrectos.");
        expect(screen.queryByRole("button", { name: "Reintentar" })).not.toBeInTheDocument();
        expect(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.GUARD_LOGGED)).toBeNull();
    });

    it("falls back to a default message when the error has none", async () => {
        const user = userEvent.setup();
        loginGuard.mockRejectedValue(new Error(""));
        renderLogin();
        await fillAndSubmit(user);
        expect(await screen.findByRole("alert")).toHaveTextContent("Credenciales inválidas");
    });

    it("requires both username and PIN", async () => {
        const user = userEvent.setup();
        renderLogin();
        await user.click(screen.getByRole("button", { name: "Ingresar al Sistema" }));
        expect(screen.getByRole("alert")).toHaveTextContent("Por favor complete usuario y PIN");
        expect(loginGuard).not.toHaveBeenCalled();
    });

    it("hides the demo credentials box when the demo env variables are not set", () => {
        vi.stubEnv("VITE_DEMO_USERNAME", "");
        vi.stubEnv("VITE_DEMO_PIN", "");
        renderLogin();
        expect(screen.queryByRole("button", { name: /credenciales Demo/i })).not.toBeInTheDocument();
    });

    it("fills the form with the demo credentials taken from the env", async () => {
        const user = userEvent.setup();
        vi.stubEnv("VITE_DEMO_USERNAME", "demo-user");
        vi.stubEnv("VITE_DEMO_PIN", "9999");
        renderLogin();
        await user.click(screen.getByRole("button", { name: /credenciales Demo/i }));
        expect(screen.getByLabelText("Usuario")).toHaveValue("demo-user");
        expect(screen.getByLabelText("PIN de Seguridad")).toHaveValue("9999");
    });

    it("registers a new guard and switches back to login mode", async () => {
        const user = userEvent.setup();
        registerGuard.mockResolvedValue({ data: {} });
        renderLogin();
        await user.click(screen.getByRole("button", { name: "Registrar Guardia" }));
        await user.type(screen.getByLabelText("Usuario"), "nuevo");
        await user.type(screen.getByLabelText("PIN de Seguridad"), "4321");
        await user.click(screen.getByRole("button", { name: "Crear Cuenta de Guardia" }));
        expect(registerGuard).toHaveBeenCalledWith("nuevo", "4321");
        expect(await screen.findByText(/Guardia registrado con éxito/)).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Ingresar al Sistema" })).toBeInTheDocument();
    });

    it("shows the registration error", async () => {
        const user = userEvent.setup();
        registerGuard.mockRejectedValueOnce(new Error("Guard username already exists"));
        renderLogin();
        await user.click(screen.getByRole("button", { name: "Registrar Guardia" }));
        await user.type(screen.getByLabelText("Usuario"), "nuevo");
        await user.type(screen.getByLabelText("PIN de Seguridad"), "4321");
        await user.click(screen.getByRole("button", { name: "Crear Cuenta de Guardia" }));
        expect(await screen.findByRole("alert")).toHaveTextContent("Guard username already exists");

        registerGuard.mockRejectedValueOnce(new Error(""));
        await user.click(screen.getByRole("button", { name: "Crear Cuenta de Guardia" }));
        expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo registrar el guardia");

        await user.click(screen.getByRole("button", { name: "Iniciar Sesión" }));
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
});
