import { AddTopicForm } from '@/components/AddTopicForm';
import { TopicList } from '@/components/TopicList';
import { ProgressRing } from '@/components/ProgressRing';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Brain, 
  Zap, 
  Target, 
  Calendar,
  AlertCircle,
  CheckCircle2,
  Clock,
  TrendingUp,
  BookOpen,
  Sparkles
} from 'lucide-react';
import { useTopics } from '@/hooks/useTopics';
import { useToast } from '@/hooks/use-toast';

export const TodayPage = () => {
  const { 
    topics, 
    loading, 
    completeTopicReview, 
    deleteTopic, 
    getTodaysTopics, 
    getOverdueTopics, 
    getStats,
    SPACED_REPETITION_INTERVALS 
  } = useTopics();
  const { toast } = useToast();

  const todaysTopics = getTodaysTopics();
  const overdueTopics = getOverdueTopics();
  const stats = getStats();

  const handleCompleteReview = async (topicId: string) => {
    await completeTopicReview(topicId);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "rise & grind! ✨";
    if (hour < 18) return "keep going! 💪";
    return "night session! 🌙";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-pulse gradient-genz w-12 h-12 rounded-full mx-auto"></div>
          <p className="text-muted-foreground">Loading your topics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-4 pb-20 space-y-6 min-h-screen">
      {/* Gen Z Header */}
      <div className="text-center space-y-3 relative">
        <div className="absolute inset-0 gradient-genz opacity-20 blur-3xl rounded-full"></div>
        <h1 className="text-3xl font-bold gradient-genz bg-clip-text text-transparent relative text-glow">
          Rewise
        </h1>
        <p className="text-primary font-medium">{getGreeting()}</p>
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Sparkles className="h-3 w-3" />
          <span>spaced repetition on autopilot</span>
          <Sparkles className="h-3 w-3" />
        </div>
      </div>

      {/* About Our Strategy */}
      <Card className="glass-effect neon-border hover-lift">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2 text-primary">
            <Brain className="h-5 w-5" />
            The Science Behind Forever Memory
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-foreground/90">
            We use <span className="text-primary font-semibold">spaced repetition</span> - the scientifically proven method to move information from short-term to long-term memory forever.
          </p>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <span>Review pattern:</span>
            {SPACED_REPETITION_INTERVALS.map((days, index) => (
              <div key={index} className="flex items-center gap-1">
                <span className="bg-primary/20 text-primary px-2 py-1 rounded text-xs font-mono">
                  {days}d
                </span>
                {index < SPACED_REPETITION_INTERVALS.length - 1 && (
                  <span>→</span>
                )}
              </div>
            ))}
            <span>→ ♾️</span>
          </div>
          <p className="text-xs text-accent">
            ✨ You'll get notified 2x before each review + on the day itself
          </p>
        </CardContent>
      </Card>

      {/* Add Topic Form */}
      <AddTopicForm />

      {/* Daily Progress Overview */}
      <Card className="glass-effect neon-border hover-lift">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-lg flex items-center justify-center gap-2 text-primary">
            <Target className="h-5 w-5" />
            Today's Mission
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center space-y-4">
          <ProgressRing 
            progress={stats.completionRate} 
            size="lg"
            className="mb-2"
          />
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">{stats.completedToday}/{stats.totalDue}</p>
            <p className="text-sm text-muted-foreground">reviews completed</p>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="glass-effect hover-lift text-center border-primary/30">
          <CardContent className="p-3">
            <div className="text-2xl font-bold text-primary text-glow">{stats.totalTopics}</div>
            <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
              <BookOpen className="h-3 w-3" />
              topics
            </div>
          </CardContent>
        </Card>
        <Card className="glass-effect hover-lift text-center border-accent/30">
          <CardContent className="p-3">
            <div className="text-2xl font-bold text-accent text-glow">{Math.round(stats.averageStreak)}</div>
            <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
              <TrendingUp className="h-3 w-3" />
              avg streak
            </div>
          </CardContent>
        </Card>
        <Card className="glass-effect hover-lift text-center border-due/30">
          <CardContent className="p-3">
            <div className="text-2xl font-bold text-due text-glow">{stats.overdueTopics}</div>
            <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
              <AlertCircle className="h-3 w-3" />
              overdue
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Overdue Topics (if any) */}
      {overdueTopics.length > 0 && (
        <Card className="glass-effect border-due/50 hover-lift shadow-neon">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2 text-due">
              <AlertCircle className="h-5 w-5" />
              Overdue Alert! ({overdueTopics.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <TopicList
              topics={overdueTopics}
              onComplete={handleCompleteReview}
              onDelete={deleteTopic}
              variant="today"
            />
          </CardContent>
        </Card>
      )}

      {/* Today's Reviews */}
      <Card className="glass-effect neon-border hover-lift">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2 text-primary">
            <Clock className="h-5 w-5" />
            Due Today ({todaysTopics.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {todaysTopics.length > 0 ? (
            <TopicList
              topics={todaysTopics}
              onComplete={handleCompleteReview}
              onDelete={deleteTopic}
              variant="today"
            />
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-accent shadow-neon" />
              <p className="font-medium text-accent">no cap, you're all caught up! 🔥</p>
              <p className="text-sm">add more topics to keep the grind going</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      {stats.totalDue > 0 && stats.completedToday < stats.totalDue && (
        <div className="flex gap-3">
          <Button 
            className="flex-1 gradient-genz text-glow shadow-neon hover:shadow-floating transition-all duration-300"
            onClick={() => {
              toast({
                title: "Focus mode loading...",
                description: "Batch review mode coming soon! 🚀"
              });
            }}
          >
            <Zap className="h-4 w-4 mr-2" />
            Review All ({stats.totalDue - stats.completedToday})
          </Button>
        </div>
      )}
    </div>
  );
};