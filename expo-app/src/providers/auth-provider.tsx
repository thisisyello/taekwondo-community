import type { Session } from '@supabase/supabase-js';
import { useCallback, useEffect, useRef, useState, type PropsWithChildren } from 'react';

import { AuthSessionContext } from '@/hooks/use-auth-session';
import { postLikeStore } from '@/hooks/use-post-likes';
import { supabase } from '@/lib/supabase';
import { readRecoveryUserId, writeRecoveryUserId } from '@/lib/recovery-storage';
import { completeRecoveryCallback } from '@/services/auth';

export default function AuthProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<{ session: Session | null; isLoading: boolean; recoveryUserId: string | null }>({
    session: null,
    isLoading: supabase !== null,
    recoveryUserId: null,
  });
  const [isRecovering, setIsRecovering] = useState(false);
  const currentSession = useRef<Session | null>(null);
  const recoveryLock = useRef(false);

  useEffect(() => {
    if (!supabase) return;

    let active = true;
    let version = 0;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      const requestVersion = ++version;
      const previousSession = currentSession.current;
      currentSession.current = session;
      postLikeStore.setViewer(session?.user.id ?? null);
      if (event === 'INITIAL_SESSION') {
        void readRecoveryUserId().then((savedId) => {
          if (!active || requestVersion !== version) return;
          const recoveryUserId = savedId === session?.user.id ? savedId : null;
          setState({ session, isLoading: false, recoveryUserId });
          if (!recoveryUserId) void writeRecoveryUserId(null);
        });
        return;
      }
      const clearRecovery = event === 'SIGNED_OUT' ||
        (event === 'SIGNED_IN' && previousSession?.access_token !== session?.access_token);
      if (clearRecovery || !session) void writeRecoveryUserId(null);
      setState((previous) => ({
        session, isLoading: false,
        recoveryUserId: !clearRecovery && previous.recoveryUserId === session?.user.id ? previous.recoveryUserId : null,
      }));
    });

    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  const completeRecovery = useCallback(async (accessToken: string, refreshToken: string) => {
    if (recoveryLock.current) throw new Error('재설정 링크를 확인하고 있습니다. 잠시 후 다시 시도해주세요.');
    recoveryLock.current = true;
    setIsRecovering(true);
    try {
      const session = await completeRecoveryCallback(accessToken, refreshToken);
      if (currentSession.current?.access_token !== session.access_token) throw new Error('로그인 상태가 변경되었습니다. 재설정 메일을 다시 요청해주세요.');
      await writeRecoveryUserId(session.user.id);
      if (currentSession.current?.access_token !== session.access_token) throw new Error('로그인 상태가 변경되었습니다. 재설정 메일을 다시 요청해주세요.');
      setState((previous) => ({ ...previous, recoveryUserId: session.user.id }));
    } finally {
      recoveryLock.current = false;
      setIsRecovering(false);
    }
  }, []);

  return <AuthSessionContext.Provider value={{ ...state, isRecovering, completeRecovery }}>{children}</AuthSessionContext.Provider>;
}
