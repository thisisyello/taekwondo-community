import assert from 'node:assert/strict';
import { test } from 'node:test';

import { getSignupErrors } from '../src/utils/auth-validation.ts';
import { formatBirthDate, formatMobilePhoneNumber } from '../src/utils/signup-format.ts';

const valid = {
  name: 'Test Member', birthDate: '2000-02-29', phoneNumber: '010-1234-5678',
  email: 'member@example.com', nickname: 'Member', password: ' password123 ', passwordConfirm: ' password123 ',
};
const today = new Date(2026, 11, 22);

test('signup accepts complete values and validates all required fields', () => {
  assert.deepEqual(getSignupErrors(valid, today), {});
  const errors = getSignupErrors(Object.fromEntries(Object.keys(valid).map(key => [key, ''])), today);
  assert.deepEqual(Object.keys(errors).sort(), Object.keys(valid).sort());
  assert.ok(getSignupErrors({ ...valid, name: 'x'.repeat(81), nickname: 'x'.repeat(31) }, today).name);
  assert.ok(getSignupErrors({ ...valid, nickname: 'x'.repeat(31) }, today).nickname);
  assert.ok(getSignupErrors({ ...valid, email: 'invalid', phoneNumber: 'abc' }, today).email);
  assert.ok(getSignupErrors({ ...valid, phoneNumber: 'abc' }, today).phoneNumber);
});

test('signup rejects impossible or future dates and mismatched passwords', () => {
  for (const birthDate of ['2001-02-29', '2000-02-30', '2000-13-01', '2000-00-10', '2000-01-00', '2026-12-23', '2027-01-01', '2000-1-1']) {
    assert.ok(getSignupErrors({ ...valid, birthDate }, today).birthDate, birthDate);
  }
  assert.equal(getSignupErrors({ ...valid, birthDate: '2026-12-22' }, today).birthDate, undefined);
  assert.ok(getSignupErrors({ ...valid, password: 'short' }, today).password);
  assert.ok(getSignupErrors({ ...valid, passwordConfirm: valid.password.trim() }, today).passwordConfirm);
});

test('mobile formatting supports ten and eleven digits, deletion, paste and length limits', () => {
  for (const [input, expected] of [
    ['', ''], ['010', '010'], ['0104', '010-4'], ['0104023617', '010-402-3617'],
    ['01012345678', '010-1234-5678'], ['010-1234-5678', '010-1234-5678'],
    ['0101234567', '010-123-4567'], ['01012345678999', '010-1234-5678'],
  ]) assert.equal(formatMobilePhoneNumber(input), expected);
});

test('birth date formatting accepts digits or existing separators without inventing valid dates', () => {
  for (const [input, expected] of [
    ['', ''], ['2000', '2000'], ['20000', '2000-0'], ['200002', '2000-02'],
    ['20000229', '2000-02-29'], ['2000-02-29', '2000-02-29'], ['20000229999', '2000-02-29'],
    ['20001399', '2000-13-99'],
  ]) assert.equal(formatBirthDate(input), expected);
});
