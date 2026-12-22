import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';

import { useAuthSession } from '@/hooks/use-auth-session';
import { parseRecoveryCallback } from '@/utils/auth-callback';

export function useRecoverySession() {
  const router = useRouter();
  const { '#': hash, access_token, refresh_token, error, error_code, error_description, type } = useLocalSearchParams();
  const callback = useMemo(() => parseRecoveryCallback({ '#': hash, access_token, refresh_token, error, error_code, error_description, type }),
    [hash, access_token, refresh_token, error, error_code, error_description, type]);
  const { session, isLoading, isRecovering, recoveryUserId, completeRecovery } = useAuthSession();
  const request = useRef<{ source: typeof callback; promise: Promise<void> } | null>(null);
  const [failure, setFailure] = useState<typeof callback | null>(null);

  useEffect(() => {
    if (callback.kind !== 'tokens') return;
    let active = true;
    if (request.current?.source !== callback) {
      request.current = { source: callback, promise: completeRecovery(callback.accessToken, callback.refreshToken) };
    }
    request.current.promise.then(() => {
      if (active) router.replace('/reset-password');
    }).catch(() => {
      if (active) setFailure(callback);
    });
    return () => { active = false; };
  }, [callback, completeRecovery, router]);

  return {
    isPending: isLoading || isRecovering || (callback.kind === 'tokens' && failure !== callback),
    recoveryUserId: callback.kind === 'missing' && recoveryUserId === session?.user.id ? recoveryUserId : null,
  };
}
