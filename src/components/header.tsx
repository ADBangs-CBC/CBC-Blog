'use client';

import Link from 'next/link';
import { Shield, UserCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Header() {
  // In a real app, this would be determined by user authentication state
  const isAdmin = true;

  return (
    <header className="bg-card/80 backdrop-blur-lg border-b sticky top-0 z-40">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        <Link href="/" className="flex items-center gap-2">
          <Shield className="h-8 w-8 text-primary" />
          <img src="null" alt="" />
          <h1 className="text-2xl font-headline font-bold text-foreground">
            CyberBiz Blog
          </h1>
        </Link>
        <nav className="flex items-center gap-4">
          {isAdmin && (
            <Button asChild variant="ghost" size="sm">
              <Link href="/admin">
                <UserCircle className="mr-2 h-4 w-4" />
                Admin Panel
              </Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
