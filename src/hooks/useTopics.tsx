import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';
import { useNotifications } from './useNotifications';

export interface Topic {
  id: string;
  title: string;
  description?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  review_count: number;
  current_interval_index: number;
  next_review_date: string;
  last_reviewed_at?: string;
  created_at: string;
  updated_at: string;
  completed: boolean;
  streak: number;
  user_id: string;
  days_until_review?: number;
}

const SPACED_REPETITION_INTERVALS = [2, 2, 7, 30];

export const useTopics = () => {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();
  const { scheduleTopicReminder } = useNotifications();

  const fetchTopics = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('topics')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Calculate days until review for each topic
      const topicsWithDays = data.map(topic => ({
        ...topic,
        difficulty: (topic.difficulty || 'medium') as 'easy' | 'medium' | 'hard',
        description: topic.description || undefined,
        last_reviewed_at: topic.last_reviewed_at || undefined,
        current_interval_index: topic.current_interval_index || 0,
        review_count: topic.review_count || 0,
        streak: topic.streak || 0,
        completed: topic.completed || false,
        days_until_review: Math.max(0, 
          Math.ceil((new Date(topic.next_review_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
        )
      })) as Topic[];

      setTopics(topicsWithDays);
    } catch (error) {
      console.error('Error fetching topics:', error);
      toast({
        title: "Error",
        description: "Failed to load topics",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const addTopic = async (topicData: {
    title: string;
    description?: string;
    difficulty: 'easy' | 'medium' | 'hard';
  }) => {
    if (!user) return false;

    try {
      const { data, error } = await supabase
        .from('topics')
        .insert([{
          ...topicData,
          user_id: user.id,
          next_review_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // 2 days from now
        }])
        .select()
        .single();

      if (error) throw error;

      const newTopic: Topic = {
        ...data,
        difficulty: (data.difficulty || 'medium') as 'easy' | 'medium' | 'hard',
        description: data.description || undefined,
        last_reviewed_at: data.last_reviewed_at || undefined,
        current_interval_index: data.current_interval_index || 0,
        review_count: data.review_count || 0,
        streak: data.streak || 0,
        completed: data.completed || false,
        days_until_review: 2
      };

      setTopics(prev => [newTopic, ...prev]);

      // Schedule first notification
      await scheduleTopicReminder(data.id, data.title, 0);

      toast({
        title: "Topic Added! 🎯",
        description: `"${topicData.title}" will be reviewed in 2 days`,
      });

      return true;
    } catch (error) {
      console.error('Error adding topic:', error);
      toast({
        title: "Error",
        description: "Failed to add topic",
        variant: "destructive",
      });
      return false;
    }
  };

  const completeTopicReview = async (topicId: string) => {
    try {
      const { data, error } = await supabase
        .rpc('complete_topic_review', { topic_id: topicId });

      if (error) throw error;

      if (data && data.length > 0 && data[0].success) {
        const topic = topics.find(t => t.id === topicId);
        if (topic) {
          // Schedule next notification
          await scheduleTopicReminder(topicId, topic.title, data[0].review_count);

          toast({
            title: "Great job! 🎉",
            description: `Next review in ${getNextInterval(data[0].review_count)} days`,
          });
        }

        // Refresh topics
        await fetchTopics();
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Error completing review:', error);
      toast({
        title: "Error",
        description: "Failed to complete review",
        variant: "destructive",
      });
      return false;
    }
  };

  const deleteTopic = async (topicId: string) => {
    try {
      const { error } = await supabase
        .from('topics')
        .delete()
        .eq('id', topicId)
        .eq('user_id', user?.id);

      if (error) throw error;

      setTopics(prev => prev.filter(t => t.id !== topicId));
      
      toast({
        title: "Topic Deleted",
        description: "Topic removed successfully",
      });

      return true;
    } catch (error) {
      console.error('Error deleting topic:', error);
      toast({
        title: "Error",
        description: "Failed to delete topic",
        variant: "destructive",
      });
      return false;
    }
  };

  const getNextInterval = (reviewCount: number) => {
    const index = Math.min(reviewCount, SPACED_REPETITION_INTERVALS.length - 1);
    return SPACED_REPETITION_INTERVALS[index];
  };

  const getTodaysTopics = () => {
    const today = new Date().toISOString().split('T')[0];
    return topics.filter(topic => 
      topic.next_review_date <= today && !topic.completed
    );
  };

  const getOverdueTopics = () => {
    const today = new Date().toISOString().split('T')[0];
    return topics.filter(topic => 
      topic.next_review_date < today && !topic.completed
    );
  };

  const getUpcomingTopics = () => {
    const today = new Date().toISOString().split('T')[0];
    return topics.filter(topic => 
      topic.next_review_date > today
    );
  };

  const getStats = () => {
    const todaysTopics = getTodaysTopics();
    const overdueTopics = getOverdueTopics();
    const completedToday = topics.filter(topic => {
      const today = new Date().toISOString().split('T')[0];
      return topic.last_reviewed_at && 
             topic.last_reviewed_at.split('T')[0] === today;
    });

    const totalDue = todaysTopics.length + overdueTopics.length;
    const completionRate = totalDue > 0 ? (completedToday.length / totalDue) * 100 : 0;

    return {
      totalTopics: topics.length,
      todaysTopics: todaysTopics.length,
      overdueTopics: overdueTopics.length,
      completedToday: completedToday.length,
      totalDue,
      completionRate,
      averageStreak: topics.length > 0 ? topics.reduce((sum, t) => sum + t.streak, 0) / topics.length : 0
    };
  };

  useEffect(() => {
    fetchTopics();
  }, [user]);

  return {
    topics,
    loading,
    addTopic,
    completeTopicReview,
    deleteTopic,
    getTodaysTopics,
    getOverdueTopics,
    getUpcomingTopics,
    getStats,
    getNextInterval,
    refreshTopics: fetchTopics,
    SPACED_REPETITION_INTERVALS
  };
};