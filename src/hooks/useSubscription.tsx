import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Capacitor } from '@capacitor/core';

interface SubscriptionData {
  isSubscribed: boolean;
  weeklyTopicsCount: number;
  weekStart: Date;
  subscriptionType: 'free' | 'premium';
  expiresAt?: Date;
}

export const useSubscription = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [subscription, setSubscription] = useState<SubscriptionData>({
    isSubscribed: false,
    weeklyTopicsCount: 0,
    weekStart: new Date(),
    subscriptionType: 'free'
  });
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const isMobile = Capacitor.isNativePlatform();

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

      const isActive = profile?.subscription_active || false;
      const expiresAt = profile?.subscription_expires_at ? new Date(profile.subscription_expires_at) : undefined;

      setSubscription({
        isSubscribed: isActive,
        weeklyTopicsCount: count || 0,
        weekStart,
        subscriptionType: isActive ? 'premium' : 'free',
        expiresAt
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

  const initializeInAppPurchases = async () => {
    if (!isMobile) return;

    toast({
      title: "Mobile Billing Setup",
      description: "In-app purchases will be available once the app is published to Play Store",
    });
  };

  const purchaseSubscription = async () => {
    if (!isMobile) {
      // For web, show instructions
      toast({
        title: "Mobile App Required",
        description: "Premium subscriptions are available in the mobile app. Please download from Play Store.",
      });
      return;
    }

    toast({
      title: "Coming Soon",
      description: "In-app purchases will be enabled once the app is published to Play Store",
    });
  };

  const initiateSubscription = () => {
    if (isMobile) {
      purchaseSubscription();
    } else {
      toast({
        title: "Premium Available on Mobile",
        description: "Download our mobile app from Play Store to subscribe to premium features.",
      });
      // You can add a link to Play Store here
      window.open('https://play.google.com/store/apps/details?id=your.app.id', '_blank');
    }
  };

  useEffect(() => {
    fetchSubscription();
    if (isMobile && user) {
      initializeInAppPurchases();
    }
  }, [user, isMobile]);

  return {
    subscription,
    loading,
    purchasing,
    canAddTopic,
    initiateSubscription,
    purchaseSubscription,
    refreshSubscription: fetchSubscription,
    isMobile
  };
};