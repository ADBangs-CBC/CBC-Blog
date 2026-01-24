'use client';

import { CATEGORIES } from '@/lib/types';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Card, CardContent } from '@/components/ui/card';
import Link from 'next/link';
import { ArrowRight, Newspaper, Shield, LineChart, Cpu, Zap, Heart } from 'lucide-react';

const CATEGORY_ICONS: Record<string, any> = {
  'Cybersecurity Insights': Shield,
  'Tech Trends': Cpu,
  'Digital Transformation': Zap,
  'Business Insights': LineChart,
  'Healthcare Tech': Heart,
  'Cloud Computing': Newspaper,
  'Company News': Newspaper,
  'Product Updates': Zap,
};

export default function CategoriesPage() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-muted/30 pt-24 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center mb-12 space-y-4">
            <h1 className="text-4xl md:text-5xl font-headline font-bold">Explore Categories</h1>
            <p className="text-lg text-muted-foreground">
              Discover articles and insights across various topics curated by our experts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.name] || Newspaper;
              return (
                <Link key={cat.name} href={`/?category=${encodeURIComponent(cat.name)}`}>
                  <Card className="group hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 bg-card/50 backdrop-blur-sm">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="space-y-4">
                          <div className="p-3 w-fit rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                            <Icon className="w-6 h-6" />
                          </div>
                          <div>
                            <h3 className="text-xl font-bold mb-2">{cat.name}</h3>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              Explore the latest in {cat.name.toLowerCase()} and how it impacts the digital landscape.
                            </p>
                          </div>
                          <div className="flex items-center text-sm font-semibold text-primary">
                            Browse Articles <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
