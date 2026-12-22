type CallbackParams = Record<string, string | string[] | undefined>;
type SignupCallback = { kind: 'tokens'; accessToken: string; refreshToken: string } | { kind: 'invalid' };

export function parseSignupCallback(params: CallbackParams): SignupCallback {
  const names = ['#', 'access_token', 'refresh_token', 'error', 'error_code', 'error_description', 'type'];
  if (names.some((name) => Array.isArray(params[name]))) return { kind: 'invalid' };
  const fragment = new URLSearchParams(typeof params['#'] === 'string' ? params['#'] : '');
  if (['error', 'error_code', 'error_description'].some((name) => params[name] !== undefined || fragment.has(name))) {
    return { kind: 'invalid' };
  }
  for (const name of ['access_token', 'refresh_token', 'type']) {
    if (fragment.getAll(name).length > 1 || (params[name] !== undefined && fragment.has(name))) return { kind: 'invalid' };
  }
  const value = (name: string) => typeof params[name] === 'string' ? params[name] as string : fragment.get(name);
  const type = value('type');
  if (type && type !== 'signup') return { kind: 'invalid' };
  const accessToken = value('access_token');
  const refreshToken = value('refresh_token');
  return accessToken && refreshToken ? { kind: 'tokens', accessToken, refreshToken } : { kind: 'invalid' };
}
