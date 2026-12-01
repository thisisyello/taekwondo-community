import type { ReactNode } from "react";
import { useLocation } from "react-router";
import { getAuthRouteState } from "../../utils/authRoutes";

type AuthRouteBoundaryProps = {
    isLoading: boolean;
    error: string | null;
    onRetry: () => void;
    onLogout: () => void;
    children: ReactNode;
};

export default function AuthRouteBoundary({ isLoading, error, onRetry, onLogout, children }: AuthRouteBoundaryProps) {
    const { pathname } = useLocation();
    const state = getAuthRouteState(pathname, isLoading, error);
    if (state === "loading") {
        return <p role="status" className="px-4 py-10 text-center text-sm text-kta-muted">로그인 정보를 확인하고 있습니다.</p>;
    }
    if (state === "error") {
        return (
            <section className="flex min-h-svh flex-col items-center justify-center gap-4 bg-kta-bg px-4 text-center">
                <p role="alert" className="text-sm text-kta-red">{error}</p>
                <button type="button" className="rounded-kta-sm bg-kta-navy px-4 py-3 text-sm font-bold text-white" onClick={onRetry}>
                    다시 시도
                </button>
                <button type="button" className="text-sm font-semibold text-kta-muted" onClick={onLogout}>
                    로그아웃
                </button>
            </section>
        );
    }
    return <>{children}</>;
}
