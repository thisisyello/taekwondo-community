export type SignupFormValues = {
  name: string;
  birthDate: string;
  phoneNumber: string;
  email: string;
  nickname: string;
  password: string;
  passwordConfirm: string;
};

export type SignupField = keyof SignupFormValues;
export type SignupErrors = Partial<Record<SignupField, string>>;
