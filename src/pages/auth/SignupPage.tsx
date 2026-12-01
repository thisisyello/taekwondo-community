import SignupForm from "../../components/auth/signup/SignupForm";
import SignupConfirmation from "../../components/auth/signup/SignupConfirmation";
import { useSignupForm } from "../../hooks/useSignupForm";
import type { SignupFormData, SignupResult } from "../../types/user";

type SignupPageProps = {
    onSignup: (signupData: SignupFormData) => Promise<SignupResult>;
};

export default function SignupPage({ onSignup }: SignupPageProps) {
    const signup = useSignupForm(onSignup);

    if (signup.confirmationEmail) {
        return <SignupConfirmation email={signup.confirmationEmail} />;
    }

    return (
        <section className="min-h-svh bg-kta-bg px-4 py-5 text-kta-text">
            <div className="mx-auto flex min-h-[calc(100svh-40px)] max-w-md flex-col justify-center">
                <div className="rounded-kta-lg bg-kta-navy px-5 py-6 text-white shadow-kta-md">
                    <p className="text-sm font-semibold text-white/75">
                        도장 인증 기반 커뮤니티
                    </p>
                    <h1 className="mt-2 text-2xl font-black tracking-tight">
                        회원가입
                    </h1>
                </div>

                <SignupForm
                    values={signup.form}
                    passwordConfirm={signup.passwordConfirm}
                    errors={signup.errors}
                    isSubmitting={signup.isSubmitting}
                    submitError={signup.submitError}
                    onChange={signup.updateField}
                    onChangePasswordConfirm={signup.setPasswordConfirm}
                    onSubmit={signup.handleSubmit}
                />
            </div>
        </section>
    );
}
