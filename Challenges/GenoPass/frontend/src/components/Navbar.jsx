import { Link, useLocation, useNavigate } from "react-router-dom";
import { ROUTES } from "../constants/routes";
import { IconShield, IconUser, IconLogout } from "./Icons";
import { clearGuardSession } from "../utils/session";

export default function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();

    function logout() {
        clearGuardSession();
        navigate(ROUTES.LOGIN);
    }

    const isGuard = location.pathname === ROUTES.GUARD;
    const isVisitor = location.pathname === ROUTES.VISITOR;

    return (
        <nav className="navbar">
            <div className="navbar-links">
                <Link to={ROUTES.GUARD} className={`nav-link ${isGuard ? "nav-link-active" : ""}`}>
                    <IconShield className="nav-icon" size={17} />
                    <span>Panel Guardia</span>
                </Link>
                <Link to={ROUTES.VISITOR} className={`nav-link ${isVisitor ? "nav-link-active" : ""}`}>
                    <IconUser className="nav-icon" size={17} />
                    <span>Portal Visitante</span>
                </Link>
            </div>
            <button type="button" onClick={logout} className="nav-logout-btn" title="Cerrar sesión">
                <IconLogout size={16} />
                <span className="logout-text">Salir</span>
            </button>
        </nav>
    );
}
