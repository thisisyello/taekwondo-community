import type { SignupFormData, SignupFormErrors } from "../../../types/user";
import SignupPasswordField from "./SignupPasswordField";
import { getInputClassName } from "./signupStyles";

type AccountField = "email" | "nickname" | "password";
type SignupAccountFieldsProps = {
    values: Pick<SignupFormData, AccountField>;
    passwordConfirm: string;
    errors: Pick<SignupFormErrors, AccountField | "passwordConfirm">;
    onChange: (field: AccountField, value: string) => void;
    onChangePasswordConfirm: (value: string) => void;
};

export default function SignupAccountFields({ values, passwordConfirm, errors, onChange, onChangePasswordConfirm }: SignupAccountFieldsProps) {
    const isPasswordConfirmMatched = passwordConfirm === values.password;
    return (
        <fieldset className="mt-2 flex flex-col gap-3 border-t border-kta-border pt-4">
            <legend className="mb-1 text-sm font-black text-kta-navy">계정정보</legend>
            <div className="flex flex-col gap-1">
                <label htmlFor="signup-email" className="text-xs font-semibold text-kta-text">이메일</label>
                <input
                    id="signup-email"
                    className={getInputClassName(errors.email)}
                    placeholder="example@email.com"
                    type="email"
                    autoComplete="email"
                    value={values.email}
                    onChange={(event) => onChange("email", event.target.value)}
                />
                {errors.email && <p className="text-xs font-semibold text-kta-red">{errors.email}</p>}
            </div>
            <div className="flex flex-col gap-1">
                <label htmlFor="signup-nickname" className="text-xs font-semibold text-kta-text">공용 닉네임</label>
                <input
                    id="signup-nickname"
                    className={getInputClassName(errors.nickname)}
                    placeholder="공용 닉네임을 입력해주세요"
                    autoComplete="nickname"
                    maxLength={30}
                    value={values.nickname}
                    onChange={(event) => onChange("nickname", event.target.value)}
                />
                {errors.nickname && <p className="text-xs font-semibold text-kta-red">{errors.nickname}</p>}
            </div>
            <SignupPasswordField
                id="signup-password"
                label="비밀번호"
                placeholder="8자 이상"
                value={values.password}
                onChange={(value) => onChange("password", value)}
                error={errors.password}
            />
            <SignupPasswordField
                id="signup-password-confirm"
                label="비밀번호 확인"
                placeholder="비밀번호를 다시 입력해주세요"
                value={passwordConfirm}
                onChange={onChangePasswordConfirm}
                error={errors.passwordConfirm}
                feedback={passwordConfirm ? (
                    <p className={`text-xs font-semibold ${isPasswordConfirmMatched ? "text-kta-navy" : "text-kta-red"}`}>
                        {isPasswordConfirmMatched ? "비밀번호가 일치합니다." : "비밀번호가 일치하지 않습니다."}
                    </p>
                ) : undefined}
            />
        </fieldset>
    );
}
