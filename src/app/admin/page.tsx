import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Newspaper, ThumbsUp, Users } from 'lucide-react';

export default function AdminDashboardPage() {
    const stats = [
        { title: 'Total Posts', value: '125', icon: Newspaper },
        { title: 'Total Comments', value: '842', icon: Users },
        { title: 'Total Reactions', value: '4.2k', icon: ThumbsUp },
    ];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-headline font-bold">Welcome, Admin!</h2>
        <p className="text-muted-foreground">Here's a snapshot of your blog's performance.</p>
      </div>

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
