import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { useToast } from '@/hooks/use-toast';

export const useMobileNotifications = () => {
  const [isRegistered, setIsRegistered] = useState(false);
  const [deviceToken, setDeviceToken] = useState<string | null>(null);
  const { toast } = useToast();

  const initializeMobileNotifications = async () => {
    if (!Capacitor.isNativePlatform()) {
      console.log('Not on native platform, skipping mobile notification setup');
      return false;
    }

    try {
      // Request permission
      const permResult = await PushNotifications.requestPermissions();
      
      if (permResult.receive === 'granted') {
        // Register for push notifications
        await PushNotifications.register();
        setIsRegistered(true);
        
        toast({
          title: "Mobile Notifications Enabled",
          description: "You'll receive push notifications on this device",
        });
        
        return true;
      } else {
        toast({
          title: "Notification Permission Denied",
          description: "Enable notifications in device settings to receive reminders",
          variant: "destructive",
        });
        return false;
      }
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

  useEffect(() => {
    if (Capacitor.isNativePlatform()) {
      // Set up notification listeners
      PushNotifications.addListener('registration', (token) => {
        console.log('Push notification token:', token.value);
        setDeviceToken(token.value);
        setIsRegistered(true);
      });

      PushNotifications.addListener('registrationError', (error) => {
        console.error('Push notification registration error:', error);
        toast({
          title: "Registration Failed",
          description: "Failed to register for push notifications",
          variant: "destructive",
        });
      });

      PushNotifications.addListener('pushNotificationReceived', (notification) => {
        console.log('Push notification received:', notification);
        // Handle received notification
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

      // Auto-initialize if on mobile
      initializeMobileNotifications();
    }

    return () => {
      // Cleanup listeners
      PushNotifications.removeAllListeners();
    };
  }, []);

  return {
    isRegistered,
    deviceToken,
    initializeMobileNotifications,
    isMobile: Capacitor.isNativePlatform(),
  };
};