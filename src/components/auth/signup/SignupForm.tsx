import type { SubmitEventHandler } from "react";
import { Link } from "react-router";
import type { SignupFormData, SignupFormErrors } from "../../../types/user";
import SignupPersonalFields from "./SignupPersonalFields";
import SignupAccountFields from "./SignupAccountFields";

type SignupFormProps = {
    values: SignupFormData;
    passwordConfirm: string;
    errors: SignupFormErrors;
    isSubmitting: boolean;
    submitError: string | null;
    onChange: (field: keyof SignupFormData, value: string) => void;
    onChangePasswordConfirm: (value: string) => void;
    onSubmit: SubmitEventHandler<HTMLFormElement>;
};

export default function SignupForm({ values, passwordConfirm, errors, isSubmitting, submitError, onChange, onChangePasswordConfirm, onSubmit }: SignupFormProps) {
    return (
        <form
            className="mt-4 flex flex-col gap-3 rounded-kta-lg border border-kta-border bg-kta-surface p-5 shadow-kta-sm"
            onSubmit={onSubmit}
            noValidate
        >
            <SignupPersonalFields values={values} errors={errors} onChange={onChange} />
            <SignupAccountFields values={values} passwordConfirm={passwordConfirm} errors={errors} onChange={onChange} onChangePasswordConfirm={onChangePasswordConfirm} />
            {submitError && <p role="alert" className="text-sm text-kta-red">{submitError}</p>}
            <button
                className="h-12 rounded-kta-md bg-kta-navy text-sm font-bold text-white disabled:cursor-wait disabled:opacity-60"
                type="submit"
                disabled={isSubmitting}
            >
                {isSubmitting ? "가입 중…" : "가입하기"}
            </button>
            <Link className="self-center text-sm font-bold text-kta-navy" to="/login">
                이미 계정이 있으신가요? 로그인
            </Link>
        </form>
    );
}
