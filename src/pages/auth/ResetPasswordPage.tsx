import { Link } from "react-router";
import ResetPasswordForm from "../../components/auth/ResetPasswordForm";
import { useResetPasswordForm } from "../../hooks/useResetPasswordForm";

type ResetPasswordPageProps = { recoveryUserId: string | null };

export default function ResetPasswordPage({ recoveryUserId }: ResetPasswordPageProps) {
    const {
        password, passwordConfirm, setPassword, setPasswordConfirm, passwordError, confirmError,
        isSubmitting, submitError, hasChanged, handleSubmit, finishReset,
    } = useResetPasswordForm(recoveryUserId);

    if (hasChanged || !recoveryUserId) {
        return (
            <section className="flex min-h-svh items-center justify-center bg-kta-bg px-4 py-5 text-kta-text">
                <div className="flex w-full max-w-md flex-col gap-4">
                    <h1 className="text-2xl font-bold">{hasChanged ? "비밀번호 변경 완료" : "유효하지 않은 재설정 링크"}</h1>
                    <p className="text-sm text-kta-muted">
                        {hasChanged ? "새 비밀번호로 다시 로그인해주세요." : "링크가 만료되었거나 인증을 확인할 수 없습니다. 재설정 메일을 다시 요청해주세요."}
                    </p>
                    {submitError && <p role="alert" className="text-sm text-kta-red">{submitError}</p>}
                    {hasChanged ? (
                        <button type="button" disabled={isSubmitting} onClick={() => void finishReset()} className="h-12 rounded-kta-md bg-kta-navy text-sm font-bold text-white disabled:opacity-60">
                            {isSubmitting ? "로그아웃 중…" : "로그아웃 후 로그인"}
                        </button>
                    ) : (
                        <Link to="/forgot-password" replace className="flex min-h-12 items-center justify-center rounded-kta-md bg-kta-navy text-sm font-bold text-white">
                            재설정 메일 다시 요청
                        </Link>
                    )}
                </div>
            </section>
        );
    }

    return (
        <section className="min-h-svh bg-kta-bg px-4 py-5 text-kta-text">
            <div className="mx-auto flex min-h-[calc(100svh-40px)] max-w-md flex-col justify-center">
                <h1 className="text-2xl font-bold">새 비밀번호 설정</h1>
                <p className="mt-2 text-sm text-kta-muted">새로 사용할 비밀번호를 입력해주세요.</p>

                <ResetPasswordForm
                    password={password}
                    passwordConfirm={passwordConfirm}
                    setPassword={setPassword}
                    setPasswordConfirm={setPasswordConfirm}
                    passwordError={passwordError}
                    confirmError={confirmError}
                    isSubmitting={isSubmitting}
                    submitError={submitError}
                    onSubmit={handleSubmit}
                />
            </div>
        </section>
    );
}
