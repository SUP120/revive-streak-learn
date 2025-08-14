import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, CheckCircle, AlertCircle, Brain } from "lucide-react";
import { cn } from "@/lib/utils";

interface Topic {
  id: string;
  title: string;
  description?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  nextReview: Date;
  streak: number;
  completed: boolean;
  dueToday: boolean;
  overdue: boolean;
}

interface TopicCardProps {
  topic: Topic;
  onComplete?: (topicId: string) => void;
  variant?: 'default' | 'compact';
}

export const TopicCard = ({ topic, onComplete, variant = 'default' }: TopicCardProps) => {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-secondary text-secondary-foreground';
      case 'medium': return 'bg-primary/10 text-primary';
      case 'hard': return 'bg-due/10 text-due';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusIcon = () => {
    if (topic.completed) return <CheckCircle className="h-4 w-4 text-accent" />;
    if (topic.overdue) return <AlertCircle className="h-4 w-4 text-due" />;
    if (topic.dueToday) return <Clock className="h-4 w-4 text-primary" />;
    return <Brain className="h-4 w-4 text-muted-foreground" />;
  };

  const getCardStyle = () => {
    if (topic.completed) return "border-accent/20 bg-gradient-to-br from-accent/5 to-accent/10";
    if (topic.overdue) return "border-due/20 bg-gradient-to-br from-due/5 to-due/10";
    if (topic.dueToday) return "border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10";
    return "gradient-card border-border/50";
  };

  if (variant === 'compact') {
    return (
      <Card className={cn(
        "transition-smooth hover:shadow-card cursor-pointer",
        getCardStyle()
      )}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {getStatusIcon()}
              <div>
                <h4 className="font-medium text-sm">{topic.title}</h4>
                <p className="text-xs text-muted-foreground">
                  Streak: {topic.streak} days
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className={getDifficultyColor(topic.difficulty)}>
                {topic.difficulty}
              </Badge>
              {topic.dueToday && !topic.completed && (
                <Button 
                  size="sm" 
                  variant="gradient"
                  onClick={() => onComplete?.(topic.id)}
                >
                  Review
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn(
      "transition-smooth hover:shadow-card hover:-translate-y-1",
      getCardStyle()
    )}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <div>
              <h3 className="font-semibold text-base">{topic.title}</h3>
              {topic.description && (
                <p className="text-sm text-muted-foreground mt-1">
                  {topic.description}
                </p>
              )}
            </div>
          </div>
          <Badge variant="secondary" className={getDifficultyColor(topic.difficulty)}>
            {topic.difficulty}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              🔥 {topic.streak} day streak
            </span>
            <span>
              Next: {topic.nextReview.toLocaleDateString()}
            </span>
          </div>
          
          {topic.dueToday && !topic.completed && (
            <Button 
              variant="gradient"
              onClick={() => onComplete?.(topic.id)}
              className="ml-2"
            >
              Review Now
            </Button>
          )}
          
          {topic.completed && (
            <Button variant="success" disabled>
              ✓ Completed
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};