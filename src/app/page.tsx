import { Search } from 'lucide-react';
import { getPosts } from '@/lib/mock-data';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { PostCard } from '@/components/post-card';
import { CategoryFilters } from '@/components/category-filters';
import { Input } from '@/components/ui/input';

export default async function Home() {
  const posts = await getPosts();

  return (
    <>
      <Header />
      <main className="flex-1">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-6xl font-headline font-bold tracking-tighter mb-4">
              CyberBiz Blog
            </h1>
            <p className="text-lg md:text-xl max-w-3xl mx-auto text-muted-foreground">
              Your source for digital transformation, cybersecurity, and community engagement from CyberBiz Clinic Ltd.
            </p>
          </div>

          <div className="sticky top-[65px] bg-background/80 backdrop-blur-lg z-30 py-4 mb-8 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 border-b">
              <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="relative flex-grow">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input placeholder="Search posts..." className="pl-10 w-full" />
                    </div>
                    <div className="flex-shrink-0 md:max-w-[70%] lg:max-w-full">
                        <CategoryFilters />
                    </div>
                </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
