import { useRef, useState } from "react";
import { useNavigate } from "react-router";
import type { SignupFormData, SignupFormErrors, SignupResult } from "../types/user";
import { getSignupErrors } from "../utils/authValidation";

export function useSignupForm(onSignup: (data: SignupFormData) => Promise<SignupResult>) {
    const navigate = useNavigate();
    const [form, setForm] = useState<SignupFormData>({
        name: "", birthDate: "", phoneNumber: "", email: "", nickname: "", password: "",
    });
    const [passwordConfirm, setPasswordConfirm] = useState("");
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null);
    const submissionLock = useRef(false);
    const errors: SignupFormErrors = hasSubmitted ? getSignupErrors(form, passwordConfirm) : {};

    const updateField = (field: keyof SignupFormData, value: string) => {
        setForm((previous) => ({ ...previous, [field]: value }));
    };

    const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        setHasSubmitted(true);
        if (submissionLock.current || Object.values(getSignupErrors(form, passwordConfirm)).some(Boolean)) return;
        submissionLock.current = true;
        setIsSubmitting(true);
        setSubmitError(null);
        try {
            const result = await onSignup(form);
            setForm((previous) => ({ ...previous, password: "" }));
            setPasswordConfirm("");
            if (result.needsEmailConfirmation) setConfirmationEmail(form.email.trim());
            else navigate("/", { replace: true });
        } catch (error) {
            setSubmitError(error instanceof Error ? error.message : "회원가입하지 못했습니다. 다시 시도해주세요.");
        } finally {
            submissionLock.current = false;
            setIsSubmitting(false);
        }
    };

    return {
        form, passwordConfirm, errors, isSubmitting, submitError, confirmationEmail,
        updateField, setPasswordConfirm, handleSubmit,
    };
}
