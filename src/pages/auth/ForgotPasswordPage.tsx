import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useToast } from "../../hooks/useToast";
import { requestPasswordReset } from "../../services/auth";
import { getEmailError } from "../../utils/authValidation";
import type { CurrentUser } from "../../types/user";

type ForgotPasswordPageProps = {
    currentUser: CurrentUser | null;
    isAuthLoading: boolean;
};

export default function ForgotPasswordPage({ currentUser, isAuthLoading }: ForgotPasswordPageProps) {
    const location = useLocation();
    const navigate = useNavigate();
    const showToast = useToast();
    const [email, setEmail] = useState("");
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const isSubmittingRef = useRef(false);
    const mountedRef = useRef(true);
    const cameFromProfile = location.state?.source === "profile";
    const isProfileFlow = cameFromProfile && currentUser !== null;
    const isWaitingForAuth = cameFromProfile && isAuthLoading;
    const requestEmail = isProfileFlow ? currentUser.email : email;
    const returnPath = cameFromProfile ? "/me/edit" : "/login";
    const returnState = cameFromProfile ? undefined : location.state;
    const emailError = hasSubmitted ? getEmailError(requestEmail) : undefined;

    useEffect(() => {
        mountedRef.current = true;
        return () => { mountedRef.current = false; };
    }, []);

    const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        setHasSubmitted(true);
        if (isSubmittingRef.current || isWaitingForAuth || getEmailError(requestEmail)) return;
        isSubmittingRef.current = true;
        setIsSubmitting(true);
        setSubmitError(null);
        try {
            await requestPasswordReset(requestEmail);
            if (!mountedRef.current) return;
            showToast("비밀번호 재설정 메일을 보냈습니다. 메일함을 확인해주세요.");
            navigate(returnPath, { replace: true, state: returnState });
        } catch (error) {
            if (mountedRef.current) setSubmitError(error instanceof Error ? error.message : "재설정 메일을 요청하지 못했습니다. 다시 시도해주세요.");
        } finally {
            isSubmittingRef.current = false;
            if (mountedRef.current) setIsSubmitting(false);
        }
    };

    return (
        <section className="min-h-svh bg-kta-bg px-4 py-5 text-kta-text">
            <div className="mx-auto flex min-h-[calc(100svh-40px)] max-w-md flex-col justify-center">
                <h1 className="text-2xl font-bold">비밀번호 재설정</h1>
                <p className="mt-2 text-sm text-kta-muted">
                    {isProfileFlow ? "가입한 이메일로 비밀번호 재설정 메일을 보내드립니다." : "가입한 이메일을 입력해주세요."}
                </p>

                <form className="mt-6 flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
                    <div className="flex flex-col gap-2">
                        <label htmlFor="reset-email" className="text-sm font-semibold">
                            이메일
                        </label>
                        <input
                            id="reset-email"
                            type="email"
                            autoComplete="email"
                            autoFocus
                            placeholder="example@email.com"
                            className={`h-12 w-full rounded-kta-md border bg-kta-surface px-3 text-sm outline-none placeholder:text-kta-muted ${emailError ? "border-kta-red focus:border-kta-red" : "border-kta-border focus:border-kta-navy"}`}
                            value={requestEmail}
                            readOnly={isProfileFlow}
                            disabled={isSubmitting || isWaitingForAuth}
                            onChange={(event) => {
                                setEmail(event.target.value);
                                setSubmitError(null);
                            }}
                            aria-invalid={Boolean(emailError)}
                            aria-describedby={emailError ? "reset-email-error" : undefined}
                        />
                        {emailError && (
                            <p id="reset-email-error" role="alert" className="text-xs font-semibold text-kta-red">
                                {emailError}
                            </p>
                        )}
                    </div>
                    {submitError && <p role="alert" className="text-sm text-kta-red">{submitError}</p>}
                    <button type="submit" disabled={isSubmitting || isWaitingForAuth} className="h-12 rounded-kta-md bg-kta-navy text-sm font-bold text-white disabled:cursor-wait disabled:opacity-60">
                        {isWaitingForAuth ? "로그인 확인 중…" : isSubmitting ? "메일 요청 중…" : "재설정 메일 보내기"}
                    </button>
                    <Link
                        to={returnPath}
                        state={returnState}
                        className="inline-flex min-h-11 items-center justify-center self-center text-sm font-semibold text-kta-navy"
                    >
                        {cameFromProfile ? "회원정보 수정으로 돌아가기" : "로그인으로 돌아가기"}
                    </Link>
                </form>
            </div>
        </section>
    );
}
