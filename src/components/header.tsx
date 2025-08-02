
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
          <h1 className="text-xl font-headline font-bold text-foreground">
            Blog24
          </h1>
        </Link>
        <nav className="flex items-center gap-4 sm:gap-6 text-px-8 md:gap-8 lg:gap-12">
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
