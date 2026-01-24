import { fetchApi } from './api';

export interface TrendingTopic {
  tag: string;
  count: number;
  growth: number;
}

export interface TopAuthor {
  id: string;
  name: string;
  avatarUrl?: string;
  role: string;
  postCount: number;
  totalViews?: number;
  totalReactions?: number;
}

export interface PopularCategory {
  name: string;
  count: number;
  color: string;
}

export async function getTrendingTopics(): Promise<TrendingTopic[]> {
  try {
    const response = await fetchApi('/posts/trending-topics');
    return response.topics || [];
  } catch (error) {
    console.error('Error fetching trending topics:', error);
    // Fallback mock data
    return [
      { tag: 'AI', count: 156, growth: 25 },
      { tag: 'Cybersecurity', count: 89, growth: 18 },
      { tag: 'Cloud Computing', count: 67, growth: 12 },
      { tag: 'Machine Learning', count: 45, growth: 8 },
      { tag: 'Digital Transformation', count: 38, growth: 15 },
    ];
  }
}

export async function getTopAuthors(): Promise<TopAuthor[]> {
  try {
    const response = await fetchApi('/posts/top-authors');
    return response.authors || [];
  } catch (error) {
    console.error('Error fetching top authors:', error);
    // Fallback mock data
    return [
      { id: '1', name: 'Sarah Chen', avatarUrl: '', role: 'admin', postCount: 42, totalViews: 15420, totalReactions: 389 },
      { id: '2', name: 'Mike Johnson', avatarUrl: '', role: 'editor', postCount: 38, totalViews: 12350, totalReactions: 298 },
      { id: '3', name: 'Emily Davis', avatarUrl: '', role: 'editor', postCount: 31, totalViews: 9870, totalReactions: 245 },
      { id: '4', name: 'Alex Kumar', avatarUrl: '', role: 'moderator', postCount: 28, totalViews: 8650, totalReactions: 187 },
    ];
  }
}

export async function getPopularCategories(): Promise<PopularCategory[]> {
  try {
    const response = await fetchApi('/posts/popular-categories');
    return response.categories || [];
  } catch (error) {
    console.error('Error fetching popular categories:', error);
    // Fallback mock data
    return [
      { name: 'Technology', count: 156, color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' },
      { name: 'Cybersecurity', count: 89, color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' },
      { name: 'Cloud Computing', count: 67, color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' },
      { name: 'AI & ML', count: 45, color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300' },
      { name: 'Business Insights', count: 38, color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300' },
    ];
  }
}
