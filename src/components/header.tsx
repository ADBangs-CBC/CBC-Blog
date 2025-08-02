
'use client';

import Link from 'next/link';
import { Search, Shield, UserCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface HeaderProps {
    page?: 'home';
    searchQuery?: string;
    setSearchQuery?: (query: string) => void;
}

export function Header({ page, searchQuery, setSearchQuery }: HeaderProps) {
  // In a real app, this would be determined by user authentication state
  const isAdmin = true;

  return (
    <header className="bg-card/80 backdrop-blur-lg border-b sticky top-0 z-40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        <div className="flex items-center gap-2 flex-1">
            <Link href="/" className="flex items-center gap-2">
              <Shield className="h-8 w-8 text-primary" />
              <h1 className="text-xl font-headline font-bold text-foreground">
                Blog24
              </h1>
            </Link>
        </div>

        {page === 'home' && (
            <div className="hidden md:flex flex-1 justify-center items-center">
                <div className="relative w-full max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input 
                        placeholder="Search posts..." 
                        className="pl-10 w-full"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery?.(e.target.value)}
                    />
                </div>
            </div>
        )}
        
        <nav className="flex items-center gap-4 sm:gap-6 text-px-8 md:gap-8 lg:gap-12 flex-1 justify-end">
          {isAdmin && (
            <Button asChild variant="ghost">
              <Link href="/admin" className="flex items-center gap-2">
                <UserCircle className="text-2xl h-8 w-8 text-primary" />
                Admin Panel
              </Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
