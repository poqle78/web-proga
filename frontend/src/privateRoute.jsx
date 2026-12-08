import {Navigate, Outlet, useLocation} from "react-router-dom";
import useAuthStore from "./store/authStore.js";

const PrivateRoute = () => {
    const isAuth = useAuthStore((s) => s.isAuth);
    const isInitialized = useAuthStore((s) => s.isInitialized);
    const isAuthInProgress = useAuthStore((s) => s.isAuthInProgress);
    const location = useLocation();

    if (!isInitialized || isAuthInProgress) {
        return <div className="muted">Проверяем вход…</div>;
    }

    if (!isAuth) {
        return <Navigate to="/login" replace state={{from: location}}/>;
    }

    return <Outlet/>;
};

export default PrivateRoute;