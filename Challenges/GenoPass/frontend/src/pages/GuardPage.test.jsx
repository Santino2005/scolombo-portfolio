import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import GuardPage from "./GuardPage";
import { downloadVisitHistoryExcel, getTodayVisits, getVisitHistory, registerEntry } from "../api/visitApi";
import { countVisitors, createVisitor, findVisitorByDni } from "../api/visitorApi";
import { activeVisit, finishedVisit } from "../test/fixtures";

vi.mock("../api/visitApi", () => ({
    registerEntry: vi.fn(),
    getTodayVisits: vi.fn(),
    getVisitHistory: vi.fn(),
    downloadVisitHistoryExcel: vi.fn(),
}));
vi.mock("../api/visitorApi", () => ({
    createVisitor: vi.fn(),
    findVisitorByDni: vi.fn(),
    countVisitors: vi.fn(),
}));
// Camera and QR scanner have their own tests; here they are simple stand-ins.
vi.mock("../components/CameraCapture", () => ({
    default: ({ onCapture }) => (
        <button type="button" onClick={() => onCapture(new File(["x"], "p.jpg", { type: "image/jpeg" }))}>
            Simular foto
        </button>
    ),
}));
vi.mock("../components/ScannerModal", () => ({
    default: ({ onClose }) => (
        <div role="dialog" aria-label="Escáner">
            <button type="button" onClick={onClose}>
                Cerrar escáner
            </button>
        </div>
    ),
}));

function renderGuard() {
    return render(
        <MemoryRouter initialEntries={["/guard"]}>
            <GuardPage />
        </MemoryRouter>,
    );
}

const metric = (label) => screen.getByText(label).previousElementSibling;
const dniInput = () => screen.getByPlaceholderText("Ej: 40123456");

