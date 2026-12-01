import { useState } from "react";
import type { ReactNode } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { getInputClassName } from "./signupStyles";

type SignupPasswordFieldProps = {
    id: string;
    label: string;
    placeholder: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    feedback?: ReactNode;
};

export default function SignupPasswordField({ id, label, placeholder, value, onChange, error, feedback }: SignupPasswordFieldProps) {
    const [isVisible, setIsVisible] = useState(false);
    return (
        <div className="flex flex-col gap-1">
            <label htmlFor={id} className="text-xs font-semibold text-kta-text">{label}</label>
            <div className="relative">
                <input
                    id={id}
                    className={`${getInputClassName(error)} pr-12`}
                    placeholder={placeholder}
                    autoComplete="new-password"
                    type={isVisible ? "text" : "password"}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                />
                <button
                    aria-label={`${label} ${isVisible ? "숨기기" : "보기"}`}
                    className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-kta-muted"
                    onClick={() => setIsVisible((previous) => !previous)}
                    type="button"
                >
                    {isVisible ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
                </button>
            </div>
            {feedback ?? (error && <p className="text-xs font-semibold text-kta-red">{error}</p>)}
        </div>
    );
}
