import Image from 'next/image';
import Link from 'next/link';
import { MessageSquare } from 'lucide-react';
import type { Post } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { format } from 'date-fns';
import { ReactionBar } from './reaction-bar';
import { Button } from './ui/button';

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  const imageUrl = post.imageUrl || 'https://placehold.co/600x400';

  return (
    <Card className="flex flex-col h-full overflow-hidden transition-transform duration-300 ease-in-out hover:-translate-y-1 hover:shadow-xl">
      <Link href={`/posts/${post.id}`} className="block">
        <CardHeader className="p-0">
          <div className="relative h-56 w-full">
            <Image
              src={imageUrl}
              alt={post.title}
              fill
              className="object-cover"
              data-ai-hint="blog post"
            />
          </div>
        </CardHeader>
      </Link>
      <CardContent className="p-6 flex-grow">
        <Badge variant="secondary" className="mb-2">{post.category}</Badge>
        <Link href={`/posts/${post.id}`} className="block">
          <CardTitle className="font-headline text-2xl leading-tight mb-4 hover:text-primary transition-colors duration-200 min-h-[56px]">
            {post.title}
          </CardTitle>
        </Link>
         <div className="flex flex-wrap gap-2 mb-4">
            {post.tags.slice(0, 3).map(tag => (
                <Badge key={tag} variant="outline">{tag}</Badge>
            ))}
        </div>
      </CardContent>
      <CardFooter className="p-6 pt-0 flex flex-col items-start gap-4">
        <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
                <ReactionBar reactions={post.reactions} docPath={`posts/${post.id}`} />
            </div>
            <Button variant="ghost" size="sm" asChild>
                <Link href={`/posts/${post.id}#comments`}>
                    <MessageSquare className="mr-2 h-4 w-4" />
                    <span>{post.commentsCount}</span>
                </Link>
            </Button>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground w-full pt-4 border-t">
          <Avatar className="h-8 w-8">
            <AvatarImage src={post.author.avatarUrl} alt={post.author.name} />
            <AvatarFallback>{post.author.name.substring(0, 2)}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="font-semibold">{post.author.name}</span>
            <time dateTime={post.createdAt}>{format(new Date(post.createdAt), 'MMMM d, yyyy')}</time>
          </div>
        </div>
      </CardFooter>
    </Card>
  );
}