describe("GuardPage", () => {
    beforeEach(() => {
        getTodayVisits.mockResolvedValue({ data: [activeVisit] });
        getVisitHistory.mockResolvedValue({ data: [activeVisit, finishedVisit] });
        countVisitors.mockResolvedValue({ data: 12 });
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("loads the dashboard metrics and the visit history", async () => {
        renderGuard();
        expect(await screen.findByText("Ana Pérez")).toBeInTheDocument();
        expect(metric("Ingresos de Hoy")).toHaveTextContent("1");
        expect(metric("Visitantes Activos")).toHaveTextContent("1");
        expect(metric("Total en Base de Datos")).toHaveTextContent("12");
        expect(screen.getByText("Activo")).toBeInTheDocument();
        expect(screen.getByText("Finalizado")).toBeInTheDocument();
        expect(screen.getByText("Sector desconocido")).toHaveClass("badge-cyan");
    });

    it("handles empty dashboard responses and logs failures", async () => {
        getTodayVisits.mockResolvedValueOnce({ data: null });
        getVisitHistory.mockResolvedValueOnce({ data: null });
        countVisitors.mockResolvedValueOnce({ data: null });
        const { unmount } = renderGuard();
        expect(await screen.findByText("No se encontraron registros de visitas")).toBeInTheDocument();
        expect(metric("Total en Base de Datos")).toHaveTextContent("0");
        unmount();

        const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
        getTodayVisits.mockRejectedValueOnce(new Error("down"));
        renderGuard();
        await vi.waitFor(() => expect(consoleError).toHaveBeenCalled());
    });

    it("filters the history table", async () => {
        const user = userEvent.setup();
        getVisitHistory.mockResolvedValue({
            data: [activeVisit, finishedVisit, { id: 3, qrToken: "t3", exitTime: "x" }],
        });
        renderGuard();
        await screen.findByText("Ana Pérez");

        const filter = screen.getByPlaceholderText(/Filtrar por DNI/);
        await user.type(filter, "wayne");
        expect(screen.queryByText("Ana Pérez")).not.toBeInTheDocument();
        expect(screen.getByText("Bruno Díaz")).toBeInTheDocument();

        await user.clear(filter);
        await user.type(filter, "logís");
        expect(screen.getByText("Ana Pérez")).toBeInTheDocument();

        await user.clear(filter);
        await user.type(filter, "zzz");
        expect(screen.getByText("No se encontraron registros de visitas")).toBeInTheDocument();
    });

    it("opens the credential of an active visit from the table", async () => {
        const user = userEvent.setup();
        renderGuard();
        await user.click(await screen.findByRole("button", { name: /Ver Pase/ }));
        const modal = screen.getByRole("dialog");
        expect(within(modal).getByRole("heading", { name: "Pase de Acceso Generado" })).toBeInTheDocument();
        await user.click(within(modal).getAllByRole("button", { name: "Cerrar" })[0]);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("asks for a DNI before searching", async () => {
        const user = userEvent.setup();
        renderGuard();
        await user.click(screen.getByRole("button", { name: /Buscar/ }));
        expect(screen.getByText("Ingrese un DNI para buscar")).toBeInTheDocument();
        expect(findVisitorByDni).not.toHaveBeenCalled();
    });

    it("fills the form with a found visitor (search on Enter)", async () => {
        const user = userEvent.setup();
        findVisitorByDni.mockResolvedValue({
            data: {
                fullName: "Ana Pérez",
                company: "ACME",
                sector: "Logística",
                photoUrl: "https://x/a.jpg",
            },
        });
        renderGuard();
        await user.type(dniInput(), " 40123456 {Enter}");
        expect(findVisitorByDni).toHaveBeenCalledWith("40123456");
        expect(await screen.findByText("Visitante encontrado: Ana Pérez")).toBeInTheDocument();
        expect(screen.getByPlaceholderText("Nombre del visitante")).toHaveValue("Ana Pérez");
        expect(screen.getByPlaceholderText("Empresa o procedencia")).toHaveValue("ACME");
        expect(screen.getByRole("combobox")).toHaveValue("Logística");
        expect(screen.getByRole("img", { name: "Foto existente" })).toBeInTheDocument();
    });

    it("uses defaults for missing visitor fields", async () => {
        const user = userEvent.setup();
        findVisitorByDni.mockResolvedValue({ data: {} });
        renderGuard();
        await user.type(dniInput(), "1");
        await user.click(screen.getByRole("button", { name: /Buscar/ }));
        await screen.findByText(/Visitante encontrado/);
        expect(screen.getByRole("combobox")).toHaveValue("Operaciones");
        expect(screen.queryByRole("img", { name: "Foto existente" })).not.toBeInTheDocument();
    });

    it("tells when the visitor is not registered", async () => {
        const user = userEvent.setup();
        findVisitorByDni.mockRejectedValueOnce(new Error("Visitante no encontrado"));
        renderGuard();
        await user.type(dniInput(), "1");
        await user.click(screen.getByRole("button", { name: /Buscar/ }));
        expect(await screen.findByText("Visitante no encontrado")).toBeInTheDocument();

        findVisitorByDni.mockRejectedValueOnce(new Error(""));
        await user.click(screen.getByRole("button", { name: /Buscar/ }));
        expect(await screen.findByText("Visitante no registrado previamente")).toBeInTheDocument();
    });

    it("validates and registers a new visitor", async () => {
        const user = userEvent.setup();
        createVisitor.mockResolvedValue({ data: {} });
        renderGuard();

        await user.click(screen.getByRole("button", { name: /Registrar Datos/ }));
        expect(screen.getByText("DNI, Nombre Completo y Empresa son obligatorios")).toBeInTheDocument();

        await user.type(dniInput(), "40123456");
        await user.type(screen.getByPlaceholderText("Nombre del visitante"), "Ana Pérez");
        await user.type(screen.getByPlaceholderText("Empresa o procedencia"), "ACME");
        await user.selectOptions(screen.getByRole("combobox"), "Almacén");
        await user.click(screen.getByRole("button", { name: /Registrar Datos/ }));
        expect(screen.getByText("Es necesario capturar una foto del visitante")).toBeInTheDocument();

        await user.click(screen.getByRole("button", { name: "Simular foto" }));
        await user.click(screen.getByRole("button", { name: /Registrar Datos/ }));
        expect(createVisitor).toHaveBeenCalledWith(
            expect.objectContaining({ dni: "40123456", sector: "Almacén", photo: expect.any(File) }),
        );
        expect(await screen.findByText("Visitante registrado exitosamente")).toBeInTheDocument();
        expect(getVisitHistory).toHaveBeenCalledTimes(2);
    });

    it("shows a registration error", async () => {
        const user = userEvent.setup();
        createVisitor.mockRejectedValueOnce(new Error("DNI duplicado"));
        renderGuard();
        await user.type(dniInput(), "1");
        await user.type(screen.getByPlaceholderText("Nombre del visitante"), "A");
        await user.type(screen.getByPlaceholderText("Empresa o procedencia"), "B");
        await user.click(screen.getByRole("button", { name: "Simular foto" }));
        await user.click(screen.getByRole("button", { name: /Registrar Datos/ }));
        expect(await screen.findByText("DNI duplicado")).toBeInTheDocument();

        createVisitor.mockRejectedValueOnce(new Error(""));
        await user.click(screen.getByRole("button", { name: /Registrar Datos/ }));
        expect(await screen.findByText("No se pudo registrar el visitante")).toBeInTheDocument();
    });

    it("generates an access credential", async () => {
        const user = userEvent.setup();
        registerEntry.mockResolvedValue({ data: activeVisit });
        renderGuard();

        await user.click(screen.getByRole("button", { name: /Generar Credencial/ }));
        expect(screen.getByText("Ingrese el DNI del visitante para generar su pase")).toBeInTheDocument();

        await user.type(dniInput(), "40123456");
        await user.click(screen.getByRole("button", { name: /Generar Credencial/ }));
        expect(registerEntry).toHaveBeenCalledWith("40123456", "Operaciones");
        expect(await screen.findByRole("heading", { name: "Pase de Acceso Generado" })).toBeInTheDocument();
        expect(screen.getByText("Pase de ingreso generado")).toBeInTheDocument();
    });

    it("shows a credential error", async () => {
        const user = userEvent.setup();
        registerEntry.mockRejectedValueOnce(new Error("Ya tiene una visita activa"));
        renderGuard();
        await user.type(dniInput(), "1");
        await user.click(screen.getByRole("button", { name: /Generar Credencial/ }));
        expect(await screen.findByText("Ya tiene una visita activa")).toBeInTheDocument();

        registerEntry.mockRejectedValueOnce(new Error(""));
        await user.click(screen.getByRole("button", { name: /Generar Credencial/ }));
        expect(await screen.findByText(/Error al generar credencial/)).toBeInTheDocument();
    });

    it("downloads the history as an Excel file", async () => {
        const user = userEvent.setup();
        downloadVisitHistoryExcel.mockResolvedValue({ data: "xlsx-bytes" });
        URL.createObjectURL = vi.fn(() => "blob:xlsx");
        URL.revokeObjectURL = vi.fn();
        const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
        renderGuard();

        await user.click(screen.getByRole("button", { name: /Exportar/ }));
        expect(await screen.findByText("Excel descargado correctamente")).toBeInTheDocument();
        expect(click).toHaveBeenCalled();
        expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:xlsx");
        delete URL.createObjectURL;
        delete URL.revokeObjectURL;
    });

    it("reports a failed export", async () => {
        const user = userEvent.setup();
        downloadVisitHistoryExcel.mockRejectedValue(new Error("x"));
        renderGuard();
        await user.click(screen.getByRole("button", { name: /Exportar/ }));
        expect(await screen.findByText("No se pudo exportar el historial")).toBeInTheDocument();
    });

    it("clears the form", async () => {
        const user = userEvent.setup();
        renderGuard();
        await user.type(dniInput(), "40123456");
        await user.click(screen.getByRole("button", { name: /Limpiar/ }));
        expect(dniInput()).toHaveValue("");
        expect(screen.getByText("Formulario reiniciado")).toBeInTheDocument();
    });

    it("opens the exit scanner and reloads the dashboard when it closes", async () => {
        const user = userEvent.setup();
        renderGuard();
        await screen.findByText("Ana Pérez");
        await user.click(screen.getByRole("button", { name: /Escanear QR de Salida/ }));
        await user.click(screen.getByRole("button", { name: "Cerrar escáner" }));
        expect(screen.queryByRole("dialog", { name: "Escáner" })).not.toBeInTheDocument();
        await vi.waitFor(() => expect(getVisitHistory).toHaveBeenCalledTimes(2));
    });

    it("hides the feedback banner after a few seconds", async () => {
        vi.useFakeTimers({ shouldAdvanceTime: true });
        const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
        renderGuard();
        await user.click(screen.getByRole("button", { name: /Limpiar/ }));
        expect(screen.getByText("Formulario reiniciado")).toBeInTheDocument();
        await act(async () => {
            await vi.advanceTimersByTimeAsync(4000);
        });
        expect(screen.queryByText("Formulario reiniciado")).not.toBeInTheDocument();
    });
});
