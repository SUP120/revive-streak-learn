import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, BookOpen, Zap, Target, Crown } from 'lucide-react';
import { useTopics } from '@/hooks/useTopics';
import { useSubscription } from '@/hooks/useSubscription';

interface AddTopicFormProps {
  onSuccess?: () => void;
}

export const AddTopicForm = ({ onSuccess }: AddTopicFormProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [loading, setLoading] = useState(false);
  
  const { addTopic } = useTopics();
  const { canAddTopic, initiateSubscription } = useSubscription();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (!canAddTopic()) {
      initiateSubscription();
      return;
    }

    setLoading(true);
    const success = await addTopic({
      title: title.trim(),
      description: description.trim() || undefined,
      difficulty
    });

    if (success) {
      setTitle('');
      setDescription('');
      setDifficulty('medium');
      setIsOpen(false);
      onSuccess?.();
    }
    setLoading(false);
  };

  const getDifficultyIcon = (diff: string) => {
    switch (diff) {
      case 'easy': return <BookOpen className="h-4 w-4" />;
      case 'medium': return <Target className="h-4 w-4" />;
      case 'hard': return <Zap className="h-4 w-4" />;
      default: return <Target className="h-4 w-4" />;
    }
  };

  if (!isOpen) {
    return (
      <Button 
        onClick={() => canAddTopic() ? setIsOpen(true) : initiateSubscription()}
        className="w-full gradient-genz text-glow shadow-neon hover:shadow-floating transition-all duration-300"
        size="lg"
        disabled={!canAddTopic()}
      >
        {canAddTopic() ? (
          <>
            <Plus className="h-5 w-5 mr-2" />
            Add New Topic
          </>
        ) : (
          <>
            <Crown className="h-5 w-5 mr-2" />
            Upgrade to Add More Topics
          </>
        )}
      </Button>
    );
  }

  return (
    <Card className="gradient-card border-primary/20 shadow-floating">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2 text-primary">
          <Plus className="h-5 w-5" />
          Add New Topic
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Input
              placeholder="Topic title (e.g., React Hooks, Python Functions)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-background/50 border-primary/20 focus:border-primary"
              required
            />
          </div>
          
          <div>
            <Textarea
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="bg-background/50 border-primary/20 focus:border-primary min-h-[80px]"
              rows={3}
            />
          </div>
          
          <div>
            <Select value={difficulty} onValueChange={(value: 'easy' | 'medium' | 'hard') => setDifficulty(value)}>
              <SelectTrigger className="bg-background/50 border-primary/20 focus:border-primary">
                <SelectValue placeholder="Select difficulty" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="easy">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-accent" />
                    Easy
                  </div>
                </SelectItem>
                <SelectItem value="medium">
                  <div className="flex items-center gap-2">
                    <Target className="h-4 w-4 text-primary" />
                    Medium
                  </div>
                </SelectItem>
                <SelectItem value="hard">
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4 text-due" />
                    Hard
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex gap-2">
            <Button 
              type="submit" 
              disabled={!title.trim() || loading}
              className="flex-1 gradient-primary hover:shadow-floating transition-all duration-300"
            >
              {loading ? 'Adding...' : 'Add Topic'}
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setIsOpen(false)}
              className="border-primary/20 hover:bg-primary/10"
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};