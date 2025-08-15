import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface SubscriptionData {
  isSubscribed: boolean;
  weeklyTopicsCount: number;
  weekStart: Date;
}

export const useSubscription = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [subscription, setSubscription] = useState<SubscriptionData>({
    isSubscribed: false,
    weeklyTopicsCount: 0,
    weekStart: new Date()
  });
  const [loading, setLoading] = useState(true);

  const getWeekStart = () => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - dayOfWeek);
    weekStart.setHours(0, 0, 0, 0);
    return weekStart;
  };

  const fetchSubscription = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const weekStart = getWeekStart();
      
      // Check if user has subscription from profiles table
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('subscription_active, subscription_expires_at')
        .eq('user_id', user.id)
        .maybeSingle();

      if (profileError) {
        console.error('Error fetching profile:', profileError);
      }

      // Count topics created this week
      const { count } = await supabase
        .from('topics')
        .select('*', { count: 'exact' })
        .eq('user_id', user.id)
        .gte('created_at', weekStart.toISOString());

      setSubscription({
        isSubscribed: profile?.subscription_active || false,
        weeklyTopicsCount: count || 0,
        weekStart
      });
    } catch (error) {
      console.error('Error fetching subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  const canAddTopic = () => {
    return subscription.isSubscribed || subscription.weeklyTopicsCount < 5;
  };

  const initiateSubscription = () => {
    // Guide user to Play Store subscription
    toast({
      title: "Subscription Required",
      description: "Upgrade to Premium for unlimited topics. Redirecting to Play Store...",
    });
    
    // For Android, this would open Play Store
    // For now, we'll show instructions
    window.open('https://play.google.com/store', '_blank');
  };

  useEffect(() => {
    fetchSubscription();
  }, [user]);

  return {
    subscription,
    loading,
    canAddTopic,
    initiateSubscription,
    refreshSubscription: fetchSubscription
  };
};