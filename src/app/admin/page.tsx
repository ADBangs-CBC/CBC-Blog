
import { collection, getDocs, getCountFromServer, sum } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Newspaper, MessageSquare, ThumbsUp } from 'lucide-react';
import { db } from '@/lib/firebase';
import type { Post } from '@/lib/types';

async function getDashboardStats() {
    try {
        const postsCollection = collection(db, 'posts');

        // Get total posts count
        const postsSnapshot = await getCountFromServer(postsCollection);
        const totalPosts = postsSnapshot.data().count;

        // Get total comments and reactions
        const allPostsSnapshot = await getDocs(postsCollection);
        let totalComments = 0;
        let totalReactions = 0;

        allPostsSnapshot.forEach(doc => {
            const post = doc.data() as Post;
            totalComments += post.commentsCount || 0;
            if (post.reactions) {
                totalReactions += Object.values(post.reactions).reduce((acc, count) => acc + count, 0);
            }
        });

        // Format total reactions for display
        const formattedReactions = totalReactions > 1000 
            ? `${(totalReactions / 1000).toFixed(1)}k` 
            : totalReactions.toString();
        
        return {
            totalPosts,
            totalComments,
            totalReactions: formattedReactions,
        };
    } catch (error) {
        console.error("Error fetching dashboard stats: ", error);
        return {
            totalPosts: 0,
            totalComments: 0,
            totalReactions: '0',
            error: "Could not fetch stats."
        };
    }
}


export default async function AdminDashboardPage() {
    const { totalPosts, totalComments, totalReactions, error } = await getDashboardStats();
    
    const stats = [
        { title: 'Total Posts', value: totalPosts, icon: Newspaper },
        { title: 'Total Comments', value: totalComments, icon: MessageSquare },
        { title: 'Total Reactions', value: totalReactions, icon: ThumbsUp },
    ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-headline font-bold">Welcome, Admin!</h2>
        <p className="text-muted-foreground">Here's a snapshot of your blog's performance.</p>
      </div>

       {error && <p className="text-destructive">{error}</p>}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => (
            <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                    <stat.icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                </CardContent>
            </Card>
        ))}
      </div>
    </div>
  );
}
