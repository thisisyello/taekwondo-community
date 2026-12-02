import { useState } from "react";
import { useNavigate } from "react-router";
import { useToast } from "./useToast";
import { resetPassword, signOut } from "../services/auth";

export function useResetPasswordForm(recoveryUserId: string | null) {
    const showToast = useToast();
    const navigate = useNavigate();
    const [password, setPassword] = useState("");
    const [passwordConfirm, setPasswordConfirm] = useState("");
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [hasChanged, setHasChanged] = useState(false);
    const passwordError = !password.trim() || password.length < 8
        ? "비밀번호는 8자 이상 입력해주세요."
        : undefined;
    const confirmError = !passwordConfirm
        ? "비밀번호 확인을 입력해주세요."
        : password !== passwordConfirm
            ? "비밀번호가 일치하지 않습니다."
            : undefined;

    const finishReset = async () => {
        setIsSubmitting(true);
        setSubmitError(null);
        try {
            await signOut();
            showToast("비밀번호가 변경되었습니다. 새 비밀번호로 로그인해주세요.");
            navigate("/login", { replace: true });
        } catch {
            setSubmitError("비밀번호는 변경되었지만 로그아웃하지 못했습니다. 다시 시도해주세요.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
        event.preventDefault();
        setHasSubmitted(true);
        if (isSubmitting || !recoveryUserId || passwordError || confirmError) return;
        setIsSubmitting(true);
        setSubmitError(null);
        try {
            await resetPassword(password, recoveryUserId);
        } catch (error) {
            setSubmitError(error instanceof Error ? error.message : "비밀번호를 변경하지 못했습니다. 다시 시도해주세요.");
            setIsSubmitting(false);
            return;
        }
        setHasChanged(true);
        setPassword("");
        setPasswordConfirm("");
        await finishReset();
    };

    return {
        password, passwordConfirm, setPassword, setPasswordConfirm,
        passwordError: hasSubmitted ? passwordError : undefined,
        confirmError: hasSubmitted || passwordConfirm ? confirmError : undefined,
        isSubmitting, submitError, hasChanged, handleSubmit, finishReset,
    };
}
