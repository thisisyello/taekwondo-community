import type { Session } from '@supabase/supabase-js';
import { useEffect, useState, type PropsWithChildren } from 'react';

import { AuthSessionContext } from '@/hooks/use-auth-session';
import { supabase } from '@/lib/supabase';

export default function AuthProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<{ session: Session | null; isLoading: boolean }>({
    session: null,
    isLoading: supabase !== null,
  });

  useEffect(() => {
    if (!supabase) return;

    // INITIAL_SESSION also reports the session restored from persistent storage.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setState({ session, isLoading: false });
    });

    return () => subscription.unsubscribe();
  }, []);

  return <AuthSessionContext.Provider value={state}>{children}</AuthSessionContext.Provider>;
}
