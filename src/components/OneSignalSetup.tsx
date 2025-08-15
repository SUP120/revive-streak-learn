
import { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Bell, Smartphone, Globe, ExternalLink, Settings } from 'lucide-react';
import { useMobileNotifications } from '@/hooks/useMobileNotifications';

export const OneSignalSetup = () => {
  const { isRegistered, deviceToken, permissionStatus, isMobile } = useMobileNotifications();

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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'granted':
        return <Badge className="bg-green-500">✅ Granted</Badge>;
      case 'denied':
        return <Badge variant="destructive">❌ Denied</Badge>;
      case 'prompt':
        return <Badge variant="secondary">⏳ Pending</Badge>;
      default:
        return <Badge variant="outline">❓ Unknown</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="w-5 h-5" />
          OneSignal Dashboard Notifications
        </CardTitle>
        <CardDescription>
          Send notifications directly from OneSignal dashboard to all devices
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Platform Status */}
        <div className="grid grid-cols-1 gap-3">
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4" />
              <span className="text-sm font-medium">Web notifications</span>
            </div>
            <Badge variant="secondary">Auto-enabled</Badge>
          </div>
          
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4" />
              <span className="text-sm font-medium">Mobile notifications</span>
            </div>
            {isMobile ? (
              <div className="flex items-center gap-2">
                {getStatusBadge(permissionStatus)}
                {isRegistered && <Badge className="bg-blue-500">📱 Registered</Badge>}
              </div>
            ) : (
              <Badge variant="outline">Web Only</Badge>
            )}
          </div>
        </div>

        {/* Device Token Info (for debugging) */}
        {deviceToken && (
          <Alert>
            <Settings className="h-4 w-4" />
            <AlertDescription className="text-xs">
              <strong>Device Token:</strong> {deviceToken.substring(0, 20)}...
              <br />
              <em>Device successfully registered with FCM</em>
            </AlertDescription>
          </Alert>
        )}

        {/* FCM Setup Instructions */}
        <Alert>
          <ExternalLink className="h-4 w-4" />
          <AlertDescription>
            <strong>Google FCM Setup for OneSignal:</strong>
            <ol className="list-decimal list-inside mt-2 space-y-1 text-sm">
              <li>Go to <strong>Google Cloud Console</strong></li>
              <li>Enable <strong>Firebase Cloud Messaging API</strong></li>
              <li>Create Service Account with FCM Admin role</li>
              <li>Download JSON key file</li>
              <li>Upload to OneSignal → Settings → Platforms → Google Android (FCM)</li>
            </ol>
          </AlertDescription>
        </Alert>

        {/* How to Send Notifications */}
        <div className="text-xs text-muted-foreground bg-muted p-3 rounded">
          <strong>How to send from OneSignal Dashboard:</strong>
          <ol className="list-decimal list-inside mt-2 space-y-1">
            <li>Go to OneSignal dashboard → Messages → New Message</li>
            <li>Select "Push" notification type</li>
            <li>Choose "Send to Segments" → All Users</li>
            <li>Add your title and message</li>
            <li>Click "Send Message"</li>
          </ol>
          
          <div className="mt-3 p-2 bg-background rounded border-l-4 border-primary">
            <strong>✅ Yes, notifications will reach your mobile app!</strong>
            <br />
            Once FCM is configured, notifications sent from OneSignal dashboard will appear on all registered devices (web browsers + mobile apps).
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
