import { AxiosError } from "axios";
import { describe, expect, it } from "vitest";
import { api, resolveApiBaseUrl, SERVER_UNREACHABLE_MESSAGE } from "./client";

function failingAdapter({ code = undefined, status, data, message = "boom" } = {}) {
    return async (config) => {
        const response =
            status === undefined ? undefined : { status, data, headers: {}, config, statusText: "" };
        throw new AxiosError(message, code, config, {}, response);
    };
}

async function captureError(adapterOptions) {
    try {
        await api.get("/anything", { adapter: failingAdapter(adapterOptions) });
    } catch (err) {
        return err;
    }
    throw new Error("expected the request to fail");
}

describe("api client", () => {
    it("aborts requests that take longer than 20 seconds", () => {
        expect(api.defaults.timeout).toBe(20000);
    });

    it("maps a timeout to the 'server not responding' message", async () => {
        const err = await captureError({
            code: AxiosError.ECONNABORTED,
            message: "timeout of 20000ms exceeded",
        });
        expect(err.message).toBe(SERVER_UNREACHABLE_MESSAGE);
        expect(err.kind).toBe("timeout");
    });

    it("maps a request with no response to the 'server not responding' message", async () => {
        const err = await captureError({ code: AxiosError.ERR_NETWORK, message: "Network Error" });
        expect(err.message).toBe(SERVER_UNREACHABLE_MESSAGE);
        expect(err.kind).toBe("network");
    });

    it.each([401, 403])("maps HTTP %i to an invalid-credentials message", async (status) => {
        const err = await captureError({ status, data: { timestamp: "x", status } });
        expect(err.message).toBe("Usuario o PIN incorrectos.");
        expect(err.kind).toBe("auth");
        expect(err.status).toBe(status);
    });

    it.each([502, 503, 504])("maps gateway error %i to a 'server unavailable' message", async (status) => {
        const err = await captureError({ status, data: "<html>Bad gateway</html>" });
        expect(err.message).toMatch(/no está disponible/);
        expect(err.message).toContain(`HTTP ${status}`);
        expect(err.kind).toBe("unavailable");
    });

    it("maps a 500 without a readable body to a generic server-error message", async () => {
        const err = await captureError({
            status: 500,
            data: { timestamp: "x", error: "Internal Server Error" },
        });
        expect(err.message).toBe("Error interno del servidor (HTTP 500). Probá de nuevo más tarde.");
        expect(err.kind).toBe("server");
    });

    it("keeps the API's message field when the response has one", async () => {
        const err = await captureError({
            status: 400,
            data: { message: "El visitante ya tiene una visita activa" },
        });
        expect(err.message).toBe("El visitante ya tiene una visita activa");
        expect(err.kind).toBe("http");
    });

    it("keeps a plain-text API error body", async () => {
        const err = await captureError({ status: 404, data: "Visitante no encontrado" });
        expect(err.message).toBe("Visitante no encontrado");
    });

    it("never surfaces '[object Object]' or an empty message", async () => {
        const err = await captureError({ status: 409, data: { message: "", detail: { a: 1 } } });
        expect(err.message).toBe("Error en la petición (HTTP 409).");
    });

    it("ignores HTML error pages served by a proxy", async () => {
        const err = await captureError({ status: 404, data: "<!doctype html><title>404</title>" });
        expect(err.message).toBe("Error en la petición (HTTP 404).");
    });

    it("falls back to a generic message for errors without a response or code", async () => {
        const err = await captureError({ code: "ERR_CANCELED", message: "" });
        expect(err.message).toBe(SERVER_UNREACHABLE_MESSAGE);
    });
});

describe("request bodies", () => {
    it("sends FormData untouched so the photo upload stays multipart", async () => {
        const form = new FormData();
        form.append("photo", new File(["x"], "photo.jpg", { type: "image/jpeg" }));
        let sent;
        await api.post("/visitor", form, {
            adapter: async (config) => {
                sent = config;
                return { data: null, status: 201, headers: {}, config };
            },
        });
        expect(sent.data).toBeInstanceOf(FormData);
        expect(sent.data.get("photo")).toBeInstanceOf(File);
    });
});

describe("resolveApiBaseUrl", () => {
    it("uses VITE_API_URL when it is set", () => {
        expect(resolveApiBaseUrl({ VITE_API_URL: "https://api.example.com", DEV: false })).toBe(
            "https://api.example.com",
        );
    });

    it("falls back to localhost only in development", () => {
        expect(resolveApiBaseUrl({ DEV: true })).toBe("http://localhost:8080");
    });

    it("does not fall back to localhost in a production build", () => {
        expect(resolveApiBaseUrl({ DEV: false })).toBe("");
    });
});
