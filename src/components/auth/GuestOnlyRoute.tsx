import type { ReactNode } from "react";
import { Navigate } from "react-router";
import type { CurrentUser } from "../../types/user";

type GuestOnlyRouteProps = {
    currentUser: CurrentUser | null;
    redirectTo?: string;
    children: ReactNode;
};

export default function GuestOnlyRoute({ currentUser, redirectTo = "/", children }: GuestOnlyRouteProps) {
    return currentUser ? <Navigate to={redirectTo} replace /> : <>{children}</>;
}
