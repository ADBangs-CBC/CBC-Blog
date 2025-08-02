
'use client';

import { useState, useEffect } from 'react';
import { getPosts } from '@/lib/mock-data';
import type { Post, Category } from '@/lib/types';
import { Search } from 'lucide-react';

import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { PostCard } from '@/components/post-card';
import { CategoryFilters } from '@/components/category-filters';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';

export default function Home() {
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      const allPosts = await getPosts();
      setPosts(allPosts);
      setFilteredPosts(allPosts);
      setLoading(false);
    };
    fetchPosts();
  }, []);

  useEffect(() => {
    const results = posts.filter(post => {
      const categoryMatch = activeCategory === 'All' || post.category === activeCategory;
      const searchMatch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          post.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      return categoryMatch && searchMatch;
    });
    setFilteredPosts(results);
  }, [searchQuery, activeCategory, posts]);

  return (
    <>
      <Header page="home" searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
      <main className="flex-1">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <div className="text-center mb-12">
            <h1 className="lg:text-6xl md:text-4xl text-2xl font-headline font-bold tracking-tighter mb-4">
              CyberBiz Clinic's Blog
            </h1>
            <p className="text-lg md:text-xl max-w-3xl mx-auto text-muted-foreground">
              Your source for digital transformation, cybersecurity, and community engagement from CyberBiz Clinic Ltd.
            </p>
          </div>

          <div className="md:hidden mb-8">
            <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                    placeholder="Search posts..." 
                    className="pl-10 w-full"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
          </div>

          <div className="sticky top-[65px] bg-background/80 backdrop-blur-lg z-30 py-4 mb-8 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 border-b">
              <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row gap-4 justify-center">
                    <div className="flex-shrink-0 md:max-w-[70%] lg:max-w-full">
                        <CategoryFilters 
                          activeCategory={activeCategory}
                          setActiveCategory={setActiveCategory}
                        />
                    </div>
                </div>
            </div>
          </div>
          
          {loading ? (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex flex-col space-y-3">
                  <Skeleton className="h-[224px] w-full rounded-xl" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-[150px]" />
                    <Skeleton className="h-6 w-full" />
                    <Skeleton className="h-4 w-[200px]" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredPosts.map((post: Post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
