'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Minus, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getTrendingTopics, type TrendingTopic } from '@/lib/sidebar-data';

interface TrendingTopicsProps {
  className?: string;
}

export function TrendingTopics({ className }: TrendingTopicsProps) {
  const [topics, setTopics] = useState<TrendingTopic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const data = await getTrendingTopics();
        setTopics(data);
      } catch (error) {
        console.error('Failed to fetch trending topics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTopics();
  }, []);

  const getGrowthIcon = (growth: number) => {
    if (growth > 15) return <TrendingUp className="w-3 h-3 text-green-500" />;
    if (growth < 5) return <TrendingDown className="w-3 h-3 text-red-500" />;
    return <Minus className="w-3 h-3 text-yellow-500" />;
  };

  const getGrowthColor = (growth: number) => {
    if (growth > 15) return 'text-green-600 dark:text-green-400';
    if (growth < 5) return 'text-red-600 dark:text-red-400';
    return 'text-yellow-600 dark:text-yellow-400';
  };

  if (loading) {
    return (
      <Card className={`bg-gradient-to-br from-primary/5 to-purple-500/5 border-primary/20 ${className}`}>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <TrendingUp className="w-5 h-5 text-primary" />
            Trending Topics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-background/50">
              <div className="skeleton-shimmer h-4 w-20 rounded" />
              <div className="skeleton-shimmer h-4 w-12 rounded" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`bg-gradient-to-br from-primary/5 to-purple-500/5 border-primary/20 ${className}`}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <TrendingUp className="w-5 h-5 text-primary" />
          Trending Topics
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {topics.length === 0 ? (
          <div className="text-center py-4 text-muted-foreground">
            No trending topics available
          </div>
        ) : (
          topics.map((topic, index) => (
            <div
              key={topic.tag}
              className="flex items-center justify-between p-3 rounded-lg bg-background/50 hover:bg-background/80 transition-all duration-200 cursor-pointer group"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <span className="text-sm font-medium group-hover:text-primary transition-colors">
                    #{topic.tag}
                  </span>
                  {getGrowthIcon(topic.growth)}
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{topic.count}</span>
                <span className={`text-xs ${getGrowthColor(topic.growth)}`}>
                  +{topic.growth}%
                </span>
              </div>
            </div>
          ))
        )}
        
        <div className="pt-3 border-t border-border/50">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Clock className="w-3 h-3" />
            Updated hourly
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
