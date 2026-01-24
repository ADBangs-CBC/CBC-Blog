import Image from 'next/image';
import Link from 'next/link';
import { MessageSquare, Heart, Bookmark, Share2, TrendingUp, Clock, Eye } from 'lucide-react';
import type { Post } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { ReactionBar } from './reaction-bar';
import { ShareButton } from './share-button';
import { useState } from 'react';

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const imageUrl = post.imageUrl || 'https://placehold.co/600x400';
  
  // Calculate reading time (rough estimate: 200 words per minute)
  const readingTime = Math.max(1, Math.ceil(post.content.length / 200));
  
  // Check if post is trending (high engagement)
  const isTrending = post.reactions ? Object.values(post.reactions).reduce((a, b) => a + b, 0) > 10 : false;
  
  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsBookmarked(!isBookmarked);
  };
  
  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    setShowShareMenu(!showShareMenu);
  };
  
  return (
    <Card className="group flex flex-col h-full overflow-hidden transition-all duration-500 ease-in-out hover:shadow-2xl hover:-translate-y-3 border-0 shadow-lg bg-card/50 backdrop-blur-sm animate-scale-in">
      {/* Trending Badge */}
      {isTrending && (
        <div className="absolute top-4 right-4 z-10">
          <div className="trending-badge animate-pulse-slow">
            <TrendingUp className="w-3 h-3" />
            Trending
          </div>
        </div>
      )}
      
      <Link href={`/posts/${post.id}`} className="block relative overflow-hidden">
        <CardHeader className="p-0">
          <div className="relative h-64 w-full">
            <Image
              src={imageUrl}
              alt={post.title}
              fill
              className="object-cover transition-transform duration-700 ease-in-out group-hover:scale-110"
              data-ai-hint="blog post"
            />
            {/* Overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
        </CardHeader>
      </Link>
      
      <CardContent className="p-6 flex-grow">
        <div className="flex items-center justify-between mb-3">
          <Badge variant="secondary" className="text-xs font-semibold px-3 py-1 rounded-full">
            {post.category}
          </Badge>
          <div className="reading-time">
            <Clock className="w-3 h-3" />
            {readingTime} min read
          </div>
        </div>
        
        <Link href={`/posts/${post.id}`} className="block">
          <CardTitle className="font-headline text-2xl leading-tight mb-4 hover:text-primary transition-colors duration-300 min-h-[56px] text-balance group-hover:gradient-text">
            {post.title}
          </CardTitle>
        </Link>
        
        <p className="text-muted-foreground text-sm leading-relaxed mb-4 line-clamp-3">
          {post.content.substring(0, 150)}...
        </p>
        
        <div className="flex flex-wrap gap-2 mb-4">
          {post.tags.slice(0, 3).map(tag => (
            <Badge key={tag} variant="outline" className="text-xs hover:bg-primary/10 hover:text-primary transition-colors cursor-pointer">
              #{tag}
            </Badge>
          ))}
        </div>
      </CardContent>
      
      <CardFooter className="p-6 pt-0 flex flex-col gap-4">
        {/* Engagement Stats */}
        <div className="flex items-center justify-between w-full text-sm text-muted-foreground">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              <span>{Math.floor(Math.random() * 1000) + 100}</span>
            </div>
            <div className="flex items-center gap-1">
              <MessageSquare className="w-4 h-4" />
              <span>{post.commentsCount}</span>
            </div>
            <div className="flex items-center gap-1">
              <Heart className="w-4 h-4" />
              <span>{post.reactions ? Object.values(post.reactions).reduce((a, b) => a + b, 0) : 0}</span>
            </div>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2">
            <ReactionBar reactions={post.reactions} docPath={`posts/${post.id}`} />
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleBookmark}
              className={`transition-all duration-200 ${isBookmarked ? 'text-primary bg-primary/10' : 'hover:bg-primary/10'}`}
            >
              <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </Button>
            <ShareButton 
              url={typeof window !== 'undefined' ? window.location.origin + `/posts/${post.id}` : `/posts/${post.id}`}
              title={post.title}
              description={post.content.substring(0, 150)}
            />
          </div>
        </div>
        
        {/* Author Info */}
        <div className="flex items-center justify-between w-full pt-4 border-t border-border/50">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 ring-2 ring-primary/20">
              <AvatarImage src={post.author.avatarUrl} alt={post.author.name} />
              <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                {post.author.name.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="font-semibold text-sm">{post.author.name}</span>
              <time dateTime={post.createdAt} className="text-xs text-muted-foreground">
                {format(new Date(post.createdAt), 'MMM d, yyyy')}
              </time>
            </div>
          </div>
          <div className="author-badge">
            Author
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
