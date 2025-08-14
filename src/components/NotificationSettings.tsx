import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Bell, BellOff, Settings } from 'lucide-react';
import { useNotifications } from '@/hooks/useNotifications';
import { useToast } from '@/hooks/use-toast';

interface NotificationSettingsProps {
  className?: string;
}

export const NotificationSettings = ({ className }: NotificationSettingsProps) => {
  const [appId, setAppId] = useState('');
  const [savedAppId, setSavedAppId] = useState('');
  const [testMode, setTestMode] = useState(false);
  const { toast } = useToast();
  
  const {
    isInitialized,
    permissionGranted,
    initializeOneSignal,
    requestPermission,
    sendImmediateReminder,
  } = useNotifications();

  // Load saved settings
  useEffect(() => {
    const saved = localStorage.getItem('onesignal_app_id');
    if (saved) {
      setSavedAppId(saved);
      setAppId(saved);
      // Auto-initialize if app ID is saved
      initializeOneSignal(saved);
    }
  }, []);

  const handleSaveAppId = async () => {
    if (!appId.trim()) {
      toast({
        title: "Invalid App ID",
        description: "Please enter a valid OneSignal App ID",
        variant: "destructive",
      });
      return;
    }

    localStorage.setItem('onesignal_app_id', appId);
    setSavedAppId(appId);
    
    const success = await initializeOneSignal(appId);
    if (success) {
      toast({
        title: "OneSignal Configured",
        description: "Notification system is ready to use",
      });
    }
  };

  const handleTestNotification = async () => {
    const success = await sendImmediateReminder(
      "This is a test notification! Your spaced repetition system is working. 📚"
    );
    
    if (success) {
      toast({
        title: "Test Sent",
        description: "Check your notifications",
      });
    } else {
      toast({
        title: "Test Failed",
        description: "Could not send test notification",
        variant: "destructive",
      });
    }
  };

  const getStatusMessage = () => {
    if (!isInitialized) {
      return { text: "Not configured", color: "text-muted-foreground" };
    }
    if (!permissionGranted) {
      return { text: "Permission needed", color: "text-yellow-600" };
    }
    return { text: "Active", color: "text-green-600" };
  };

  const status = getStatusMessage();

  return (
    <Card className={`gradient-card border-border/50 ${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Spaced Repetition Notifications
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Get automatic reminders using the 2-2-7-30 day pattern
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Status */}
        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
          <div className="flex items-center gap-2">
            {permissionGranted ? (
              <Bell className="h-4 w-4 text-green-600" />
            ) : (
              <BellOff className="h-4 w-4 text-muted-foreground" />
            )}
            <span className="text-sm font-medium">Status:</span>
            <span className={`text-sm ${status.color}`}>
              {status.text}
            </span>
          </div>
        </div>

        {/* OneSignal App ID Configuration */}
        <div className="space-y-2">
          <Label htmlFor="app-id">OneSignal App ID</Label>
          <div className="flex gap-2">
            <Input
              id="app-id"
              value={appId}
              onChange={(e) => setAppId(e.target.value)}
              placeholder="Enter your OneSignal App ID"
              className="flex-1"
            />
            <Button 
              onClick={handleSaveAppId}
              disabled={appId === savedAppId}
              size="sm"
            >
              Save
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Get your App ID from OneSignal dashboard → Settings → Keys & IDs
          </p>
        </div>

        {/* Permission Request */}
        {isInitialized && !permissionGranted && (
          <Button onClick={requestPermission} className="w-full">
            <Bell className="h-4 w-4 mr-2" />
            Enable Notifications
          </Button>
        )}

        {/* Test Notification */}
        {isInitialized && permissionGranted && (
          <div className="space-y-2">
            <Button 
              onClick={handleTestNotification} 
              variant="outline" 
              className="w-full"
            >
              Send Test Notification
            </Button>
          </div>
        )}

        {/* Settings */}
        <div className="space-y-3 pt-2 border-t border-border/50">
          <div className="flex items-center justify-between">
            <Label htmlFor="test-mode" className="text-sm">
              Test Mode (shorter intervals)
            </Label>
            <Switch
              id="test-mode"
              checked={testMode}
              onCheckedChange={setTestMode}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Test mode uses 1-minute intervals instead of days for testing
          </p>
        </div>

        {/* How it works */}
        <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
          <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
            <Settings className="h-4 w-4" />
            How Spaced Repetition Works
          </h4>
          <ul className="text-xs text-muted-foreground space-y-1">
            <li>• 1st reminder: 2 days after review</li>
            <li>• 2nd reminder: 2 days after that</li>
            <li>• 3rd reminder: 7 days later</li>
            <li>• 4th+ reminders: 30 days apart</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};