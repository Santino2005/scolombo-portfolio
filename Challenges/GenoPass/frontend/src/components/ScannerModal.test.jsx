import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ScannerModal from "./ScannerModal";
import { registerExit } from "../api/visitApi";

const scanners = vi.hoisted(() => []);

// html5-qrcode drives the real camera and DOM canvas; replace it with a fake
// that exposes the success callback so tests can "scan" a token.
vi.mock("html5-qrcode", () => ({
    Html5QrcodeScanner: class {
        constructor(elementId, config) {
            this.elementId = elementId;
            this.config = config;
            this.clear = vi.fn().mockResolvedValue(undefined);
            this.render = vi.fn((onSuccess, onFailure) => {
                this.onSuccess = onSuccess;
                this.onFailure = onFailure;
            });
            scanners.push(this);
        }
    },
}));

vi.mock("../api/visitApi", () => ({ registerExit: vi.fn() }));

const lastScanner = () => scanners.at(-1);

describe("ScannerModal", () => {
    beforeEach(() => {
        scanners.length = 0;
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("mounts the scanner into the modal and clears it on unmount", () => {
        const { unmount } = render(<ScannerModal onClose={vi.fn()} />);
        expect(lastScanner().elementId).toBe("qr-reader-modal");
        expect(screen.getByText(/Apunta la cámara/)).toBeInTheDocument();
        lastScanner().onFailure("no QR in frame");
        unmount();
        expect(lastScanner().clear).toHaveBeenCalled();
    });

    it("registers the exit for a scanned QR and closes", async () => {
        registerExit.mockResolvedValue({ data: {} });
        const onClose = vi.fn();
        render(<ScannerModal onClose={onClose} />);

        await act(async () => {
            await lastScanner().onSuccess("tok-1");
        });
        expect(registerExit).toHaveBeenCalledWith("tok-1");
        expect(screen.getByText("Salida registrada exitosamente")).toBeInTheDocument();

        // A second frame with the same QR must not register the exit twice.
        await act(async () => {
            await lastScanner().onSuccess("tok-1");
        });
        expect(registerExit).toHaveBeenCalledTimes(1);

        await act(async () => {
            await vi.advanceTimersByTimeAsync(1200);
        });
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("shows the error and resumes scanning after a failed exit", async () => {
        registerExit.mockRejectedValueOnce(new Error("Visita ya cerrada"));
        render(<ScannerModal onClose={vi.fn()} />);

        await act(async () => {
            await lastScanner().onSuccess("tok-1");
        });
        expect(screen.getByText("Visita ya cerrada")).toBeInTheDocument();

        await act(async () => {
            await vi.advanceTimersByTimeAsync(2500);
        });
        expect(screen.getByText(/Apunta la cámara/)).toBeInTheDocument();

        registerExit.mockRejectedValueOnce(new Error(""));
        await act(async () => {
            await lastScanner().onSuccess("tok-2");
        });
        expect(screen.getByText("QR inválido o visita ya cerrada")).toBeInTheDocument();
    });

    it("closes from the backdrop and the cancel buttons, not from the content", () => {
        const onClose = vi.fn();
        render(<ScannerModal onClose={onClose} />);
        fireEvent.click(screen.getByText("Escanear QR de Salida"));
        expect(onClose).not.toHaveBeenCalled();
        fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
        fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
        fireEvent.click(screen.getByRole("dialog"));
        expect(onClose).toHaveBeenCalledTimes(3);
    });

    it("keeps a single scanner when the parent passes a new onClose", () => {
        const { rerender } = render(<ScannerModal onClose={vi.fn()} />);
        rerender(<ScannerModal onClose={vi.fn()} />);
        expect(scanners).toHaveLength(1);
    });
});
