import { useEffect, useState } from 'react';
import OneSignal from 'react-onesignal';
import { useToast } from '@/hooks/use-toast';

interface NotificationSettings {
  enabled: boolean;
  appId: string;
}

const SPACED_REPETITION_INTERVALS = [2, 2, 7, 30]; // Days: 2, 2, 7, 30

export const useNotifications = () => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const { toast } = useToast();

  const initializeOneSignal = async (appId: string) => {
    try {
      if (!appId) {
        console.warn('OneSignal App ID not provided');
        return false;
      }

      await OneSignal.init({
        appId,
        safari_web_id: appId,
        notifyButton: {
          enable: false,
        },
        allowLocalhostAsSecureOrigin: true,
      });

      setIsInitialized(true);
      
      // Check if permission is already granted
      const permission = Notification.permission;
      setPermissionGranted(permission === 'granted');
      
      return true;
    } catch (error) {
      console.error('Failed to initialize OneSignal:', error);
      toast({
        title: "Notification Setup Failed",
        description: "Could not initialize push notifications",
        variant: "destructive",
      });
      return false;
    }
  };

  const requestPermission = async () => {
    if (!isInitialized) {
      toast({
        title: "Notifications Not Ready",
        description: "Please configure OneSignal App ID first",
        variant: "destructive",
      });
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      setPermissionGranted(permission === 'granted');
      
      if (permission === 'granted') {
        toast({
          title: "Notifications Enabled",
          description: "You'll receive reminders for your reviews",
        });
      } else {
        toast({
          title: "Notifications Disabled",
          description: "You can enable them later in settings",
          variant: "destructive",
        });
      }
      
      return permission === 'granted';
    } catch (error) {
      console.error('Failed to request notification permission:', error);
      toast({
        title: "Permission Error",
        description: "Could not request notification permission",
        variant: "destructive",
      });
      return false;
    }
  };

  const scheduleTopicReminder = async (topicId: string, topicTitle: string, reviewCount: number) => {
    if (!isInitialized || !permissionGranted) {
      return false;
    }

    try {
      // Get the interval index (0, 1, 2, 3) based on review count
      const intervalIndex = Math.min(reviewCount, SPACED_REPETITION_INTERVALS.length - 1);
      const daysFromNow = SPACED_REPETITION_INTERVALS[intervalIndex];
      
      // Calculate the delivery time
      const deliveryTime = new Date();
      deliveryTime.setDate(deliveryTime.getDate() + daysFromNow);
      deliveryTime.setHours(9, 0, 0, 0); // 9 AM

      // Schedule the notification using local notification
      // Note: OneSignal web SDK doesn't support scheduling, so we'll use a workaround
      setTimeout(async () => {
        try {
          if ('serviceWorker' in navigator && 'Notification' in window) {
            new Notification(`Time to review: ${topicTitle}`, {
              body: `Your spaced repetition reminder is ready. Review "${topicTitle}" to maintain your streak!`,
              icon: 'https://via.placeholder.com/256x256?text=📚',
              tag: `topic-${topicId}`,
              data: { topicId, reviewCount }
            });
          }
        } catch (error) {
          console.error('Failed to show notification:', error);
        }
      }, daysFromNow * 24 * 60 * 60 * 1000); // Convert days to milliseconds

      console.log(`Scheduled reminder for "${topicTitle}" in ${daysFromNow} days`);
      return true;
    } catch (error) {
      console.error('Failed to schedule notification:', error);
      return false;
    }
  };

  const cancelTopicReminder = async (topicId: string) => {
    if (!isInitialized) return false;

    try {
      // OneSignal doesn't have a direct way to cancel scheduled notifications
      // In a production app, you'd typically handle this server-side
      console.log(`Would cancel reminder for topic ${topicId}`);
      return true;
    } catch (error) {
      console.error('Failed to cancel notification:', error);
      return false;
    }
  };

  const sendImmediateReminder = async (message: string) => {
    if (!isInitialized || !permissionGranted) {
      return false;
    }

    try {
      if ('Notification' in window) {
        new Notification('Study Reminder', {
          body: message,
          icon: 'https://via.placeholder.com/256x256?text=🎯',
        });
      }
      return true;
    } catch (error) {
      console.error('Failed to send immediate notification:', error);
      return false;
    }
  };

  // Set up notification click handler
  useEffect(() => {
    if (isInitialized) {
      // Set up notification click handler for browser notifications
      navigator.serviceWorker?.addEventListener('message', (event) => {
        if (event.data.type === 'notification-click') {
          const topicId = event.data.topicId;
          if (topicId) {
            window.location.href = `${window.location.origin}/?topic=${topicId}`;
          }
        }
      });
    }
  }, [isInitialized]);

  return {
    isInitialized,
    permissionGranted,
    initializeOneSignal,
    requestPermission,
    scheduleTopicReminder,
    cancelTopicReminder,
    sendImmediateReminder,
  };
};