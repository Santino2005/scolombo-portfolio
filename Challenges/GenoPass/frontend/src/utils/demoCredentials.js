/**
 * Demo credentials shown on the login page. They come from the build env so no
 * account is hardcoded; returns null (demo box hidden) when either is missing.
 */
export function getDemoCredentials(env = import.meta.env) {
    const username = env.VITE_DEMO_USERNAME?.trim();
    const pin = env.VITE_DEMO_PIN?.trim();
    return username && pin ? { username, pin } : null;
}
