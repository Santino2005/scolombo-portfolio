import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import AppShell from "./AppShell";
import CredentialCard from "./CredentialCard";
import CredentialModal from "./CredentialModal";
import Navbar from "./Navbar";
import PrivateRoute from "./PrivateRoute";
import * as Icons from "./Icons";
import { APP_CONFIG } from "../constants/config";
import { activeVisit, finishedVisit } from "../test/fixtures";

describe("AppShell", () => {
    it("renders the brand header and its children", () => {
        const { container } = render(
            <AppShell wide>
                <p>contenido</p>
            </AppShell>,
        );
        expect(screen.getByRole("heading", { name: APP_CONFIG.APP_NAME })).toBeInTheDocument();
        expect(screen.getByText("contenido")).toBeInTheDocument();
        expect(container.querySelector(".shell")).toHaveClass("shell-wide");
    });

    it("uses the narrow layout by default", () => {
        const { container } = render(<AppShell />);
        expect(container.querySelector(".shell")).not.toHaveClass("shell-wide");
    });
});

describe("Icons", () => {
    it.each(Object.entries(Icons))("%s renders an svg with the given size and class", (name, Icon) => {
        const { container } = render(<Icon size={21} className="custom" />);
        const svg = container.querySelector("svg");
        expect(svg).toHaveAttribute("width", "21");
        expect(svg).toHaveClass("custom");
    });

    it("uses default props", () => {
        const { container } = render(<Icons.IconShield />);
        expect(container.querySelector("svg")).toHaveAttribute("width", "18");
    });
});

function renderAt(path, element) {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <Routes>
                <Route path="/login" element={<h1>Login</h1>} />
                <Route path="/guard" element={element} />
                <Route path="/visitor" element={element} />
            </Routes>
        </MemoryRouter>,
    );
}

describe("PrivateRoute", () => {
    it("redirects to login when there is no session", () => {
        renderAt("/guard", <PrivateRoute>secreto</PrivateRoute>);
        expect(screen.getByRole("heading", { name: "Login" })).toBeInTheDocument();
        expect(screen.queryByText("secreto")).not.toBeInTheDocument();
    });

    it("renders the protected content when the guard is logged in", () => {
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.GUARD_LOGGED, "true");
        renderAt("/guard", <PrivateRoute>secreto</PrivateRoute>);
        expect(screen.getByText("secreto")).toBeInTheDocument();
    });
});

describe("Navbar", () => {
    it("highlights the current section", () => {
        renderAt("/visitor", <Navbar />);
        expect(screen.getByRole("link", { name: /Portal Visitante/ })).toHaveClass("nav-link-active");
        expect(screen.getByRole("link", { name: /Panel Guardia/ })).not.toHaveClass("nav-link-active");
    });

    it("clears the session and goes to login on logout", async () => {
        const user = userEvent.setup();
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.GUARD_LOGGED, "true");
        localStorage.setItem(APP_CONFIG.STORAGE_KEYS.GUARD_USER, "guardia");
        renderAt("/guard", <Navbar />);
        expect(screen.getByRole("link", { name: /Panel Guardia/ })).toHaveClass("nav-link-active");
        await user.click(screen.getByRole("button", { name: /Salir/ }));
        expect(screen.getByRole("heading", { name: "Login" })).toBeInTheDocument();
        expect(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.GUARD_LOGGED)).toBeNull();
        expect(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.GUARD_USER)).toBeNull();
    });
});

describe("CredentialCard", () => {
    it("shows the visitor identity, photo, sector and entry time", () => {
        render(<CredentialCard visit={activeVisit} />);
        expect(screen.getByRole("heading", { name: "Ana Pérez" })).toBeInTheDocument();
        expect(screen.getByRole("img", { name: "Foto de Ana Pérez" })).toHaveAttribute(
            "src",
            activeVisit.visitor.photoUrl,
        );
        expect(screen.getByText("ACME")).toBeInTheDocument();
        expect(screen.getByText("Logística")).toHaveClass("badge-amber");
        expect(screen.getByText("40123456")).toBeInTheDocument();
        expect(screen.getByText(/27\/11\/2026/)).toBeInTheDocument();
    });

    it("falls back to placeholders when data is missing", () => {
        render(<CredentialCard visit={{ ...finishedVisit, entryTime: null, visitor: null, sector: "" }} />);
        expect(screen.getByRole("heading", { name: "Visitante" })).toBeInTheDocument();
        expect(screen.getByText("General")).toHaveClass("badge-cyan");
        expect(screen.getByText("-")).toBeInTheDocument();
        expect(screen.queryByText("Ingreso:")).not.toBeInTheDocument();
        expect(screen.queryByRole("img", { name: /Foto de/ })).not.toBeInTheDocument();
    });

    it("names the photo generically when the visitor has no name", () => {
        render(<CredentialCard visit={{ visitor: { photoUrl: "https://x/p.jpg" } }} />);
        expect(screen.getByRole("img", { name: "Foto de Visitante" })).toBeInTheDocument();
    });
});

describe("CredentialModal", () => {
    it("renders nothing without a visit", () => {
        const { container } = render(<CredentialModal visit={null} onClose={vi.fn()} />);
        expect(container).toBeEmptyDOMElement();
    });

    it("prints and closes", async () => {
        const user = userEvent.setup();
        const onClose = vi.fn();
        const print = vi.spyOn(window, "print").mockImplementation(() => {});
        render(<CredentialModal visit={activeVisit} onClose={onClose} />);

        await user.click(screen.getByRole("button", { name: /Imprimir/ }));
        expect(print).toHaveBeenCalled();

        await user.click(screen.getByText("Ana Pérez"));
        expect(onClose).not.toHaveBeenCalled();

        for (const button of screen.getAllByRole("button", { name: "Cerrar" })) {
            await user.click(button);
        }
        await user.click(screen.getByRole("dialog"));
        expect(onClose).toHaveBeenCalledTimes(3);
    });
});
