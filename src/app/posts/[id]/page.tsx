'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { notFound, useParams } from 'next/navigation';
import { format } from 'date-fns';
import { Calendar, Loader2 } from 'lucide-react';

import { getPost, getComments } from '@/lib/mock-data';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { ReactionBar } from '@/components/reaction-bar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CommentSection } from '@/components/comment-section';
import { Post, Comment } from '@/lib/types';

export default function PostPage() {
  const params = useParams();
  const id = params.id as string;
  
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [postData, commentData] = await Promise.all([
          getPost(id),
          getComments(id)
        ]);
        
        if (!postData) {
          setError(true);
        } else {
          setPost(postData);
          setComments(commentData);
        }
      } catch (err) {
        console.error("Error loading post:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !post) {
    notFound();
  }
  
  const imageUrl = post.imageUrl || 'https://placehold.co/1200x600';

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 py-12">
        <article>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
            <header className="mb-8 mt-16">
              <div className="mb-4">
                <Badge variant="secondary" className="px-3 py-1">{post.category}</Badge>
              </div>
              <h1 className="font-headline text-4xl md:text-5xl font-bold tracking-tighter leading-tight mb-4">
                {post.title}
              </h1>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-muted-foreground bg-muted/30 p-4 rounded-xl">
                <div className="flex items-center gap-2">
                  <Avatar className="h-10 w-10 ring-2 ring-primary/20">
                    <AvatarImage src={post.author.avatarUrl} alt={post.author.name} />
                    <AvatarFallback className="bg-primary/10 text-primary">
                        {post.author.name.substring(0,2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{post.author.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <time dateTime={post.createdAt}>{format(new Date(post.createdAt), 'MMMM d, yyyy')}</time>
                </div>
              </div>
            </header>

            <div className="relative h-96 w-full rounded-2xl overflow-hidden mb-8 shadow-2xl border-4 border-background">
              <Image
                src={imageUrl}
                alt={post.title}
                fill
                className="object-cover"
                priority
              />
            </div>

            <div 
              className="prose dark:prose-invert max-w-none prose-h2:font-headline prose-h2:text-3xl prose-p:font-body prose-p:text-lg prose-p:leading-relaxed prose-a:text-primary hover:prose-a:text-primary/80"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
            
            <div className="flex flex-wrap gap-2 my-8">
              {post.tags.map(tag => (
                <Badge key={tag} variant="outline" className="px-3 py-1 hover:bg-primary/10 transition-colors">#{tag}</Badge>
              ))}
            </div>

            <div className="mb-8 p-4 rounded-xl bg-muted/20 border border-border/50">
                <ReactionBar reactions={post.reactions} docPath={`posts/${post.id}`} />
            </div>

            <Separator className="my-8" />
            
            <div id="comments" className="bg-card/50 p-6 rounded-2xl border shadow-sm">
              <CommentSection comments={comments} postId={post.id} />
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}

