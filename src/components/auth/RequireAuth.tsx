import { useEffect } from "react";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useToast } from "../../hooks/useToast";
import type { CurrentUser } from "../../types/user";

type RequireAuthProps = {
    currentUser: CurrentUser | null;
    children: (user: CurrentUser) => ReactNode;
};

// AuthRouteBoundary resolves pending/error states before protected routes reach this guard.
export default function RequireAuth({ currentUser, children }: RequireAuthProps) {
    return currentUser ? children(currentUser) : <LoginRequiredRedirect />;
}

function LoginRequiredRedirect() {
    const location = useLocation();
    const showToast = useToast();
    useEffect(() => {
        showToast("로그인이 필요한 서비스입니다.");
    }, [showToast]);
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
}
