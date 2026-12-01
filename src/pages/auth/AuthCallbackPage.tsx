import { Link, Navigate } from "react-router";

export default function AuthCallbackPage({ isLoggedIn }: { isLoggedIn: boolean }) {
    if (isLoggedIn) return <Navigate to="/" replace />;
    return (
        <section className="flex min-h-svh flex-col items-center justify-center gap-4 bg-kta-bg px-4 text-center">
            <p className="text-sm text-kta-muted">인증 링크가 만료되었거나 인증을 완료하지 못했습니다.</p>
            <Link className="text-sm font-bold text-kta-navy" to="/login">로그인으로 돌아가기</Link>
        </section>
    );
}
