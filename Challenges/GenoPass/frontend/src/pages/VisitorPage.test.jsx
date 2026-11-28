import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import VisitorPage from "./VisitorPage";
import { getActiveCredentialByDni, registerEntry } from "../api/visitApi";
import { findVisitorByDni } from "../api/visitorApi";
import { activeVisit } from "../test/fixtures";

vi.mock("../api/visitApi", () => ({ getActiveCredentialByDni: vi.fn(), registerEntry: vi.fn() }));
vi.mock("../api/visitorApi", () => ({ findVisitorByDni: vi.fn() }));

function renderVisitor() {
    return render(
        <MemoryRouter initialEntries={["/visitor"]}>
            <VisitorPage />
        </MemoryRouter>,
    );
}

const dniInput = () => screen.getByPlaceholderText("Ej: 40123456");

describe("VisitorPage", () => {
    it.each([/Verificar/, /Generar Pase/, /Ver Mi Credencial/])(
        "asks for the DNI before '%s'",
        async (buttonName) => {
            const user = userEvent.setup();
            renderVisitor();
            await user.click(screen.getByRole("button", { name: buttonName }));
            expect(screen.getByText("Por favor ingrese su número de DNI")).toBeInTheDocument();
        },
    );

    it("greets a registered visitor with their photo", async () => {
        const user = userEvent.setup();
        findVisitorByDni.mockResolvedValue({
            data: { fullName: "Ana Pérez", company: "ACME", photoUrl: "https://x/a.jpg" },
        });
        renderVisitor();
        await user.type(dniInput(), " 40123456 ");
        await user.click(screen.getByRole("button", { name: /Verificar/ }));
        expect(findVisitorByDni).toHaveBeenCalledWith("40123456");
        expect(await screen.findByText(/Hola Ana Pérez/)).toBeInTheDocument();
        expect(screen.getByRole("img", { name: "Foto" })).toHaveAttribute("src", "https://x/a.jpg");
        expect(screen.getByText("ACME")).toBeInTheDocument();

        await user.type(dniInput(), "9");
        expect(screen.queryByText("ACME")).not.toBeInTheDocument();
    });

    it("checks the DNI when the field loses focus and shows a placeholder avatar", async () => {
        const user = userEvent.setup();
        findVisitorByDni.mockResolvedValue({ data: { fullName: "Bruno", company: "Wayne" } });
        renderVisitor();
        await user.tab();
        expect(findVisitorByDni).not.toHaveBeenCalled();
        await user.type(dniInput(), "30111222");
        await user.tab();
        expect(await screen.findByText("Wayne")).toBeInTheDocument();
        expect(screen.queryByRole("img", { name: "Foto" })).not.toBeInTheDocument();
    });

    it("tells unregistered visitors to go to the guard desk", async () => {
        const user = userEvent.setup();
        findVisitorByDni.mockRejectedValue(new Error("404"));
        renderVisitor();
        await user.type(dniInput(), "1");
        await user.click(screen.getByRole("button", { name: /Verificar/ }));
        expect(await screen.findByText(/DNI no registrado/)).toBeInTheDocument();
    });

    it("generates an entry pass for the selected sector", async () => {
        const user = userEvent.setup();
        registerEntry.mockResolvedValue({ data: activeVisit });
        findVisitorByDni.mockResolvedValue({ data: { fullName: "Ana" } });
        renderVisitor();
        await user.type(dniInput(), "40123456");
        await user.selectOptions(screen.getByRole("combobox"), "Recepción");
        await user.click(screen.getByRole("button", { name: /Generar Pase/ }));
        expect(registerEntry).toHaveBeenCalledWith("40123456", "Recepción");
        expect(await screen.findByRole("heading", { name: "Pase de Acceso Generado" })).toBeInTheDocument();

        await user.click(screen.getAllByRole("button", { name: "Cerrar" })[0]);
        expect(screen.queryByRole("heading", { name: "Pase de Acceso Generado" })).not.toBeInTheDocument();
    });

    it("shows why the pass could not be generated", async () => {
        const user = userEvent.setup();
        findVisitorByDni.mockResolvedValue({ data: { fullName: "Ana" } });
        registerEntry.mockRejectedValueOnce(new Error("Ya tiene una visita activa"));
        renderVisitor();
        await user.type(dniInput(), "1");
        await user.click(screen.getByRole("button", { name: /Generar Pase/ }));
        expect(await screen.findByText("Ya tiene una visita activa")).toBeInTheDocument();

        registerEntry.mockRejectedValueOnce(new Error(""));
        await user.click(screen.getByRole("button", { name: /Generar Pase/ }));
        expect(await screen.findByText(/No se pudo generar el QR de ingreso/)).toBeInTheDocument();
    });

    it("shows the active credential or explains there is none", async () => {
        const user = userEvent.setup();
        findVisitorByDni.mockResolvedValue({ data: { fullName: "Ana" } });
        getActiveCredentialByDni.mockRejectedValueOnce(new Error("404"));
        renderVisitor();
        await user.type(dniInput(), "40123456");
        await user.click(screen.getByRole("button", { name: /Ver Mi Credencial/ }));
        expect(await screen.findByText(/No posee ninguna credencial activa/)).toBeInTheDocument();

        getActiveCredentialByDni.mockResolvedValueOnce({ data: activeVisit });
        await user.click(screen.getByRole("button", { name: /Ver Mi Credencial/ }));
        expect(await screen.findByText("Credencial activa encontrada")).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "Pase de Acceso Generado" })).toBeInTheDocument();
    });
});
