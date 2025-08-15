import { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bell, Smartphone, Globe } from 'lucide-react';

export const OneSignalSetup = () => {
  useEffect(() => {
    // Auto-initialize OneSignal for web notifications from dashboard
    if (typeof window !== 'undefined' && !(window as any).OneSignal) {
      const script = document.createElement('script');
      script.src = 'https://cdn.onesignal.com/sdks/OneSignalSDK.js';
      script.async = true;
      
      script.onload = () => {
        (window as any).OneSignal = (window as any).OneSignal || [];
        (window as any).OneSignal.push(function() {
          (window as any).OneSignal.init({
            appId: "YOUR_ONESIGNAL_APP_ID", // You'll need to replace this
            safari_web_id: "web.onesignal.auto.YOUR_ONESIGNAL_APP_ID",
            notifyButton: {
              enable: false, // We don't want the default notify button
            },
            allowLocalhostAsSecureOrigin: true,
          });
        });
      };
      
      document.head.appendChild(script);
    }
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="w-5 h-5" />
          OneSignal Dashboard Notifications
        </CardTitle>
        <CardDescription>
          Send notifications directly from OneSignal dashboard
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4" />
          <span className="text-sm">Web notifications ready</span>
          <Badge variant="secondary">Auto-enabled</Badge>
        </div>
        
        <div className="flex items-center gap-2">
          <Smartphone className="w-4 h-4" />
          <span className="text-sm">Mobile notifications ready</span>
          <Badge variant="secondary">Auto-enabled</Badge>
        </div>
        
        <div className="text-xs text-muted-foreground bg-muted p-3 rounded">
          <strong>How to send from OneSignal Dashboard:</strong>
          <ol className="list-decimal list-inside mt-2 space-y-1">
            <li>Go to OneSignal dashboard → Messages → New Message</li>
            <li>Select "Push" notification type</li>
            <li>Choose "Send to Segments" → All Users</li>
            <li>Add your title and message</li>
            <li>Click "Send Message"</li>
          </ol>
        </div>
      </CardContent>
    </Card>
  );
};