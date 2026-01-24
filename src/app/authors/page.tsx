'use client';

import { useEffect, useState } from 'react';
import { fetchApi } from '@/lib/api';
import { User } from '@/lib/types';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, Mail, Twitter, Linkedin, Globe } from 'lucide-react';
import Link from 'next/link';

export default function AuthorsPage() {
  const [authors, setAuthors] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAuthors = async () => {
      try {
        // We'll reuse the admin users list but filtered or just the staff
        const data = await fetchApi('/admin/users');
        setAuthors(data);
      } catch (err) {
        console.error("Failed to fetch authors", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAuthors();
  }, []);

  return (
    <>
      <Header />
      <main className="flex-1 bg-muted/30 pt-24 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center mb-16 space-y-4">
            <h1 className="text-4xl md:text-5xl font-headline font-bold">Meet Our Creators</h1>
            <p className="text-lg text-muted-foreground">
              The minds behind CyberPulse—engineers, security analysts, and tech enthusiasts.
            </p>
          </div>

          {isLoading ? (
            <div className="flex h-[400px] items-center justify-center">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 max-w-7xl mx-auto">
              {authors.map((author, index) => (
                <Card key={author.id || (author as any)._id || index} className="group overflow-hidden border-none shadow-lg hover:shadow-2xl transition-all duration-300 bg-card/60 backdrop-blur-md">
                  <div className="h-24 bg-gradient-to-r from-primary/20 via-purple-500/20 to-pink-500/20" />
                  <CardHeader className="relative pt-0 flex flex-col items-center -mt-12">
                    <Avatar className="h-24 w-24 border-4 border-background shadow-xl ring-2 ring-primary/10">
                      <AvatarImage src={author.avatarUrl} alt={author.name} className="object-cover" />
                      <AvatarFallback className="bg-primary/10 text-primary text-xl font-bold">
                        {author.name.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="mt-4 text-center">
                      <h3 className="text-xl font-bold group-hover:text-primary transition-colors">{author.name}</h3>
                      <p className="text-sm text-muted-foreground mt-1 capitalize">{author.role} @ CBC</p>
                      <Badge variant="secondary" className="mt-2 bg-primary/5 text-primary border-primary/10">
                        Top Contributor
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="px-6 pb-6">
                    <div className="flex justify-center gap-4 py-4 border-t border-border/50">
                        <Twitter className="w-4 h-4 text-muted-foreground hover:text-primary cursor-pointer transition-colors" />
                        <Linkedin className="w-4 h-4 text-muted-foreground hover:text-primary cursor-pointer transition-colors" />
                        <Globe className="w-4 h-4 text-muted-foreground hover:text-primary cursor-pointer transition-colors" />
                        <Mail className="w-4 h-4 text-muted-foreground hover:text-primary cursor-pointer transition-colors" />
                    </div>
                    <Button variant="outline" className="w-full mt-2 group-hover:bg-primary group-hover:text-primary-foreground transition-all" asChild>
                        <Link href={`/?author=${encodeURIComponent(author.name)}`}>View Articles</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
