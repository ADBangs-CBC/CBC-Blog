'use client';

import { useState, useEffect } from 'react';
import { TrendingTopics } from './trending-topics';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, Calendar, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { getTopAuthors, getPopularCategories, type TopAuthor, type PopularCategory } from '@/lib/sidebar-data';

interface Author {
  id: string;
  name: string;
  avatarUrl?: string;
  role: string;
  postCount: number;
}

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const [topAuthors, setTopAuthors] = useState<TopAuthor[]>([]);
  const [popularCategories, setPopularCategories] = useState<PopularCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [authorsData, categoriesData] = await Promise.all([
          getTopAuthors(),
          getPopularCategories()
        ]);
        setTopAuthors(authorsData);
        setPopularCategories(categoriesData);
      } catch (error) {
        console.error('Failed to fetch sidebar data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Trending Topics */}
      <TrendingTopics />
      
      {/* Top Authors */}
      <Card className="bg-gradient-to-br from-primary/5 to-purple-500/5 border-primary/20">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Users className="w-5 h-5 text-primary" />
            Top Authors
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-background/50">
                <div className="flex items-center gap-3">
                  <div className="skeleton-shimmer h-10 w-10 rounded-full" />
                  <div className="space-y-2">
                    <div className="skeleton-shimmer h-4 w-24 rounded" />
                    <div className="skeleton-shimmer h-3 w-16 rounded" />
                  </div>
                </div>
                <div className="skeleton-shimmer h-6 w-16 rounded" />
              </div>
            ))
          ) : topAuthors.length === 0 ? (
            <div className="text-center py-4 text-muted-foreground">
              No authors available
            </div>
          ) : (
            topAuthors.map((author, index) => (
              <div
                key={author.id}
                className="flex items-center justify-between p-3 rounded-lg bg-background/50 hover:bg-background/80 transition-colors cursor-pointer group"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Avatar className="h-10 w-10 ring-2 ring-primary/20">
                      <AvatarImage src={author.avatarUrl} alt={author.name} />
                      <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                        {author.name.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                      <span className="text-xs text-white font-bold">{index + 1}</span>
                    </div>
                  </div>
                  <div>
                    <div className="font-medium group-hover:text-primary transition-colors">
                      {author.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {author.postCount} articles
                      {author.totalViews && ` • ${author.totalViews.toLocaleString()} views`}
                    </div>
                  </div>
                </div>
                
                <Badge variant="secondary" className="text-xs capitalize">
                  {author.role}
                </Badge>
              </div>
            ))
          )}}
          
          <Button variant="outline" size="sm" className="w-full mt-4" asChild>
            <Link href="/authors" className="flex items-center gap-2">
              View All Authors
              <ArrowRight className="w-3 h-3" />
            </Link>
          </Button>
        </CardContent>
      </Card>

      {/* Popular Categories */}
      <Card className="bg-gradient-to-br from-primary/5 to-purple-500/5 border-primary/20">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Calendar className="w-5 h-5 text-primary" />
            Popular Categories
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {recentCategories.map((category, index) => (
            <div
              key={category.name}
              className="flex items-center justify-between p-3 rounded-lg bg-background/50 hover:bg-background/80 transition-colors cursor-pointer group"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center gap-3">
                <Badge className={category.color}>
                  {category.name}
                </Badge>
              </div>
              <div className="text-sm font-medium text-muted-foreground">
                {category.count}
              </div>
            </div>
          ))}
          
          <Button variant="outline" size="sm" className="w-full mt-4" asChild>
            <Link href="/categories" className="flex items-center gap-2">
              Browse All Categories
              <ArrowRight className="w-3 h-3" />
            </Link>
          </Button>
        </CardContent>
      </Card>

      {/* Newsletter Signup */}
      <Card className="bg-gradient-to-br from-primary to-purple-600 text-white border-0">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">Stay Updated</CardTitle>
          <p className="text-sm text-white/90">
            Get the latest articles delivered straight to your inbox.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full px-3 py-2 bg-white/20 border border-white/30 rounded-lg text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50"
            />
            <Button className="w-full bg-white text-primary hover:bg-white/90 font-medium">
              Subscribe Now
            </Button>
          </div>
          <p className="text-xs text-white/70">
            Join 10,000+ subscribers. No spam, unsubscribe anytime.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
