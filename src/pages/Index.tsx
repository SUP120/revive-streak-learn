import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Navigation } from '@/components/Navigation';
import { TodayPage } from '@/pages/TodayPage';
import { TopicsPage } from '@/pages/TopicsPage';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Database, Smartphone, LogOut } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useMobileNotifications } from '@/hooks/useMobileNotifications';
import { NotificationSettings } from '@/components/NotificationSettings';
import { NotificationTestCard } from '@/components/NotificationTestCard';
import { AdminNotificationPanel } from '@/components/AdminNotificationPanel';
import { OneSignalSetup } from '@/components/OneSignalSetup';

const Index = () => {
  const { user, loading, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState('today');
  
  // Initialize mobile notifications for Android
  useMobileNotifications();

  // Redirect to auth if not authenticated
  if (!user && !loading) {
    return <Navigate to="/auth" replace />;
  }

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'today':
        return <TodayPage />;
      case 'topics':
        return <TopicsPage />;
      case 'stats':
        return (
          <div className="max-w-md mx-auto p-4 pb-20 min-h-screen space-y-6">
            <div className="text-center space-y-2">
              <h1 className="text-2xl font-bold gradient-genz bg-clip-text text-transparent text-glow">
                Your Stats
              </h1>
              <p className="text-sm text-muted-foreground">Track your learning progress</p>
            </div>
            
            <Card className="glass-effect neon-border hover-lift">
              <CardHeader>
                <CardTitle className="text-primary text-glow">Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Detailed analytics coming soon! This will show your learning progress, streak history, and performance insights.
                </p>
              </CardContent>
            </Card>
          </div>
        );
      case 'settings':
        return (
          <div className="max-w-md mx-auto p-4 pb-20 space-y-6 min-h-screen">
            <div className="text-center space-y-2">
              <h1 className="text-2xl font-bold gradient-genz bg-clip-text text-transparent text-glow">
                Settings
              </h1>
              <p className="text-sm text-muted-foreground">Manage your account and preferences</p>
            </div>
            
            <Card className="glass-effect neon-border hover-lift">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary text-glow">
                  <Database className="h-5 w-5" />
                  Account Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    Signed in as: <span className="font-medium text-primary">{user?.email}</span>
                  </p>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={signOut}
                  className="flex items-center gap-2 hover-lift border-primary/30 hover:bg-primary/10 hover:text-primary"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </CardContent>
            </Card>
            
            <NotificationTestCard />
            
            <NotificationSettings />
            
            <OneSignalSetup />
            
            <AdminNotificationPanel />
            
            <Card className="glass-effect border-accent/30 hover-lift">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-accent text-glow">
                  <Smartphone className="h-5 w-5" />
                  Mobile App
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">
                  This app is designed mobile-first and can be converted to a native mobile app using Capacitor.
                </p>
                <Button variant="outline" size="sm" disabled className="border-accent/30">
                  Setup Mobile App (Coming Soon)
                </Button>
              </CardContent>
            </Card>
          </div>
        );
      default:
        return <TodayPage />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {renderContent()}
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
};

export default Index;
