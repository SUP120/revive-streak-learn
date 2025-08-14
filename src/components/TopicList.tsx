import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  CheckCircle2, 
  Clock, 
  Calendar, 
  BookOpen, 
  Target, 
  Zap,
  Trash2,
  TrendingUp
} from 'lucide-react';
import { Topic } from '@/hooks/useTopics';

interface TopicListProps {
  topics: Topic[];
  onComplete: (topicId: string) => void;
  onDelete?: (topicId: string) => void;
  showActions?: boolean;
  variant?: 'today' | 'upcoming' | 'all';
}

export const TopicList = ({ 
  topics, 
  onComplete, 
  onDelete, 
  showActions = true, 
  variant = 'all' 
}: TopicListProps) => {
  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return <BookOpen className="h-3 w-3" />;
      case 'medium': return <Target className="h-3 w-3" />;
      case 'hard': return <Zap className="h-3 w-3" />;
      default: return <Target className="h-3 w-3" />;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-accent/20 text-accent';
      case 'medium': return 'bg-primary/20 text-primary';
      case 'hard': return 'bg-due/20 text-due';
      default: return 'bg-primary/20 text-primary';
    }
  };

  const getStatusColor = (topic: Topic) => {
    const today = new Date().toISOString().split('T')[0];
    if (topic.next_review_date < today) {
      return 'border-due/30 bg-due/5';
    }
    if (topic.next_review_date === today) {
      return 'border-primary/30 bg-primary/5';
    }
    return 'border-border/30 bg-card';
  };

  const isDueToday = (topic: Topic) => {
    const today = new Date().toISOString().split('T')[0];
    return topic.next_review_date <= today;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const diffTime = date.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays === -1) return 'Yesterday';
    if (diffDays < 0) return `${Math.abs(diffDays)} days overdue`;
    if (diffDays <= 7) return `In ${diffDays} days`;
    
    return date.toLocaleDateString();
  };

  if (topics.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <Calendar className="h-12 w-12 mx-auto mb-3 text-primary/50" />
        <p className="font-medium">No topics found</p>
        <p className="text-sm">
          {variant === 'today' ? 'All caught up! 🎉' : 'Add your first topic to get started'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {topics.map((topic) => (
        <Card 
          key={topic.id} 
          className={`transition-all duration-300 hover:shadow-card ${getStatusColor(topic)}`}
        >
          <CardContent className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-foreground truncate">
                    {topic.title}
                  </h3>
                  <Badge 
                    variant="secondary" 
                    className={`${getDifficultyColor(topic.difficulty)} text-xs flex items-center gap-1`}
                  >
                    {getDifficultyIcon(topic.difficulty)}
                    {topic.difficulty}
                  </Badge>
                </div>

                {topic.description && (
                  <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                    {topic.description}
                  </p>
                )}

                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    <span>{topic.streak} streak</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{formatDate(topic.next_review_date)}</span>
                  </div>
                  {topic.days_until_review !== undefined && topic.days_until_review > 0 && (
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      <span>{topic.days_until_review}d left</span>
                    </div>
                  )}
                </div>
              </div>

              {showActions && (
                <div className="flex items-center gap-2 flex-shrink-0">
                  {isDueToday(topic) ? (
                    <Button
                      size="sm"
                      onClick={() => onComplete(topic.id)}
                      className="gradient-primary text-xs hover:shadow-floating transition-all duration-300"
                    >
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Review
                    </Button>
                  ) : (
                    <Badge variant="outline" className="text-xs">
                      Scheduled
                    </Badge>
                  )}
                  
                  {onDelete && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onDelete(topic.id)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};