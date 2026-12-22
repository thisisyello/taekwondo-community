import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

import { supabase } from '@/lib/supabase';

export function useSupabaseAuthLifecycle() {
  useEffect(() => {
    const client = supabase;
    if (!client || Platform.OS === 'web') return;

    const updateAutoRefresh = (state: typeof AppState.currentState) => {
      if (state === 'active') {
        void client.auth.startAutoRefresh();
      } else {
        void client.auth.stopAutoRefresh();
      }
    };

    updateAutoRefresh(AppState.currentState);
    const subscription = AppState.addEventListener('change', updateAutoRefresh);

    return () => {
      subscription.remove();
      void client.auth.stopAutoRefresh();
    };
  }, []);
}
