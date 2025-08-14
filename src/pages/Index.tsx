import { useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { TodayPage } from '@/pages/TodayPage';
import { TopicsPage } from '@/pages/TopicsPage';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Database, Smartphone } from 'lucide-react';

const Index = () => {
  const [activeTab, setActiveTab] = useState('today');

  const renderContent = () => {
    switch (activeTab) {
      case 'today':
        return <TodayPage />;
      case 'topics':
        return <TopicsPage />;
      case 'stats':
        return (
          <div className="max-w-md mx-auto p-4 pb-20">
            <Card className="gradient-card border-border/50">
              <CardHeader>
                <CardTitle>Statistics</CardTitle>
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
          <div className="max-w-md mx-auto p-4 pb-20 space-y-4">
            <Card className="gradient-card border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Backend Setup Required
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  To enable user authentication, data persistence, and push notifications, connect your app to Supabase.
                </p>
                <div className="space-y-2">
                  <h4 className="font-medium">Features that need backend:</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• User accounts & sync across devices</li>
                    <li>• Persistent topic storage</li>
                    <li>• Push notifications for reviews</li>
                    <li>• Progress tracking & analytics</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
            
            <Card className="gradient-card border-border/50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Smartphone className="h-5 w-5" />
                  Mobile App
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3">
                  This app is designed mobile-first and can be converted to a native mobile app using Capacitor.
                </p>
                <Button variant="outline" size="sm" disabled>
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
