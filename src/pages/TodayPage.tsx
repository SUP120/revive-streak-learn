import { useState, useEffect } from 'react';
import { StatsCard } from '@/components/StatsCard';
import { TopicCard } from '@/components/TopicCard';
import { ProgressRing } from '@/components/ProgressRing';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Brain, 
  Target, 
  Flame, 
  TrendingUp, 
  Calendar,
  AlertCircle,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { 
  mockTopics, 
  mockUserStats, 
  getTodaysTopics, 
  getOverdueTopics,
  completeTopicReview,
  type Topic 
} from '@/data/mockData';
import { useToast } from '@/hooks/use-toast';
import { useNotifications } from '@/hooks/useNotifications';

export const TodayPage = () => {
  const [topics, setTopics] = useState<Topic[]>(mockTopics);
  const [stats] = useState(mockUserStats);
  const { toast } = useToast();
  const { scheduleTopicReminder } = useNotifications();

  const todaysTopics = topics.filter(topic => topic.dueToday);
  const overdueTopics = topics.filter(topic => topic.overdue);
  const completedToday = topics.filter(topic => topic.completed && topic.dueToday);
  
  const totalDueToday = todaysTopics.length + overdueTopics.length;
  const completionRate = totalDueToday > 0 ? (completedToday.length / totalDueToday) * 100 : 0;

  const handleCompleteReview = (topicId: string) => {
    const topic = topics.find(t => t.id === topicId);
    if (!topic) return;

    setTopics(completeTopicReview(topicId, scheduleTopicReminder));
    
    toast({
      title: "Great job! 🎉",
      description: `${topic.title} completed! Reminder scheduled for next review`,
    });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning! ☀️";
    if (hour < 18) return "Good afternoon! 🌤️";
    return "Good evening! 🌙";
  };

  return (
    <div className="max-w-md mx-auto p-4 pb-20 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold gradient-primary bg-clip-text text-transparent">
          Rewise
        </h1>
        <p className="text-muted-foreground">{getGreeting()}</p>
      </div>

      {/* Daily Progress Overview */}
      <Card className="gradient-card border-border/50">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-lg flex items-center justify-center gap-2">
            <Calendar className="h-5 w-5" />
            Today's Progress
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center space-y-4">
          <ProgressRing 
            progress={completionRate} 
            size="lg"
            className="mb-2"
          />
          <div className="text-center">
            <p className="text-2xl font-bold">{completedToday.length}/{totalDueToday}</p>
            <p className="text-sm text-muted-foreground">Topics completed</p>
          </div>
        </CardContent>
      </Card>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatsCard
          title="Current Streak"
          value={stats.currentStreak}
          subtitle="days in a row"
          icon={<Flame className="h-4 w-4" />}
          variant="streak"
        />
        <StatsCard
          title="Total Reviews"
          value={stats.totalReviews}
          subtitle="this month"
          icon={<Brain className="h-4 w-4" />}
          variant="primary"
        />
      </div>

      {/* Overdue Topics (if any) */}
      {overdueTopics.length > 0 && (
        <Card className="border-due/20 bg-gradient-to-br from-due/5 to-due/10">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2 text-due">
              <AlertCircle className="h-5 w-5" />
              Overdue ({overdueTopics.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {overdueTopics.map((topic) => (
              <TopicCard
                key={topic.id}
                topic={topic}
                onComplete={handleCompleteReview}
                variant="compact"
              />
            ))}
          </CardContent>
        </Card>
      )}

      {/* Today's Reviews */}
      <Card className="gradient-card border-border/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Due Today ({todaysTopics.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {todaysTopics.length > 0 ? (
            todaysTopics.map((topic) => (
              <TopicCard
                key={topic.id}
                topic={topic}
                onComplete={handleCompleteReview}
                variant="compact"
              />
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-accent" />
              <p className="font-medium">All caught up! 🎉</p>
              <p className="text-sm">No topics due for review today</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      {totalDueToday > 0 && completedToday.length < totalDueToday && (
        <div className="flex gap-3">
          <Button 
            variant="gradient" 
            className="flex-1"
            onClick={() => {
              // Review all would go to a focused review mode
              toast({
                title: "Starting review session",
                description: "Review mode coming soon!"
              });
            }}
          >
            Review All ({totalDueToday - completedToday.length})
          </Button>
        </div>
      )}
    </div>
  );
};