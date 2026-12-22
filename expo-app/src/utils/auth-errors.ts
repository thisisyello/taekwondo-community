export function getAuthErrorMessage(error: unknown): string {
  const code = typeof error === 'object' && error !== null && 'code' in error
    ? error.code : undefined;

  switch (code) {
    case 'invalid_credentials':
      return '이메일 또는 비밀번호를 확인해주세요.';
    case 'email_not_confirmed':
      return '이메일 인증을 완료한 뒤 로그인해주세요.';
    case 'over_request_rate_limit':
      return '요청이 많습니다. 잠시 후 다시 시도해주세요.';
    case 'user_banned':
      return '이용이 제한된 계정입니다. 관리자에게 문의해주세요.';
    default:
      return '요청을 처리하지 못했습니다. 연결 상태를 확인하고 다시 시도해주세요.';
  }
}
