import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Bell, 
  TestTube, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  Settings,
  Smartphone,
  Globe
} from 'lucide-react';
import { useNotifications } from '@/hooks/useNotifications';
import { useMobileNotifications } from '@/hooks/useMobileNotifications';
import { useToast } from '@/hooks/use-toast';

export const NotificationTestCard = () => {
  const [testAppId, setTestAppId] = useState('');
  const [testLoading, setTestLoading] = useState(false);
  const { 
    isInitialized, 
    permissionGranted, 
    initializeOneSignal, 
    requestPermission,
    sendImmediateReminder 
  } = useNotifications();
  const { 
    isRegistered: mobileRegistered, 
    isMobile, 
    initializeMobileNotifications 
  } = useMobileNotifications();
  const { toast } = useToast();

  const handleInitialize = async () => {
    if (!testAppId.trim()) {
      toast({
        title: "App ID Required",
        description: "Please enter your OneSignal App ID",
        variant: "destructive",
      });
      return;
    }

    setTestLoading(true);
    const success = await initializeOneSignal(testAppId.trim());
    
    if (success) {
      toast({
        title: "OneSignal Initialized! ✅",
        description: "Ready to set up notifications",
      });
    }
    setTestLoading(false);
  };

  const handleTestNotification = async () => {
    const success = await sendImmediateReminder("🧪 Test notification - your notification system is working perfectly!");
    
    if (success) {
      toast({
        title: "Test Sent! 🔔",
        description: "Check if you received the notification",
      });
    }
  };

  const getInitStatus = () => {
    if (!isInitialized) return { icon: XCircle, color: "text-due", status: "Not Initialized" };
    return { icon: CheckCircle2, color: "text-accent", status: "Initialized" };
  };

  const getPermissionStatus = () => {
    if (!permissionGranted) return { icon: AlertTriangle, color: "text-streak", status: "Permission Needed" };
    return { icon: CheckCircle2, color: "text-accent", status: "Permission Granted" };
  };

  const initStatus = getInitStatus();
  const permStatus = getPermissionStatus();

  return (
    <Card className="gradient-card border-primary/20 shadow-floating">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
          <TestTube className="h-5 w-5" />
          OneSignal Setup & Testing
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Status Indicators */}
        <div className="grid grid-cols-3 gap-3">
          <div className="flex items-center gap-2 p-3 rounded-lg bg-background/50">
            <initStatus.icon className={`h-4 w-4 ${initStatus.color}`} />
            <div>
              <p className="text-sm font-medium">{initStatus.status}</p>
              <p className="text-xs text-muted-foreground">OneSignal SDK</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-3 rounded-lg bg-background/50">
            <permStatus.icon className={`h-4 w-4 ${permStatus.color}`} />
            <div>
              <p className="text-sm font-medium">{permStatus.status}</p>
              <p className="text-xs text-muted-foreground">Browser</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-3 rounded-lg bg-background/50">
            {isMobile ? (
              mobileRegistered ? (
                <CheckCircle2 className="h-4 w-4 text-accent" />
              ) : (
                <Smartphone className="h-4 w-4 text-streak" />
              )
            ) : (
              <Globe className="h-4 w-4 text-muted-foreground" />
            )}
            <div>
              <p className="text-sm font-medium">
                {isMobile ? (mobileRegistered ? 'Mobile Ready' : 'Mobile Setup') : 'Web Only'}
              </p>
              <p className="text-xs text-muted-foreground">
                {isMobile ? 'Native App' : 'Browser'}
              </p>
            </div>
          </div>
        </div>

        {/* Setup Steps */}
        <Alert>
          <Settings className="h-4 w-4" />
          <AlertDescription className="text-sm">
            <strong>OneSignal Setup Steps:</strong><br/>
            1. Create account at OneSignal.com<br/>
            2. Create new app → Web Push platform<br/>
            3. Copy your App ID and paste below<br/>
            4. Configure your site URL in OneSignal dashboard
          </AlertDescription>
        </Alert>

        {/* App ID Input */}
        <div className="space-y-2">
          <label className="text-sm font-medium">OneSignal App ID</label>
          <Input
            placeholder="Enter your OneSignal App ID"
            value={testAppId}
            onChange={(e) => setTestAppId(e.target.value)}
            className="bg-background/50 border-primary/20"
          />
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          {!isInitialized ? (
            <Button 
              onClick={handleInitialize} 
              disabled={testLoading || !testAppId.trim()}
              className="w-full gradient-primary"
            >
              {testLoading ? 'Initializing...' : 'Initialize OneSignal'}
            </Button>
          ) : (
            <>
              {!permissionGranted ? (
                <Button 
                  onClick={requestPermission}
                  className="w-full gradient-streak"
                >
                  <Bell className="h-4 w-4 mr-2" />
                  Request Notification Permission
                </Button>
              ) : (
                <Button 
                  onClick={handleTestNotification}
                  className="w-full gradient-genz text-glow shadow-neon"
                >
                  <TestTube className="h-4 w-4 mr-2" />
                  Send Test Notification
                </Button>
              )}
            </>
          )}
        </div>

        {/* Setup Guide */}
        <div className="text-xs text-muted-foreground space-y-1">
          <p className="font-medium text-foreground">Quick Setup Guide:</p>
          <div className="flex items-center gap-2">
            <Globe className="h-3 w-3" />
            <span>Go to <strong>OneSignal.com</strong> → Dashboard</span>
          </div>
          <div className="flex items-center gap-2">
            <Smartphone className="h-3 w-3" />
            <span>Create App → Choose <strong>Web Push</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Settings className="h-3 w-3" />
            <span>Copy App ID → Configure site settings</span>
          </div>
        </div>

        {/* Status Summary */}
        {isInitialized && permissionGranted && (
          <Alert className="border-accent/20 bg-accent/10">
            <CheckCircle2 className="h-4 w-4" />
            <AlertDescription className="text-accent">
              🎉 Notifications are fully set up! Your users will get reminders at 2-2-7-30 day intervals.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};