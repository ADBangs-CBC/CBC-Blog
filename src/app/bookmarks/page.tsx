'use client';

import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Card, CardContent } from '@/components/ui/card';
import { Bookmark, Newspaper, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function BookmarksPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-muted/30 pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="flex items-center justify-between mb-8">
            <div className="space-y-1">
              <h1 className="text-3xl font-headline font-bold">My Bookmarks</h1>
              <p className="text-muted-foreground">Articles you've saved to read later.</p>
            </div>
            <div className="p-3 rounded-full bg-primary/10 text-primary">
                <Bookmark className="w-6 h-6 fill-current" />
            </div>
          </div>

          <Card className="border-dashed border-2 bg-transparent">
            <CardContent className="flex flex-col items-center justify-center py-20 text-center space-y-4">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mb-2">
                <Newspaper className="w-8 h-8 text-muted-foreground" />
              </div>
              <div>
                <h3 className="text-xl font-bold">No bookmarks yet</h3>
                <p className="text-muted-foreground max-w-xs mx-auto mt-2">
                  When you find an article you like, click the bookmark icon to save it here.
                </p>
              </div>
              <Link href="/" className="text-primary font-semibold flex items-center gap-2 hover:underline">
                Explore latest articles <ArrowRight className="w-4 h-4" />
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </>
  );
}
