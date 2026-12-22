export function getAuthErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'status' in error &&
      typeof error.status === 'number' && error.status >= 500) {
    return '요청 처리 중 서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
  }
  const code = typeof error === 'object' && error !== null && 'code' in error
    ? error.code : undefined;

  switch (code) {
    case 'invalid_credentials':
      return '이메일 또는 비밀번호를 확인해주세요.';
    case 'email_not_confirmed':
      return '이메일 인증을 완료한 뒤 로그인해주세요.';
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return '요청이 많습니다. 잠시 후 다시 시도해주세요.';
    case 'email_address_invalid':
      return '올바른 이메일 주소를 입력해주세요.';
    case 'user_already_exists':
    case 'email_exists':
      return '가입 정보를 확인하거나 기존 계정으로 로그인해주세요.';
    case 'weak_password':
      return '비밀번호가 보안 기준에 맞지 않습니다. 다른 비밀번호를 입력해주세요.';
    case 'signup_disabled':
      return '현재 회원가입이 일시 중단되어 있습니다.';
    case 'unexpected_failure':
      return '요청 처리 중 서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
    case 'user_banned':
      return '이용이 제한된 계정입니다. 관리자에게 문의해주세요.';
    default:
      return '요청을 처리하지 못했습니다. 연결 상태를 확인하고 다시 시도해주세요.';
  }
}
