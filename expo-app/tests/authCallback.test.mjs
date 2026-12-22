import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseSignupCallback } from '../src/utils/auth-callback.ts';

test('signup callbacks accept the implicit session from query or Expo Router hash params', () => {
  const expected = { kind: 'tokens', accessToken: 'mock-access', refreshToken: 'mock-refresh' };
  assert.deepEqual(parseSignupCallback({ '#': 'access_token=mock-access&refresh_token=mock-refresh&type=signup' }), expected);
  assert.deepEqual(parseSignupCallback({ access_token: 'mock-access', refresh_token: 'mock-refresh', type: 'signup' }), expected);
});

test('signup callbacks reject missing, duplicate and incomplete credentials', () => {
  for (const params of [
    {}, { '#': 'access_token=mock-access' }, { access_token: '', refresh_token: 'mock-refresh' },
    { access_token: ['first', 'second'], refresh_token: 'mock-refresh' },
    { '#': 'access_token=first&access_token=second&refresh_token=mock-refresh' },
    { '#': 'access_token=mock-access&refresh_token=mock-refresh', access_token: 'another' },
  ]) assert.deepEqual(parseSignupCallback(params), { kind: 'invalid' });
});

test('signup callbacks reject error links and password recovery links without exposing descriptions', () => {
  for (const params of [
    { '#': 'error=access_denied&error_description=private-details' },
    { access_token: 'mock-access', refresh_token: 'mock-refresh', error_code: 'otp_expired' },
    { '#': 'access_token=mock-access&refresh_token=mock-refresh&type=recovery' },
    { access_token: 'mock-access', refresh_token: 'mock-refresh', type: 'recovery' },
  ]) assert.deepEqual(parseSignupCallback(params), { kind: 'invalid' });
});
