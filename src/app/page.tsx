'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { fetchApi } from '@/lib/api';
import type { Post, Category } from '@/lib/types';
import { Search, ArrowUp } from 'lucide-react';

import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { PostCard } from '@/components/post-card';
import { CategoryFilters } from '@/components/category-filters';
import { Sidebar } from '@/components/sidebar';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

export default function Home() {
  const [activeCategory, setActiveCategory] = useState<Category | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [filteredPosts, setFilteredPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  
  const observerTarget = useRef<HTMLDivElement>(null);

  // Fetch posts with pagination
  const fetchPosts = async (pageNum: number, append = false) => {
    try {
      if (pageNum === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const data = await fetchApi(`/posts?page=${pageNum}&limit=12`);
      
      if (append) {
        setPosts(prev => [...prev, ...data.posts]);
      } else {
        setPosts(data.posts);
      }

      setHasMore(data.pagination.page < data.pagination.pages);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchPosts(1, false);
  }, []);

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore && !loadingMore && !loading) {
          setPage(prev => prev + 1);
        }
      },
      { threshold: 0.1 }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMore, loadingMore, loading]);

  // Load more when page changes
  useEffect(() => {
    if (page > 1) {
      fetchPosts(page, true);
    }
  }, [page]);

  // Filter posts
  useEffect(() => {
    const results = posts.filter(post => {
      const categoryMatch = activeCategory === 'All' || post.category === activeCategory;
      const searchMatch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          post.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      return categoryMatch && searchMatch;
    });
    setFilteredPosts(results);
  }, [searchQuery, activeCategory, posts]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const [showScroll, setShowScroll] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScroll(window.scrollY > 500);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <Header page="home" searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
      {showScroll && (
        <Button
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 z-50 rounded-full h-12 w-12 shadow-2xl animate-in fade-in zoom-in"
        >
          <ArrowUp className="h-6 w-6" />
        </Button>
      )}
      <main className="flex-1 bg-gradient-to-br from-background via-muted/20 to-background min-h-screen">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-purple-500/5 to-pink-500/5" />
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24 relative">
            <div className="text-center space-y-8 animate-slide-in">
              <div className="space-y-4">
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-headline font-bold tracking-tight">
                  <span className="block bg-gradient-to-r from-primary via-purple-500 to-pink-500 bg-clip-text text-transparent animate-gradient">
                    CyberBiz Clinic's
                  </span>
                  <span className="block text-foreground mt-2">Blog Platform</span>
                </h1>
                <p className="text-lg md:text-xl max-w-3xl mx-auto text-muted-foreground leading-relaxed">
                  Your source for digital transformation, cybersecurity, and community engagement. 
                  Discover insights from industry experts and join the conversation.
                </p>
              </div>
              
              {/* Stats Bar */}
              <div className="flex flex-wrap justify-center gap-8 pt-8">
                <div className="text-center">
                  <div className="text-3xl font-bold gradient-text">1K+</div>
                  <div className="text-sm text-muted-foreground">Articles</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold gradient-text">50+</div>
                  <div className="text-sm text-muted-foreground">Authors</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold gradient-text">10K+</div>
                  <div className="text-sm text-muted-foreground">Readers</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Mobile Search */}
        <div className="md:hidden px-4 mb-8">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input 
              placeholder="Search posts, authors, tags..." 
              className="pl-10 w-full bg-muted/50 focus:bg-background transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Category Filters */}
        <div className="sticky top-[73px] bg-background/95 backdrop-blur-xl z-30 py-6 mb-8 border-b border-border/50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
              <div className="w-full md:w-auto">
                <CategoryFilters 
                  activeCategory={activeCategory}
                  setActiveCategory={setActiveCategory}
                />
              </div>
              
              {/* View Options */}
              <div className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground">
                  {filteredPosts.length} {filteredPosts.length === 1 ? 'post' : 'posts'} found
                </span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Content Grid with Sidebar */}
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-3 space-y-8">
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="flex flex-col space-y-4 animate-pulse">
                      <div className="skeleton-shimmer h-64 w-full rounded-xl" />
                      <div className="space-y-3">
                        <div className="skeleton-shimmer h-4 w-24 rounded" />
                        <div className="skeleton-shimmer h-6 w-full rounded" />
                        <div className="skeleton-shimmer h-4 w-32 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  {/* Featured Post */}
                  {filteredPosts.length > 0 && page === 1 && (
                    <div className="mb-12">
                      <div className="text-center mb-6">
                        <h2 className="text-2xl font-bold gradient-text">Featured Article</h2>
                      </div>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="order-2 lg:order-1">
                          <PostCard post={filteredPosts[0]} />
                        </div>
                        <div className="order-1 lg:order-2 flex flex-col justify-center space-y-4">
                          <Badge className="w-fit gradient-bg text-white">Editor's Pick</Badge>
                          <h3 className="text-3xl font-bold">{filteredPosts[0].title}</h3>
                          <p className="text-muted-foreground leading-relaxed">
                            {filteredPosts[0].content.substring(0, 200)}...
                          </p>
                          <Button asChild className="w-fit social-button">
                            <Link href={`/posts/${filteredPosts[0].id}`}>
                              Read Full Article
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* Recent Posts Grid */}
                  {filteredPosts.length > (page === 1 ? 1 : 0) && (
                    <div className="space-y-8">
                      <div className="text-center">
                        <h2 className="text-2xl font-bold">
                          {page === 1 ? 'Recent Articles' : 'More Articles'}
                        </h2>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {filteredPosts.slice(page === 1 ? 1 : 0).map((post: Post, index: number) => (
                          <div 
                            key={post.id || (post as any)._id || index} 
                            className="animate-scale-in"
                            style={{ animationDelay: `${index * 100}ms` }}
                          >
                            <PostCard post={post} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Infinite scroll trigger */}
                  {hasMore && (
                    <div ref={observerTarget} className="flex justify-center py-12">
                      {loadingMore && (
                        <div className="flex flex-col items-center gap-4">
                          <div className="flex gap-2">
                            <div className="w-3 h-3 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                            <div className="w-3 h-3 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                            <div className="w-3 h-3 bg-primary rounded-full animate-bounce"></div>
                          </div>
                          <p className="text-sm text-muted-foreground">Loading more amazing content...</p>
                        </div>
                      )}
                    </div>
                  )}

                  {!hasMore && filteredPosts.length > 0 && (
                    <div className="text-center py-16 space-y-4">
                      <div className="text-6xl">🎉</div>
                      <h3 className="text-2xl font-bold">You've reached the end!</h3>
                      <p className="text-muted-foreground">You've seen all our amazing content. Check back soon for more articles!</p>
                      <Button asChild variant="outline" className="mt-4">
                        <Link href="/categories">Browse Categories</Link>
                      </Button>
                    </div>
                  )}

                  {filteredPosts.length === 0 && !loading && (
                    <div className="text-center py-16 space-y-4">
                      <div className="text-6xl">🔍</div>
                      <h3 className="text-2xl font-bold">No posts found</h3>
                      <p className="text-muted-foreground max-w-md mx-auto">
                        We couldn't find any posts matching your criteria. Try adjusting your filters or search terms.
                      </p>
                      <Button 
                        variant="outline" 
                        onClick={() => {
                          setActiveCategory('All');
                          setSearchQuery('');
                        }}
                        className="mt-4"
                      >
                        Clear Filters
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
            
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-6">
                <Sidebar />
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
