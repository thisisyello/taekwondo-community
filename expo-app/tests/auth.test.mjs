import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getAuthErrorMessage } from '../src/utils/auth-errors.ts';
import { getLoginErrors } from '../src/utils/auth-validation.ts';

test('login rejects missing or malformed credentials before making requests', () => {
  assert.deepEqual(getLoginErrors('', ''), {
    email: '이메일을 입력해주세요.', password: '비밀번호를 입력해주세요.',
  });
  for (const email of ['invalid', 'member@', '@example.com', 'member name@example.com']) {
    assert.equal(getLoginErrors(email, 'password').email, '올바른 이메일 주소를 입력해주세요.');
  }
  assert.equal(getLoginErrors('member@example.com', '   ').password, '비밀번호를 입력해주세요.');
});

test('login accepts trimmed email and does not apply signup password length rules', () => {
  assert.deepEqual(getLoginErrors(' member@example.com ', 'short'), {});
  assert.deepEqual(getLoginErrors('member@example.com', ' password with spaces '), {});
});

test('auth errors use safe messages without exposing server details', () => {
  const messages = {
    invalid_credentials: '이메일 또는 비밀번호를 확인해주세요.',
    email_not_confirmed: '이메일 인증을 완료한 뒤 로그인해주세요.',
    over_request_rate_limit: '요청이 많습니다. 잠시 후 다시 시도해주세요.',
    over_email_send_rate_limit: '요청이 많습니다. 잠시 후 다시 시도해주세요.',
    email_address_invalid: '올바른 이메일 주소를 입력해주세요.',
    user_already_exists: '가입 정보를 확인하거나 기존 계정으로 로그인해주세요.',
    email_exists: '가입 정보를 확인하거나 기존 계정으로 로그인해주세요.',
    weak_password: '비밀번호가 보안 기준에 맞지 않습니다. 다른 비밀번호를 입력해주세요.',
    signup_disabled: '현재 회원가입이 일시 중단되어 있습니다.',
    unexpected_failure: '요청 처리 중 서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
    user_banned: '이용이 제한된 계정입니다. 관리자에게 문의해주세요.',
  };
  for (const [code, message] of Object.entries(messages)) {
    assert.equal(getAuthErrorMessage({ code }), message);
  }
  assert.equal(getAuthErrorMessage({ status: 500 }), '요청 처리 중 서버 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
  for (const error of [null, undefined, new Error('private details'), { code: 'unknown', message: 'private details' }]) {
    assert.equal(getAuthErrorMessage(error), '요청을 처리하지 못했습니다. 연결 상태를 확인하고 다시 시도해주세요.');
  }
});
