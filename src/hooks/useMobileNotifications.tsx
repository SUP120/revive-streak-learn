
import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

export const useMobileNotifications = () => {
  const [isRegistered, setIsRegistered] = useState(false);
  const [deviceToken, setDeviceToken] = useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<string>('prompt');
  const { toast } = useToast();
  const { user } = useAuth();

  const initializeMobileNotifications = async () => {
    if (!Capacitor.isNativePlatform()) {
      console.log('Not on native platform, skipping mobile notification setup');
      return false;
    }

    try {
      // Check current permission status
      const permResult = await PushNotifications.checkPermissions();
      console.log('Current permission status:', permResult);
      setPermissionStatus(permResult.receive);

      if (permResult.receive === 'prompt') {
        // Request permission if not asked before
        const requestResult = await PushNotifications.requestPermissions();
        setPermissionStatus(requestResult.receive);
        
        if (requestResult.receive === 'granted') {
          toast({
            title: "Notification Permission Granted! ✅",
            description: "You'll receive push notifications on this device",
          });
        } else {
          toast({
            title: "Notification Permission Denied ❌",
            description: "You can enable notifications later in device settings",
            variant: "destructive",
          });
          return false;
        }
      } else if (permResult.receive === 'denied') {
        toast({
          title: "Notification Permission Required",
          description: "Please enable notifications in your device settings",
          variant: "destructive",
        });
        return false;
      }

      // Only register if permission is granted
      if (permResult.receive === 'granted' || permissionStatus === 'granted') {
        await PushNotifications.register();
        console.log('Push notification registration initiated');
        return true;
      }

      return false;
    } catch (error) {
      console.error('Failed to initialize mobile notifications:', error);
      toast({
        title: "Mobile Notification Setup Failed",
        description: "Could not set up push notifications",
        variant: "destructive",
      });
      return false;
    }
  };

  // Register user with OneSignal
  const registerWithOneSignal = async (token: string) => {
    if (!user?.id) return;
    
    try {
      await supabase.functions.invoke('register-onesignal-user', {
        body: {
          userId: user.id,
          deviceToken: token,
          email: user.email
        }
      });
      
      toast({
        title: "OneSignal Registration Complete! 🚀",
        description: "Device ready to receive notifications from OneSignal dashboard",
      });
    } catch (error) {
      console.error('Error registering with OneSignal:', error);
      toast({
        title: "OneSignal Registration Failed",
        description: "Could not register device with OneSignal",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    // Only set up listeners on native platforms
    if (Capacitor.isNativePlatform()) {
      console.log('Setting up push notification listeners...');

      // Set up notification listeners
      PushNotifications.addListener('registration', (token) => {
        console.log('Push notification token received:', token.value);
        setDeviceToken(token.value);
        setIsRegistered(true);
        
        toast({
          title: "Device Token Received! 📱",
          description: "Registering with OneSignal...",
        });
        
        // Register with OneSignal
        if (user) {
          registerWithOneSignal(token.value);
        }
      });

      PushNotifications.addListener('registrationError', (error) => {
        console.error('Push notification registration error:', error);
        toast({
          title: "Registration Failed ❌",
          description: "Failed to register for push notifications",
          variant: "destructive",
        });
      });

      PushNotifications.addListener('pushNotificationReceived', (notification) => {
        console.log('Push notification received:', notification);
        
        toast({
          title: "Notification Received! 🔔",
          description: notification.body || "New notification received",
        });
      });

      PushNotifications.addListener('pushNotificationActionPerformed', (notification) => {
        console.log('Push notification action performed:', notification);
        
        // Handle notification tap - could navigate to specific topic
        if (notification.notification.data?.topicId) {
          window.location.href = `/?topic=${notification.notification.data.topicId}`;
        } else if (notification.notification.data?.url) {
          window.location.href = notification.notification.data.url;
        }
      });

      // Auto-initialize immediately when hook is called (app startup)
      console.log('Auto-initializing mobile notifications on app startup...');
      initializeMobileNotifications();
    } else {
      console.log('Web platform detected - mobile notifications not available');
    }

    return () => {
      // Only cleanup listeners if on native platform
      if (Capacitor.isNativePlatform()) {
        PushNotifications.removeAllListeners();
      }
    };
  }, []);

  // Separate effect for user-dependent operations
  useEffect(() => {
    if (user && deviceToken) {
      console.log('User and device token available, registering with OneSignal...');
      registerWithOneSignal(deviceToken);
      setIsRegistered(true);
    }
  }, [user, deviceToken]);

  return {
    isRegistered,
    deviceToken,
    permissionStatus,
    initializeMobileNotifications,
    isMobile: Capacitor.isNativePlatform(),
  };
};
