import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getEmailError, getResetPasswordErrors } from '../src/utils/auth-validation.ts';

test('reset email validation accepts trimmed addresses and rejects empty or malformed input', () => {
  assert.equal(getEmailError(' member@example.com '), undefined);
  assert.equal(getEmailError('   '), '이메일을 입력해주세요.');
  assert.equal(getEmailError('invalid'), '올바른 이메일 주소를 입력해주세요.');
});

test('new password validation enforces length and exact confirmation without trimming passwords', () => {
  assert.deepEqual(getResetPasswordErrors('', ''), {
    password: '비밀번호는 8자 이상 입력해주세요.',
    passwordConfirm: '비밀번호 확인을 입력해주세요.',
  });
  assert.ok(getResetPasswordErrors('short', 'short').password);
  assert.ok(getResetPasswordErrors('        ', '        ').password);
  assert.ok(getResetPasswordErrors(' password123 ', 'password123').passwordConfirm);
  assert.deepEqual(getResetPasswordErrors(' password123 ', ' password123 '), {});
});
