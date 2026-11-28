import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
    plugins: [react()],
    test: {
        environment: "jsdom",
        globals: true,
        setupFiles: ["./src/test/setup.js"],
        css: false,
        restoreMocks: true,
        coverage: {
            provider: "v8",
            include: ["src/**"],
            exclude: [
                "src/main.jsx",
                "src/assets/**",
                // Test helpers, not application code.
                "src/test/**",
                "src/**/*.test.{js,jsx}",
                // Stylesheets carry no executable logic.
                "src/**/*.css",
            ],
            reporter: ["text", "html", "lcov"],
            thresholds: {
                lines: 80,
                branches: 80,
                functions: 80,
                statements: 80,
            },
        },
    },
});
