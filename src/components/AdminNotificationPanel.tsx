import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Send, 
  Users, 
  User,
  Bell,
  CheckCircle2,
  AlertTriangle,
  Clock
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

export const AdminNotificationPanel = () => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sendToAll, setSendToAll] = useState(true);
  const [specificUserId, setSpecificUserId] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastResult, setLastResult] = useState<any>(null);
  const { toast } = useToast();

  const sendManualNotification = async () => {
    if (!title.trim() || !message.trim()) {
      toast({
        title: "Missing Information",
        description: "Please enter both title and message",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const payload = {
        title: title.trim(),
        message: message.trim(),
        sendToAll,
        userIds: sendToAll ? undefined : [specificUserId.trim()]
      };

      const { data, error } = await supabase.functions.invoke('send-notification', {
        body: payload
      });

      if (error) {
        throw error;
      }

      setLastResult(data);
      toast({
        title: "Notification Sent! 🚀",
        description: `Sent to ${data.recipients || 'unknown'} users`,
      });

      // Clear form
      setTitle('');
      setMessage('');
      setSpecificUserId('');
    } catch (error) {
      console.error('Failed to send notification:', error);
      toast({
        title: "Failed to Send",
        description: "Could not send notification. Check console for details.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const triggerReviewReminders = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('check-review-reminders');

      if (error) {
        throw error;
      }

      setLastResult(data);
      toast({
        title: "Review Reminders Triggered! ⏰",
        description: `Processed ${data.totalTopics || 0} topics, sent ${data.notificationsSent || 0} notifications`,
      });
    } catch (error) {
      console.error('Failed to trigger review reminders:', error);
      toast({
        title: "Failed to Trigger",
        description: "Could not trigger review reminders. Check console for details.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="gradient-card border-primary/20 shadow-floating">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-primary">
          <Send className="h-5 w-5" />
          Admin Notification Panel
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Manual Notification Section */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">Send Manual Notification</h3>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Title</label>
            <Input
              placeholder="Notification title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-background/50 border-primary/20"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Message</label>
            <Textarea
              placeholder="Notification message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="bg-background/50 border-primary/20 min-h-[100px]"
            />
          </div>

          {/* Targeting Options */}
          <div className="space-y-3">
            <label className="text-sm font-medium">Send To:</label>
            <div className="flex gap-2">
              <Button
                variant={sendToAll ? "default" : "outline"}
                size="sm"
                onClick={() => setSendToAll(true)}
                className="flex items-center gap-2"
              >
                <Users className="h-4 w-4" />
                All Users
              </Button>
              <Button
                variant={!sendToAll ? "default" : "outline"}
                size="sm"
                onClick={() => setSendToAll(false)}
                className="flex items-center gap-2"
              >
                <User className="h-4 w-4" />
                Specific User
              </Button>
            </div>
            
            {!sendToAll && (
              <Input
                placeholder="Enter user ID"
                value={specificUserId}
                onChange={(e) => setSpecificUserId(e.target.value)}
                className="bg-background/50 border-primary/20"
              />
            )}
          </div>

          <Button 
            onClick={sendManualNotification}
            disabled={loading || !title.trim() || !message.trim()}
            className="w-full gradient-primary"
          >
            {loading ? 'Sending...' : 'Send Notification'}
            <Send className="h-4 w-4 ml-2" />
          </Button>
        </div>

        {/* Automatic Reminders Section */}
        <div className="space-y-4 pt-4 border-t border-primary/20">
          <h3 className="text-lg font-semibold text-foreground">Review Reminders</h3>
          
          <Alert>
            <Clock className="h-4 w-4" />
            <AlertDescription>
              This manually triggers review reminders for topics due today. 
              In production, this runs automatically via cron job.
            </AlertDescription>
          </Alert>

          <Button 
            onClick={triggerReviewReminders}
            disabled={loading}
            className="w-full gradient-streak"
          >
            {loading ? 'Processing...' : 'Trigger Review Reminders'}
            <Bell className="h-4 w-4 ml-2" />
          </Button>
        </div>

        {/* Last Result */}
        {lastResult && (
          <div className="space-y-2 pt-4 border-t border-primary/20">
            <h4 className="text-sm font-medium text-foreground">Last Result:</h4>
            <div className="p-3 rounded-lg bg-background/50 text-xs">
              <pre className="whitespace-pre-wrap text-muted-foreground">
                {JSON.stringify(lastResult, null, 2)}
              </pre>
            </div>
          </div>
        )}

        {/* Status Indicators */}
        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-primary/20">
          <div className="flex items-center gap-2 p-3 rounded-lg bg-accent/10">
            <CheckCircle2 className="h-4 w-4 text-accent" />
            <div>
              <p className="text-sm font-medium">Manual Notifications</p>
              <p className="text-xs text-muted-foreground">Ready to send</p>
            </div>
          </div>
          <div className="flex items-center gap-2 p-3 rounded-lg bg-streak/10">
            <AlertTriangle className="h-4 w-4 text-streak" />
            <div>
              <p className="text-sm font-medium">Auto Reminders</p>
              <p className="text-xs text-muted-foreground">Manual trigger only</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};