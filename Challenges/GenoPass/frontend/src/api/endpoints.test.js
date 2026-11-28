import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "./client";
import { loginGuard, registerGuard } from "./guardApi";
import { pingHealth } from "./healthApi";
import {
    downloadVisitHistoryExcel,
    getActiveCredentialByDni,
    getTodayVisits,
    getVisitHistory,
    registerEntry,
    registerExit,
} from "./visitApi";
import { countVisitors, createVisitor, findVisitorByDni } from "./visitorApi";

describe("API endpoint modules", () => {
    beforeEach(() => {
        for (const method of ["get", "post", "put"]) {
            vi.spyOn(api, method).mockResolvedValue({ data: "ok" });
        }
    });

    it("pings the health endpoint with a longer timeout to wake the server", async () => {
        await pingHealth();
        expect(api.get).toHaveBeenCalledWith("/health", { timeout: 60000 });
    });

    it("sends guard credentials as query params", async () => {
        await loginGuard("admin", "1234");
        expect(api.post).toHaveBeenCalledWith("/guard/login", null, {
            params: { username: "admin", pin: "1234" },
        });
        await registerGuard("nuevo", "4321");
        expect(api.post).toHaveBeenCalledWith("/guard/register", null, {
            params: { username: "nuevo", pin: "4321" },
        });
    });

    it("calls the visit endpoints", async () => {
        await registerEntry("40123456", "Operaciones");
        expect(api.post).toHaveBeenCalledWith("/visit", null, {
            params: { dni: "40123456", sector: "Operaciones" },
        });
        await registerExit("token-1");
        expect(api.put).toHaveBeenCalledWith("/visit/exit/token-1");
        await getTodayVisits();
        expect(api.get).toHaveBeenCalledWith("/visit/today");
        await getVisitHistory();
        expect(api.get).toHaveBeenCalledWith("/visit/history");
        await getActiveCredentialByDni("40123456");
        expect(api.get).toHaveBeenCalledWith("/visit/credential/active/40123456");
        await downloadVisitHistoryExcel();
        expect(api.get).toHaveBeenCalledWith("/visit/history/export", { responseType: "blob" });
    });

    it("calls the visitor endpoints and sends the new visitor as multipart form data", async () => {
        await findVisitorByDni("40123456");
        expect(api.get).toHaveBeenCalledWith("/visitor/40123456");
        await countVisitors();
        expect(api.get).toHaveBeenCalledWith("/visitor/count");

        const photo = new File(["x"], "photo.jpg", { type: "image/jpeg" });
        await createVisitor({
            dni: "40123456",
            fullName: "Ana Pérez",
            company: "ACME",
            sector: "Logística",
            photo,
        });
        const [url, body] = api.post.mock.calls.at(-1);
        expect(url).toBe("/visitor");
        expect(body).toBeInstanceOf(FormData);
        expect(body.get("fullName")).toBe("Ana Pérez");
        expect(body.get("sector")).toBe("Logística");
        expect(body.get("photo")).toBeInstanceOf(File);
    });
});
