import { Navigate } from "react-router-dom";
import { ROUTES } from "../constants/routes";
import { isGuardLogged } from "../utils/session";

export default function PrivateRoute({ children }) {
    return isGuardLogged() ? children : <Navigate to={ROUTES.LOGIN} replace />;
}
