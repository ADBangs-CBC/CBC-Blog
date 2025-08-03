
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Post } from '@/lib/types';
import { format } from 'date-fns';
import { BarChart, PieChart, MessageSquare, ThumbsUp, Newspaper } from 'lucide-react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import {
  Bar,
  BarChart as RechartsBarChart,
  Pie,
  PieChart as RechartsPieChart,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  ResponsiveContainer,
} from 'recharts';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';

async function getAnalyticsData() {
  const postsCollection = collection(db, 'posts');
  const postSnapshot = await getDocs(query(postsCollection, orderBy('createdAt', 'desc')));
  const posts = postSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));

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
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#ff4d4d', '#4ddbff'];


export default async function AnalyticsPage() {
  const { monthlyData, categoryData, topCommentedPosts, topReactedPosts } = await getAnalyticsData();

  return (
    <div className="space-y-8">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BarChart className="h-5 w-5" /> Posts per Month</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="h-64">
                <RechartsBarChart data={monthlyData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip 
                        contentStyle={{
                            background: "hsl(var(--background))",
                            borderColor: "hsl(var(--border))"
                        }}
                    />
                    <Bar dataKey="posts" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </RechartsBarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><PieChart className="h-5 w-5"/> Category Distribution</CardTitle>
          </CardHeader>
          <CardContent>
             <ChartContainer config={{}} className="h-64">
                <RechartsPieChart>
                    <Tooltip 
                        contentStyle={{
                            background: "hsl(var(--background))",
                            borderColor: "hsl(var(--border))"
                        }}
                    />
                    <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                        fontSize={12}
                    >
                        {categoryData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                </RechartsPieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

       <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><MessageSquare className="h-5 w-5" /> Top Posts by Comments</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              {topCommentedPosts.map(post => (
                <li key={post.id} className="flex items-center justify-between">
                   <div className="flex items-center gap-3">
                        <Newspaper className="h-8 w-8 text-muted-foreground/50" />
                        <div>
                            <Link href={`/posts/${post.id}`} className="font-medium hover:underline" prefetch={false}>
                                {post.title}
                            </Link>
                            <p className="text-xs text-muted-foreground">{post.author.name}</p>
                        </div>
                   </div>
                  <span className="font-bold text-lg">{post.commentsCount}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ThumbsUp className="h-5 w-5" /> Top Posts by Reactions</CardTitle>
          </CardHeader>
          <CardContent>
             <ul className="space-y-4">
              {topReactedPosts.map(post => (
                <li key={post.id} className="flex items-center justify-between">
                   <div className="flex items-center gap-3">
                        <Newspaper className="h-8 w-8 text-muted-foreground/50" />
                        <div>
                            <Link href={`/posts/${post.id}`} className="font-medium hover:underline" prefetch={false}>
                                {post.title}
                            </Link>
                            <p className="text-xs text-muted-foreground">{post.author.name}</p>
                        </div>
                   </div>
                  <span className="font-bold text-lg">{Object.values(post.reactions || {}).reduce((sum, count) => sum + count, 0)}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

