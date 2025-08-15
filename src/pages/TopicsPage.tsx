import { useState } from 'react';
import { TopicList } from '@/components/TopicList';
import { AddTopicForm } from '@/components/AddTopicForm';
import { SubscriptionPanel } from '@/components/SubscriptionPanel';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  BookOpen,
  Clock,
  CheckCircle,
  TrendingUp,
  Target,
  Zap,
  Plus
} from 'lucide-react';
import { useTopics } from '@/hooks/useTopics';

type FilterType = 'all' | 'due' | 'completed' | 'upcoming';

export const TopicsPage = () => {
  const { 
    topics, 
    loading, 
    completeTopicReview, 
    deleteTopic, 
    getTodaysTopics, 
    getOverdueTopics, 
    getUpcomingTopics,
    getStats 
  } = useTopics();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  const handleCompleteReview = async (topicId: string) => {
    await completeTopicReview(topicId);
  };

  const filteredTopics = topics.filter(topic => {
    // Search filter
    if (searchQuery && !topic.title.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }

    // Status filter
    const today = new Date().toISOString().split('T')[0];
    switch (activeFilter) {
      case 'due':
        return topic.next_review_date <= today && !topic.completed;
      case 'completed':
        return topic.last_reviewed_at && 
               topic.last_reviewed_at.split('T')[0] === today;
      case 'upcoming':
        return topic.next_review_date > today;
      default:
        return true;
    }
  });

  const stats = getStats();
  const todaysTopics = getTodaysTopics();
  const overdueTopics = getOverdueTopics();
  const upcomingTopics = getUpcomingTopics();

  const filterOptions = [
    { id: 'all' as FilterType, label: 'All', count: topics.length },
    { id: 'due' as FilterType, label: 'Due', count: todaysTopics.length + overdueTopics.length },
    { id: 'completed' as FilterType, label: 'Done', count: stats.completedToday },
    { id: 'upcoming' as FilterType, label: 'Future', count: upcomingTopics.length },
  ];

  const getFilterIcon = (filterId: FilterType) => {
    switch (filterId) {
      case 'due': return <Clock className="h-3 w-3" />;
      case 'completed': return <CheckCircle className="h-3 w-3" />;
      case 'upcoming': return <BookOpen className="h-3 w-3" />;
      default: return null;
    }
  };

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return <BookOpen className="h-4 w-4 text-accent" />;
      case 'medium': return <Target className="h-4 w-4 text-primary" />;
      case 'hard': return <Zap className="h-4 w-4 text-due" />;
      default: return <Target className="h-4 w-4 text-primary" />;
    }
  };

  if (loading) {
    return (
      <div className="max-w-md mx-auto p-4 pb-20 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-primary/20 rounded"></div>
          <div className="h-10 bg-primary/20 rounded"></div>
          <div className="flex gap-2">
            {[1,2,3,4].map(i => (
              <div key={i} className="h-8 w-16 bg-primary/20 rounded"></div>
            ))}
          </div>
          {[1,2,3].map(i => (
            <div key={i} className="h-20 bg-primary/20 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-4 pb-20 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold gradient-genz bg-clip-text text-transparent text-glow">
          Your Topics
        </h1>
        <p className="text-sm text-muted-foreground">
          {filteredTopics.length} of {topics.length} topics • spaced repetition active
        </p>
      </div>

      {/* Subscription Panel */}
      <SubscriptionPanel />

      {/* Add Topic Form */}
      <AddTopicForm />

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search your topics..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 bg-background/50 border-primary/20 focus:border-primary"
        />
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {filterOptions.map((option) => (
          <Badge
            key={option.id}
            variant={activeFilter === option.id ? "default" : "secondary"}
            className={`
              cursor-pointer transition-all duration-300 whitespace-nowrap flex items-center gap-1
              ${activeFilter === option.id 
                ? 'gradient-primary text-primary-foreground shadow-floating' 
                : 'hover:bg-secondary/80 border-primary/20'
              }
            `}
            onClick={() => setActiveFilter(option.id)}
          >
            {getFilterIcon(option.id)}
            {option.label} ({option.count})
          </Badge>
        ))}
      </div>

      {/* Topics List */}
      <div className="space-y-4">
        {filteredTopics.length > 0 ? (
          <TopicList
            topics={filteredTopics}
            onComplete={handleCompleteReview}
            onDelete={deleteTopic}
            variant={activeFilter === 'upcoming' ? 'upcoming' : activeFilter === 'due' ? 'today' : 'all'}
          />
        ) : (
          <Card className="gradient-card border-primary/20 shadow-floating">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <BookOpen className="h-12 w-12 text-primary/50 mb-3" />
              <h3 className="font-medium text-lg mb-2 text-primary">No topics found</h3>
              <p className="text-sm text-muted-foreground text-center mb-4">
                {searchQuery 
                  ? "Try adjusting your search or filters" 
                  : "Get started by adding your first topic above"
                }
              </p>
              {!searchQuery && topics.length === 0 && (
                <div className="text-center text-xs text-muted-foreground">
                  <p>💡 Add topics you want to remember forever</p>
                  <p>🧠 Our AI will schedule optimal review times</p>
                  <p>🔔 Get notified before each review session</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Quick Stats */}
      {topics.length > 0 && (
        <Card className="gradient-card border-primary/20 shadow-floating">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2 text-primary">
              <TrendingUp className="h-4 w-4" />
              Your Learning Stats
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-accent">
                  {topics.filter(t => t.difficulty === 'easy').length}
                </p>
                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                  {getDifficultyIcon('easy')}
                  <span>Easy</span>
                </div>
              </div>
              <div>
                <p className="text-2xl font-bold text-primary">
                  {topics.filter(t => t.difficulty === 'medium').length}
                </p>
                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                  {getDifficultyIcon('medium')}
                  <span>Medium</span>
                </div>
              </div>
              <div>
                <p className="text-2xl font-bold text-due">
                  {topics.filter(t => t.difficulty === 'hard').length}
                </p>
                <div className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                  {getDifficultyIcon('hard')}
                  <span>Hard</span>
                </div>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-border/50 grid grid-cols-2 gap-4 text-center">
              <div>
                <p className="text-lg font-bold text-primary">{Math.round(stats.averageStreak)}</p>
                <p className="text-xs text-muted-foreground">Avg Streak</p>
              </div>
              <div>
                <p className="text-lg font-bold text-accent">{stats.totalTopics}</p>
                <p className="text-xs text-muted-foreground">Total Topics</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};