import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// jsdom has no canvas implementation and logs "Not implemented" for every
// getContext() call (QR codes, photo capture). Returning null is what a browser
// without canvas support does; tests that need a context stub it themselves.
HTMLCanvasElement.prototype.getContext = () => null;

afterEach(() => {
    cleanup();
    localStorage.clear();
});
