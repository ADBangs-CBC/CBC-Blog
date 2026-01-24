import { fetchApi } from '@/lib/api';
import type { Post } from '@/lib/types';
import { format } from 'date-fns';
import { AnalyticsCharts } from '@/components/admin/analytics-charts';

async function getAnalyticsData() {
  try {
    const posts = await fetchApi('/posts') as Post[];

    // 1. Posts over time (monthly)
    const postsByMonth = posts.reduce((acc, post) => {
      const month = format(new Date(post.createdAt), 'yyyy-MM');
      if (!acc[month]) {
        acc[month] = { month: format(new Date(post.createdAt), 'MMM yyyy'), posts: 0 };
      }
      acc[month].posts++;
      return acc;
    }, {} as Record<string, { month: string; posts: number }>);

    const monthlyData = Object.values(postsByMonth).sort((a,b) => new Date(a.month).getTime() - new Date(b.month).getTime());

    // 2. Category distribution
    const postsByCategory = posts.reduce((acc, post) => {
      const category = post.category || 'Uncategorized';
      if (!acc[category]) {
        acc[category] = { name: category, value: 0 };
      }
      acc[category].value++;
      return acc;
    }, {} as Record<string, { name: string; value: number }>);

    const categoryData = Object.values(postsByCategory);
    
    const getTotalReactions = (post: Post) => Object.values(post.reactions || {}).reduce((sum, count) => sum + count, 0);

    // 3. Top 5 posts by comments
    const topCommentedPosts = [...posts]
      .sort((a, b) => (b.commentsCount || 0) - (a.commentsCount || 0))
      .slice(0, 5);

    // 4. Top 5 posts by reactions
    const topReactedPosts = [...posts]
      .sort((a, b) => getTotalReactions(b) - getTotalReactions(a))
      .slice(0, 5);

    return { monthlyData, categoryData, topCommentedPosts, topReactedPosts };
  } catch (error) {
    console.error("Error fetching analytics data: ", error);
    return { 
      monthlyData: [], 
      categoryData: [], 
      topCommentedPosts: [], 
      topReactedPosts: [] 
    };
  }
}

export default async function AnalyticsPage() {
  const { monthlyData, categoryData, topCommentedPosts, topReactedPosts } = await getAnalyticsData();

  return <AnalyticsCharts 
            monthlyData={monthlyData} 
            categoryData={categoryData} 
            topCommentedPosts={topCommentedPosts} 
            topReactedPosts={topReactedPosts} 
        />;
}
