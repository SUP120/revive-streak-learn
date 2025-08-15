import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Crown, Plus, Calendar } from 'lucide-react';
import { useSubscription } from '@/hooks/useSubscription';

interface SubscriptionPanelProps {
  className?: string;
}

export const SubscriptionPanel = ({ className }: SubscriptionPanelProps) => {
  const { subscription, loading, canAddTopic, initiateSubscription } = useSubscription();

  if (loading) {
    return (
      <Card className={`gradient-card border-border/50 ${className}`}>
        <CardContent className="p-6">
          <div className="animate-pulse">Loading subscription...</div>
        </CardContent>
      </Card>
    );
  }

  const { isSubscribed, weeklyTopicsCount } = subscription;
  const progressPercentage = isSubscribed ? 100 : (weeklyTopicsCount / 5) * 100;
  const remainingTopics = Math.max(0, 5 - weeklyTopicsCount);

  return (
    <Card className={`gradient-card border-border/50 ${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {isSubscribed ? (
            <Crown className="h-5 w-5 text-accent" />
          ) : (
            <Calendar className="h-5 w-5" />
          )}
          {isSubscribed ? 'Premium Member' : 'Free Plan'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isSubscribed && (
          <>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Weekly topics</span>
                <span>{weeklyTopicsCount}/5</span>
              </div>
              <Progress value={progressPercentage} className="h-2" />
              <p className="text-xs text-muted-foreground">
                {remainingTopics > 0 
                  ? `${remainingTopics} topics remaining this week`
                  : 'Weekly limit reached'
                }
              </p>
            </div>

            {!canAddTopic() && (
              <div className="p-3 rounded-lg bg-background/50 border border-border/50">
                <p className="text-sm font-medium mb-2">Upgrade to Premium</p>
                <p className="text-xs text-muted-foreground mb-3">
                  Get unlimited topics and advanced features for just ₹19/month
                </p>
                <Button 
                  size="sm" 
                  className="w-full"
                  onClick={initiateSubscription}
                >
                  <Crown className="h-4 w-4 mr-2" />
                  Upgrade Now
                </Button>
              </div>
            )}
          </>
        )}

        {isSubscribed && (
          <div className="p-3 rounded-lg bg-accent/20 border border-accent/30">
            <p className="text-sm font-medium text-accent">Premium Active</p>
            <p className="text-xs text-muted-foreground">
              Unlimited topics and all premium features
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};