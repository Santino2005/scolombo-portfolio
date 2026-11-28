import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { loginGuard, registerGuard } from "../api/guardApi";
import { pingHealth } from "../api/healthApi";
import { APP_CONFIG } from "../constants/config";
import { ROUTES } from "../constants/routes";
import { IconUser, IconLock, IconZap, IconRefresh } from "../components/Icons";
import { isGuardLogged, saveGuardSession } from "../utils/session";
import { getDemoCredentials } from "../utils/demoCredentials";

// Errors that mean "the backend did not answer", typically a cold start on the
// free hosting plan. They get a retry instead of a plain error.
const WAKE_UP_ERROR_KINDS = new Set(["timeout", "network", "unavailable"]);

const SERVER_STATUS_TEXT = {
    checking: "Conectando con el servidor…",
    online: "Servidor en línea",
    offline:
        "El servidor todavía no responde: puede estar iniciándose (plan gratuito). Podés intentar ingresar igual.",
};

export default function LoginPage() {
    if (isGuardLogged()) {
        return <Navigate to={ROUTES.GUARD} replace />;
    }
    return <LoginForm />;
}

function LoginForm() {
    const [mode, setMode] = useState("login"); // "login" | "register"
    const [username, setUsername] = useState("");
    const [pin, setPin] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [wakingUp, setWakingUp] = useState(false);
    const [successMessage, setSuccessMessage] = useState("");
    const [serverStatus, setServerStatus] = useState("checking");
    const navigate = useNavigate();
    const demo = getDemoCredentials();

    useEffect(() => {
        let active = true;
        pingHealth()
            .then(() => active && setServerStatus("online"))
            .catch(() => active && setServerStatus("offline"));
        return () => {
            active = false;
        };
    }, []);

    function resetMessages() {
        setError("");
        setWakingUp(false);
        setSuccessMessage("");
    }

    function switchMode(nextMode) {
        setMode(nextMode);
        resetMessages();
    }

    async function submit() {
        resetMessages();

        const cleanUser = username.trim();
        const cleanPin = pin.trim();

        if (!cleanUser || !cleanPin) {
            setError("Por favor complete usuario y PIN");
            return;
        }

        try {
            setLoading(true);
            if (mode === "login") {
                await loginGuard(cleanUser, cleanPin);
                saveGuardSession(cleanUser);
                setServerStatus("online");
                navigate(ROUTES.GUARD);
            } else {
                await registerGuard(cleanUser, cleanPin);
                setSuccessMessage("Guardia registrado con éxito. Ya puede iniciar sesión.");
                setMode("login");
            }
        } catch (err) {
            setWakingUp(WAKE_UP_ERROR_KINDS.has(err.kind));
            const fallback =
                mode === "login"
                    ? "Credenciales inválidas. Verifique usuario y PIN."
                    : "No se pudo registrar el guardia. Es posible que el usuario ya exista.";
            setError(err.message || fallback);
        } finally {
            setLoading(false);
        }
    }

    function handleSubmit(event) {
        event.preventDefault();
        submit();
    }

    function handleUseDemo() {
        setUsername(demo.username);
        setPin(demo.pin);
        switchMode("login");
    }

    const submitLabel = mode === "login" ? "Ingresar al Sistema" : "Crear Cuenta de Guardia";

    return (
        <main className="auth-page">
            <div className="auth-card">
                <div className="brand-badge auth-brand-badge">
                    <span className="brand-logo-text">geno</span>
                    <span className="brand-dot"></span>
                </div>

                <h1 className="auth-title">{APP_CONFIG.APP_NAME}</h1>
                <p className="auth-subtitle">{APP_CONFIG.APP_SUBTITLE}</p>

                <p className={`server-status ${serverStatus}`} role="status" aria-live="polite">
                    <span className="server-status-dot" aria-hidden="true"></span>
                    {SERVER_STATUS_TEXT[serverStatus]}
                </p>

                <div className="auth-tabs">
                    <button
                        type="button"
                        className={`auth-tab ${mode === "login" ? "active" : ""}`}
                        onClick={() => switchMode("login")}
                    >
                        Iniciar Sesión
                    </button>
                    <button
                        type="button"
                        className={`auth-tab ${mode === "register" ? "active" : ""}`}
                        onClick={() => switchMode("register")}
                    >
                        Registrar Guardia
                    </button>
                </div>

                {error && (
                    <div className={`alert-box ${wakingUp ? "warning" : "error"}`} role="alert">
                        {wakingUp && <strong className="alert-title">Despertando el servidor…</strong>}
                        <span>{error}</span>
                        {wakingUp && (
                            <button type="button" className="btn-retry" onClick={submit} disabled={loading}>
                                <IconRefresh size={14} className="inline-icon" />
                                <span>Reintentar</span>
                            </button>
                        )}
                    </div>
                )}
                {successMessage && (
                    <div className="alert-box success" role="status">
                        {successMessage}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="auth-form" noValidate>
                    <div className="input-group">
                        <label className="input-label" htmlFor="login-username">
                            Usuario
                        </label>
                        <div className="input-wrapper">
                            <span className="input-icon">
                                <IconUser size={16} />
                            </span>
                            <input
                                id="login-username"
                                placeholder="Usuario de guardia"
                                autoComplete="username"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                disabled={loading}
                                autoFocus
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label className="input-label" htmlFor="login-pin">
                            PIN de Seguridad
                        </label>
                        <div className="input-wrapper">
                            <span className="input-icon">
                                <IconLock size={16} />
                            </span>
                            <input
                                id="login-pin"
                                placeholder="••••"
                                type="password"
                                autoComplete={mode === "login" ? "current-password" : "new-password"}
                                value={pin}
                                onChange={(e) => setPin(e.target.value)}
                                disabled={loading}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn-primary auth-submit-btn"
                        disabled={loading}
                        aria-busy={loading}
                        aria-label={loading ? "Procesando…" : submitLabel}
                    >
                        {loading ? <span className="spinner" aria-hidden="true"></span> : submitLabel}
                    </button>
                </form>

                {demo && (
                    <div className="demo-credentials-box">
                        <div className="demo-title">Acceso rápido para evaluación / demo:</div>
                        <button type="button" className="btn-demo" onClick={handleUseDemo} disabled={loading}>
                            <IconZap size={14} className="inline-icon" />
                            <span>
                                Usar credenciales Demo ({demo.username} / {demo.pin})
                            </span>
                        </button>
                    </div>
                )}
            </div>
        </main>
    );
}
