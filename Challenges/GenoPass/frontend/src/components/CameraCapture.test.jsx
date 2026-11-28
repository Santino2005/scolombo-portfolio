import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import CameraCapture from "./CameraCapture";

function fakeStream() {
    const track = { stop: vi.fn() };
    return { track, stream: { getTracks: () => [track] } };
}

describe("CameraCapture", () => {
    let getUserMedia;
    let drawImage;

    beforeEach(() => {
        getUserMedia = vi.fn();
        Object.defineProperty(navigator, "mediaDevices", {
            configurable: true,
            value: { getUserMedia },
        });
        drawImage = vi.fn();
        vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ drawImage });
        HTMLCanvasElement.prototype.toBlob = function toBlob(callback) {
            callback(new Blob(["jpeg"], { type: "image/jpeg" }));
        };
        URL.createObjectURL = vi.fn(() => "blob:preview");
        URL.revokeObjectURL = vi.fn();
    });

    afterEach(() => {
        delete navigator.mediaDevices;
        delete HTMLCanvasElement.prototype.toBlob;
        delete URL.createObjectURL;
        delete URL.revokeObjectURL;
    });

    it("starts the camera, captures a photo and stops the stream", async () => {
        const user = userEvent.setup();
        const { track, stream } = fakeStream();
        getUserMedia.mockResolvedValue(stream);
        const onCapture = vi.fn();
        const { container } = render(<CameraCapture onCapture={onCapture} />);

        expect(screen.getByText("Cámara lista para captura")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: /Iniciar Cámara/ }));

        expect(getUserMedia).toHaveBeenCalledWith(expect.objectContaining({ audio: false }));
        expect(container.querySelector("video").srcObject).toBe(stream);

        await user.click(screen.getByRole("button", { name: /Capturar Fotografía/ }));

        expect(drawImage).toHaveBeenCalled();
        expect(onCapture).toHaveBeenCalledWith(expect.any(File));
        expect(onCapture.mock.calls[0][0].type).toBe("image/jpeg");
        expect(track.stop).toHaveBeenCalled();
        expect(screen.getByRole("img", { name: "Foto capturada del visitante" })).toHaveAttribute(
            "src",
            "blob:preview",
        );
    });

    it("lets the guard retake the photo", async () => {
        const user = userEvent.setup();
        const second = fakeStream().stream;
        getUserMedia.mockResolvedValueOnce(fakeStream().stream).mockResolvedValueOnce(second);
        const onCapture = vi.fn();
        const { container } = render(<CameraCapture onCapture={onCapture} />);

        await user.click(screen.getByRole("button", { name: /Iniciar Cámara/ }));
        await user.click(screen.getByRole("button", { name: /Capturar Fotografía/ }));
        await user.click(screen.getByRole("button", { name: /Tomar Otra Foto/ }));

        expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:preview");
        expect(onCapture).toHaveBeenLastCalledWith(null);
        expect(getUserMedia).toHaveBeenCalledTimes(2);
        expect(await screen.findByRole("button", { name: /Capturar Fotografía/ })).toBeInTheDocument();
        // The <video> is re-mounted after the preview, so the new stream must reach it.
        expect(container.querySelector("video").srcObject).toBe(second);
    });

    it("ignores an empty capture", async () => {
        const user = userEvent.setup();
        getUserMedia.mockResolvedValue(fakeStream().stream);
        HTMLCanvasElement.prototype.toBlob = (callback) => callback(null);
        const onCapture = vi.fn();
        render(<CameraCapture onCapture={onCapture} />);

        await user.click(screen.getByRole("button", { name: /Iniciar Cámara/ }));
        await user.click(screen.getByRole("button", { name: /Capturar Fotografía/ }));

        expect(onCapture).not.toHaveBeenCalled();
        expect(screen.getByRole("button", { name: /Capturar Fotografía/ })).toBeInTheDocument();
    });

    it("shows an error when camera access is denied", async () => {
        const user = userEvent.setup();
        vi.spyOn(console, "error").mockImplementation(() => {});
        getUserMedia.mockRejectedValue(new Error("NotAllowedError"));
        render(<CameraCapture onCapture={vi.fn()} />);

        await user.click(screen.getByRole("button", { name: /Iniciar Cámara/ }));

        expect(await screen.findByText(/No se pudo acceder a la cámara/)).toBeInTheDocument();
        expect(screen.queryByText("Cámara lista para captura")).not.toBeInTheDocument();
    });

    it("stops the stream and frees the preview on unmount", async () => {
        const user = userEvent.setup();
        const { track, stream } = fakeStream();
        getUserMedia.mockResolvedValue(stream);
        const { unmount } = render(<CameraCapture onCapture={vi.fn()} />);

        await user.click(screen.getByRole("button", { name: /Iniciar Cámara/ }));
        unmount();
        expect(track.stop).toHaveBeenCalled();
    });

    it("revokes the captured preview on unmount", async () => {
        const user = userEvent.setup();
        getUserMedia.mockResolvedValue(fakeStream().stream);
        const { unmount } = render(<CameraCapture onCapture={vi.fn()} />);

        await user.click(screen.getByRole("button", { name: /Iniciar Cámara/ }));
        await user.click(screen.getByRole("button", { name: /Capturar Fotografía/ }));
        unmount();
        expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:preview");
    });
});
