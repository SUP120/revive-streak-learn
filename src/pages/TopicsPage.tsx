import { useState } from 'react';
import { TopicCard } from '@/components/TopicCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Search, 
  Filter,
  BookOpen,
  Clock,
  CheckCircle
} from 'lucide-react';
import { 
  mockTopics, 
  completeTopicReview,
  type Topic 
} from '@/data/mockData';
import { useToast } from '@/hooks/use-toast';

type FilterType = 'all' | 'due' | 'completed' | 'upcoming';
type SortType = 'nextReview' | 'difficulty' | 'streak';

export const TopicsPage = () => {
  const [topics, setTopics] = useState<Topic[]>(mockTopics);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const { toast } = useToast();

  const handleCompleteReview = (topicId: string) => {
    const topic = topics.find(t => t.id === topicId);
    if (!topic) return;

    setTopics(completeTopicReview(topicId));
    
    toast({
      title: "Topic completed! 🎉",
      description: `${topic.title} - Streak: ${topic.streak + 1} days`,
    });
  };

  const filteredTopics = topics.filter(topic => {
    // Search filter
    if (searchQuery && !topic.title.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }

    // Status filter
    switch (activeFilter) {
      case 'due':
        return topic.dueToday || topic.overdue;
      case 'completed':
        return topic.completed;
      case 'upcoming':
        return !topic.dueToday && !topic.overdue && !topic.completed;
      default:
        return true;
    }
  });

  const filterOptions = [
    { id: 'all' as FilterType, label: 'All', count: topics.length },
    { id: 'due' as FilterType, label: 'Due', count: topics.filter(t => t.dueToday || t.overdue).length },
    { id: 'completed' as FilterType, label: 'Done', count: topics.filter(t => t.completed).length },
    { id: 'upcoming' as FilterType, label: 'Future', count: topics.filter(t => !t.dueToday && !t.overdue && !t.completed).length },
  ];

  const getFilterIcon = (filterId: FilterType) => {
    switch (filterId) {
      case 'due': return <Clock className="h-3 w-3" />;
      case 'completed': return <CheckCircle className="h-3 w-3" />;
      case 'upcoming': return <BookOpen className="h-3 w-3" />;
      default: return null;
    }
  };

  return (
    <div className="max-w-md mx-auto p-4 pb-20 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Topics</h1>
          <p className="text-sm text-muted-foreground">
            {filteredTopics.length} of {topics.length} topics
          </p>
        </div>
        <Button variant="gradient" size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Add Topic
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search topics..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {filterOptions.map((option) => (
          <Badge
            key={option.id}
            variant={activeFilter === option.id ? "default" : "secondary"}
            className={`
              cursor-pointer transition-smooth whitespace-nowrap flex items-center gap-1
              ${activeFilter === option.id 
                ? 'bg-primary text-primary-foreground' 
                : 'hover:bg-secondary/80'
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
      <div className="space-y-3">
        {filteredTopics.length > 0 ? (
          filteredTopics.map((topic) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              onComplete={handleCompleteReview}
            />
          ))
        ) : (
          <Card className="gradient-card border-border/50">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <BookOpen className="h-12 w-12 text-muted-foreground mb-3" />
              <h3 className="font-medium text-lg mb-2">No topics found</h3>
              <p className="text-sm text-muted-foreground text-center mb-4">
                {searchQuery 
                  ? "Try adjusting your search or filters" 
                  : "Get started by adding your first topic"
                }
              </p>
              {!searchQuery && (
                <Button variant="gradient">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Topic
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Quick Stats */}
      {filteredTopics.length > 0 && (
        <Card className="gradient-card border-border/50">
          <CardHeader>
            <CardTitle className="text-base">Quick Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-primary">
                  {topics.filter(t => t.difficulty === 'easy').length}
                </p>
                <p className="text-xs text-muted-foreground">Easy</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-primary">
                  {topics.filter(t => t.difficulty === 'medium').length}
                </p>
                <p className="text-xs text-muted-foreground">Medium</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-primary">
                  {topics.filter(t => t.difficulty === 'hard').length}
                </p>
                <p className="text-xs text-muted-foreground">Hard</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};