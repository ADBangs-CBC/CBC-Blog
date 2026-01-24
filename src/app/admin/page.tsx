'use client';

import { Newspaper, MessageSquare, ThumbsUp, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { fetchApi } from '@/lib/api';
import { useState, useEffect } from 'react';

export default function AdminDashboardPage() {
    const [stats, setStats] = useState({
        totalPosts: 0,
        totalComments: 0,
        totalReactions: '0'
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function getDashboardStats() {
            try {
                const data = await fetchApi('/posts/stats');
                setStats(data);
            } catch (err: any) {
                console.error("Error fetching dashboard stats: ", err);
                setError("Could not fetch dashboard statistics.");
            } finally {
                setLoading(false);
            }
        }
        getDashboardStats();
    }, []);
    
    const statsConfig = [
        { title: 'Total Posts', value: stats.totalPosts, icon: Newspaper },
        { title: 'Total Comments', value: stats.totalComments, icon: MessageSquare },
        { title: 'Total Reactions', value: stats.totalReactions, icon: ThumbsUp },
    ];

    if (loading) {
        return (
            <div className="flex h-[400px] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-headline font-bold">Welcome, Admin!</h2>
        <p className="text-muted-foreground">Here's a snapshot of your blog's performance.</p>
      </div>

       {error && <p className="text-destructive bg-destructive/10 p-3 rounded-lg border border-destructive/20">{error}</p>}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {statsConfig.map((stat) => (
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

