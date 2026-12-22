import type { Session } from '@supabase/supabase-js';
import { createContext, useContext } from 'react';

type AuthSessionState = { session: Session | null; isLoading: boolean };

export const AuthSessionContext = createContext<AuthSessionState | undefined>(undefined);

export function useAuthSession() {
  const context = useContext(AuthSessionContext);
  if (!context) throw new Error('useAuthSession must be used within AuthProvider.');
  return context;
}
