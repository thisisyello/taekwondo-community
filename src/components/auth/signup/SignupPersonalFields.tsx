import type { SignupFormData, SignupFormErrors } from "../../../types/user";
import { formatMobilePhoneNumber } from "../../../utils/phone";
import { getInputClassName } from "./signupStyles";

type PersonalField = "name" | "birthDate" | "phoneNumber";
type SignupPersonalFieldsProps = {
    values: Pick<SignupFormData, PersonalField>;
    errors: Pick<SignupFormErrors, PersonalField>;
    onChange: (field: PersonalField, value: string) => void;
};

export default function SignupPersonalFields({ values, errors, onChange }: SignupPersonalFieldsProps) {
    return (
        <fieldset className="flex flex-col gap-3">
            <legend className="mb-1 text-sm font-black text-kta-navy">개인정보</legend>
            <div className="flex flex-col gap-1">
                <label htmlFor="signup-name" className="text-xs font-semibold text-kta-text">이름</label>
                <input
                    id="signup-name"
                    autoFocus
                    className={getInputClassName(errors.name)}
                    placeholder="이름을 입력해주세요"
                    autoComplete="name"
                    maxLength={80}
                    value={values.name}
                    onChange={(event) => onChange("name", event.target.value)}
                />
                {errors.name && <p className="text-xs font-semibold text-kta-red">{errors.name}</p>}
            </div>
            <div className="flex flex-col gap-1">
                <label htmlFor="signup-birth-date" className="text-xs font-semibold text-kta-text">생년월일</label>
                <input
                    id="signup-birth-date"
                    className={getInputClassName(errors.birthDate)}
                    type="date"
                    autoComplete="bday"
                    value={values.birthDate}
                    onChange={(event) => onChange("birthDate", event.target.value)}
                />
                {errors.birthDate && <p className="text-xs font-semibold text-kta-red">{errors.birthDate}</p>}
            </div>
            <div className="flex flex-col gap-1">
                <label htmlFor="signup-phone" className="text-xs font-semibold text-kta-text">휴대전화 번호</label>
                <input
                    id="signup-phone"
                    className={getInputClassName(errors.phoneNumber)}
                    inputMode="tel"
                    type="tel"
                    autoComplete="tel"
                    placeholder="01012345678"
                    value={values.phoneNumber}
                    onChange={(event) => onChange("phoneNumber", formatMobilePhoneNumber(event.target.value))}
                />
                {errors.phoneNumber && <p className="text-xs font-semibold text-kta-red">{errors.phoneNumber}</p>}
            </div>
        </fieldset>
    );
}
