// Mock data for development - will be replaced with Supabase data

export interface Topic {
  id: string;
  title: string;
  description?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  nextReview: Date;
  streak: number;
  completed: boolean;
  dueToday: boolean;
  overdue: boolean;
  lastReviewed?: Date;
  reviewCount: number;
}

export interface UserStats {
  totalTopics: number;
  completedToday: number;
  currentStreak: number;
  totalReviews: number;
  weeklyProgress: number[];
}

// Helper function to calculate next review date based on spaced repetition
const calculateNextReview = (reviewCount: number, lastReviewed: Date = new Date()): Date => {
  const intervals = [0, 2, 2, 7, 30]; // Days between reviews: immediate, 2, 2, 7, 30
  const intervalIndex = Math.min(reviewCount, intervals.length - 1);
  const daysToAdd = intervals[intervalIndex];
  
  const nextReview = new Date(lastReviewed);
  nextReview.setDate(nextReview.getDate() + daysToAdd);
  return nextReview;
};

const today = new Date();
const yesterday = new Date(today);
yesterday.setDate(yesterday.getDate() - 1);

export const mockTopics: Topic[] = [
  {
    id: '1',
    title: 'React Hooks Fundamentals',
    description: 'useState, useEffect, and custom hooks',
    difficulty: 'medium',
    nextReview: today,
    streak: 5,
    completed: false,
    dueToday: true,
    overdue: false,
    lastReviewed: yesterday,
    reviewCount: 2
  },
  {
    id: '2',
    title: 'JavaScript Closures',
    description: 'Understanding scope and closure patterns',
    difficulty: 'hard',
    nextReview: today,
    streak: 3,
    completed: true,
    dueToday: true,
    overdue: false,
    lastReviewed: today,
    reviewCount: 1
  },
  {
    id: '3',
    title: 'CSS Grid Layout',
    description: 'Modern CSS grid techniques',
    difficulty: 'easy',
    nextReview: new Date(today.getTime() - 24 * 60 * 60 * 1000), // Yesterday
    streak: 0,
    completed: false,
    dueToday: false,
    overdue: true,
    lastReviewed: new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000),
    reviewCount: 0
  },
  {
    id: '4',
    title: 'TypeScript Generics',
    description: 'Advanced type system features',
    difficulty: 'hard',
    nextReview: new Date(today.getTime() + 24 * 60 * 60 * 1000), // Tomorrow
    streak: 8,
    completed: false,
    dueToday: false,
    overdue: false,
    lastReviewed: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
    reviewCount: 3
  },
  {
    id: '5',
    title: 'Node.js Streams',
    description: 'Working with readable and writable streams',
    difficulty: 'medium',
    nextReview: today,
    streak: 2,
    completed: false,
    dueToday: true,
    overdue: false,
    lastReviewed: new Date(today.getTime() - 2 * 24 * 60 * 60 * 1000),
    reviewCount: 1
  },
  {
    id: '6',
    title: 'Database Indexing',
    description: 'Optimizing database queries with indexes',
    difficulty: 'medium',
    nextReview: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000),
    streak: 12,
    completed: false,
    dueToday: false,
    overdue: false,
    lastReviewed: new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000),
    reviewCount: 4
  }
];

export const mockUserStats: UserStats = {
  totalTopics: mockTopics.length,
  completedToday: mockTopics.filter(t => t.completed && t.dueToday).length,
  currentStreak: 7,
  totalReviews: 45,
  weeklyProgress: [3, 5, 2, 4, 6, 3, 2] // Reviews per day for the last 7 days
};

// Helper functions
export const getTodaysTopics = () => mockTopics.filter(topic => topic.dueToday);
export const getOverdueTopics = () => mockTopics.filter(topic => topic.overdue);
export const getCompletedTodayTopics = () => mockTopics.filter(topic => topic.completed && topic.dueToday);

export const completeTopicReview = (topicId: string, scheduleNotification?: (topicId: string, title: string, reviewCount: number) => void): Topic[] => {
  return mockTopics.map(topic => {
    if (topic.id === topicId) {
      const newReviewCount = topic.reviewCount + 1;
      const nextReview = calculateNextReview(newReviewCount, new Date());
      
      // Schedule notification for next review if callback provided
      if (scheduleNotification && newReviewCount <= 4) { // Only schedule for first 4 reviews
        scheduleNotification(topicId, topic.title, newReviewCount);
      }
      
      return {
        ...topic,
        completed: true,
        lastReviewed: new Date(),
        reviewCount: newReviewCount,
        nextReview,
        streak: topic.streak + 1,
        dueToday: false,
        overdue: false
      };
    }
    return topic;
  });
};