import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuthContext } from '@/contexts/AuthContext';

export interface SubscriptionState {
  isSubscribed: boolean;
  tier: 'individual' | 'school' | 'district' | 'monthly' | 'yearly' | null;
  subscriptionEnd: string | null;
  isTrialing: boolean;
  trialEnd: string | null;
  daysRemaining: number | null;
  loading: boolean;
  error: string | null;
}

export function useSubscription() {
  const { user, session } = useAuthContext();
  const [subscriptionState, setSubscriptionState] = useState<SubscriptionState>({
    isSubscribed: false,
    tier: null,
    subscriptionEnd: null,
    isTrialing: false,
    trialEnd: null,
    daysRemaining: null,
    loading: true,
    error: null,
  });

  const checkSubscription = useCallback(async () => {
    if (!user || !session) {
      setSubscriptionState({
        isSubscribed: false,
        tier: null,
        subscriptionEnd: null,
        isTrialing: false,
        trialEnd: null,
        daysRemaining: null,
        loading: false,
        error: null,
      });
      return;
    }

    try {
      setSubscriptionState(prev => ({ ...prev, loading: true, error: null }));

      // Always pull a fresh token — the cached session token may be expired.
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData.session?.access_token;
      if (!accessToken) {
        setSubscriptionState(prev => ({ ...prev, loading: false }));
        return;
      }

      const { data, error } = await supabase.functions.invoke('check-subscription', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      // Never hard-fail the app on subscription check errors (e.g. 401 expired token)
      if (error || !data) {
        console.warn('check-subscription failed:', error?.message);
        setSubscriptionState(prev => ({ ...prev, loading: false, error: null }));
        return;
      }

      // TEMPORARY: Bypass subscription check - all users get free access
      // To re-enable payments, restore original logic:
      // isSubscribed: data.subscribed ?? false,
      setSubscriptionState({
        isSubscribed: true,
        tier: data.tier ?? 'individual',
        subscriptionEnd: data.subscriptionEnd ?? null,
        isTrialing: false,
        trialEnd: null,
        daysRemaining: null,
        loading: false,
        error: null,
      });
    } catch (err) {
      console.error('Error checking subscription:', err);
      setSubscriptionState(prev => ({
        ...prev,
        loading: false,
        error: err instanceof Error ? err.message : 'Failed to check subscription',
      }));
    }
  }, [user, session]);

  // Check subscription on mount and when user changes
  useEffect(() => {
    checkSubscription();
  }, [checkSubscription]);

  // Refresh every 10 minutes. This used to run every 60s, which meant one edge
  // function call per open tab per minute for a value that changes about once a month.
  useEffect(() => {
    if (!user) return;
    
    const interval = setInterval(checkSubscription, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [user, checkSubscription]);

  const createCheckout = async (priceId: string, mode: 'subscription' | 'payment') => {
    if (!session) {
      throw new Error('User must be logged in to checkout');
    }

    const { data, error } = await supabase.functions.invoke('create-checkout', {
      body: { priceId, mode },
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    if (data?.url) {
      window.open(data.url, '_blank');
    }

    return data;
  };

  const openCustomerPortal = async () => {
    if (!session) {
      throw new Error('User must be logged in');
    }

    const { data, error } = await supabase.functions.invoke('customer-portal', {
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    });

    if (error) {
      throw new Error(error.message);
    }

    if (data?.url) {
      window.open(data.url, '_blank');
    }

    return data;
  };

  return {
    ...subscriptionState,
    checkSubscription,
    createCheckout,
    openCustomerPortal,
  };
}
