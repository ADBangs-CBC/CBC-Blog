import Image from 'next/image';
import { notFound } from 'next/navigation';
import { format } from 'date-fns';
import { Calendar } from 'lucide-react';

import { getPost, getComments } from '@/lib/mock-data';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { ReactionBar } from '@/components/reaction-bar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { CommentSection } from '@/components/comment-section';

export default async function PostPage({ params }: { params: { id: string } }) {
  const post = await getPost(params.id);
  
  if (!post) {
    notFound();
  }
  
  const comments = await getComments(params.id);
  const imageUrl = post.imageUrl || 'https://placehold.co/1200x600';

  return (
    <>
      <Header />
      <main className="flex-1 py-12">
        <article>
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
            <header className="mb-8">
              <div className="mb-4">
                <Badge variant="secondary">{post.category}</Badge>
              </div>
              <h1 className="font-headline text-4xl md:text-5xl font-bold tracking-tighter leading-tight mb-4">
                {post.title}
              </h1>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={post.author.avatarUrl} alt={post.author.name} />
                    <AvatarFallback>{post.author.name.substring(0,2)}</AvatarFallback>
                  </Avatar>
                  <span>{post.author.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <time dateTime={post.createdAt}>{format(new Date(post.createdAt), 'MMMM d, yyyy')}</time>
                </div>
              </div>
            </header>

            <div className="relative h-96 w-full rounded-lg overflow-hidden mb-8 shadow-lg">
              <Image
                src={imageUrl}
                alt={post.title}
                fill
                className="object-cover"
                priority
                data-ai-hint="blog post header"
              />
            </div>

            <div 
              className="prose dark:prose-invert max-w-none prose-h2:font-headline prose-h2:text-3xl prose-p:font-body prose-p:text-base prose-p:leading-relaxed prose-a:text-primary hover:prose-a:text-primary/80 prose-strong:font-bold"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
            
            <div className="flex flex-wrap gap-2 my-8">
              {post.tags.map(tag => (
                <Badge key={tag} variant="outline">{tag}</Badge>
              ))}
            </div>

            <div className="mb-8">
                <ReactionBar reactions={post.reactions} docPath={`posts/${post.id}`} />
            </div>

            <Separator className="my-8" />
            
            <div id="comments">
              <CommentSection comments={comments} postId={post.id} />
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
