import { Link } from "react-router";

export default function SignupConfirmation({ email }: { email: string }) {
    return (
        <section className="flex min-h-svh items-center justify-center bg-kta-bg px-4 text-kta-text">
            <div className="w-full max-w-md text-center">
                <h1 className="text-xl font-bold">이메일 인증을 완료해주세요</h1>
                <p role="status" className="mt-4 break-all text-sm leading-6 text-kta-muted">
                    {email}로 인증 안내를 요청했습니다. 메일을 확인하고 인증을 완료해주세요.
                </p>
                <p className="mt-3 text-sm leading-6 text-kta-muted">
                    이미 가입한 이메일이라면 로그인해주세요. 메일이 보이지 않으면 스팸함도 확인해주세요.
                </p>
                <Link className="mt-6 inline-flex min-h-11 items-center rounded-kta-sm bg-kta-navy px-5 text-sm font-bold text-white" to="/login">
                    로그인으로 이동
                </Link>
            </div>
        </section>
    );
}
