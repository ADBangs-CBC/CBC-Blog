'use client';

import Link from 'next/link';
import { Search, Shield, UserCircle, LogOut, Settings, User as UserIcon, Menu, X, Bell, Home, BookOpen, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/auth-context';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { DarkModeToggle } from '@/components/dark-mode-toggle';
import { NotificationDropdown } from '@/components/notification-dropdown';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState, useEffect } from 'react';

interface HeaderProps {
    page?: 'home';
    searchQuery?: string;
    setSearchQuery?: (query: string) => void;
}

export function Header({ page, searchQuery, setSearchQuery }: HeaderProps) {
  const { user, logout, hasRole, isAuthenticated } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isAdmin = hasRole(['admin', 'editor']);
  const isModerator = hasRole(['admin', 'moderator']);
  
  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  
  const navigationItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/categories', label: 'Categories', icon: BookOpen },
    { href: '/authors', label: 'Authors', icon: Users },
  ];
  
  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'glass-effect shadow-lg' : 'bg-card/60 backdrop-blur-md border-b'}`}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2 flex-1">
            <Link href="/" className="flex items-center gap-2 transition-transform hover:scale-105 duration-200 group">
              <div className="relative">
                <Shield className="h-8 w-8 text-primary animate-pulse-slow" />
                <div className="absolute inset-0 bg-primary/20 rounded-full blur-lg animate-pulse" />
              </div>
              <div>
                <h1 className="text-xl font-headline font-bold text-foreground group-hover:gradient-text transition-colors">
                  Blog24
                </h1>
                <p className="text-xs text-muted-foreground hidden sm:block">by CyberBiz Clinic</p>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6 flex-1 justify-center">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary transition-colors duration-200 hover:scale-105"
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Search Bar - Desktop */}
          {page === 'home' && (
            <div className="hidden lg:flex flex-1 justify-end max-w-md">
              <div className="relative w-full group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input 
                  placeholder="Search posts, authors, tags..." 
                  className="pl-10 w-full bg-muted/50 focus:bg-background transition-all duration-200 border-0 shadow-sm focus:shadow-md"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery?.(e.target.value)}
                />
              </div>
            </div>
          )}
          
          {/* Right Side Actions */}
          <div className="flex items-center gap-3 flex-1 justify-end">
            {/* Dark Mode Toggle */}
            <DarkModeToggle />
            
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {/* Notifications */}
                <NotificationDropdown />
                
                {/* Admin Panel Access */}
                {isAdmin && (
                  <Button asChild variant="ghost" className="hidden sm:flex hover:bg-primary/10">
                    <Link href="/admin" className="flex items-center gap-2">
                      <Settings className="w-4 h-4" />
                      <span className="hidden lg:inline">Admin</span>
                    </Link>
                  </Button>
                )}
                
                {/* User Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-10 w-10 rounded-full hover:bg-primary/10 transition-colors">
                      <Avatar className="h-10 w-10 ring-2 ring-primary/20 hover:ring-primary/40 transition-colors">
                        <AvatarImage src={user?.avatarUrl} alt={user?.name} />
                        <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                          {user?.name?.substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-64" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-2">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarImage src={user?.avatarUrl} alt={user?.name} />
                            <AvatarFallback>{user?.name?.substring(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div className="flex flex-col">
                            <p className="text-sm font-medium leading-none">{user?.name}</p>
                            <p className="text-xs text-muted-foreground">{user?.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs capitalize">
                            {user?.role}
                          </Badge>
                          {isModerator && (
                            <Badge variant="outline" className="text-xs">
                              Moderator
                            </Badge>
                          )}
                        </div>
                        {user?.permissions && user.permissions.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                             {user.permissions.map(p => (
                               <Badge key={p} variant="secondary" className="text-[10px] bg-primary/5 text-primary/80 border-primary/20">
                                 {p.split(':')[1]?.replace('_', ' ')}
                               </Badge>
                             ))}
                          </div>
                        )}
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link href="/profile" className="flex items-center gap-2">
                        <UserIcon className="w-4 h-4" />
                        <span>My Profile</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/bookmarks" className="flex items-center gap-2">
                        <UserCircle className="w-4 h-4" />
                        <span>My Bookmarks</span>
                      </Link>
                    </DropdownMenuItem>
                    {isAdmin && (
                      <>
                        <DropdownMenuItem asChild>
                          <Link href="/admin" className="flex items-center gap-2">
                            <Settings className="w-4 h-4" />
                            <span>Admin Dashboard</span>
                          </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={logout} 
                      className="text-red-500 focus:text-red-500 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button asChild variant="ghost" className="hidden sm:flex hover:bg-primary/10">
                  <Link href="/login">Sign In</Link>
                </Button>
                <Button asChild className="social-button bg-primary text-primary-foreground hover:bg-primary/90">
                  <Link href="/login">Get Started</Link>
                </Button>
              </div>
            )}
            
            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden hover:bg-primary/10"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border/50 animate-slide-in">
            {/* Mobile Search */}
            {page === 'home' && (
              <div className="mb-4">
                <div className="relative w-full group">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                  <Input 
                    placeholder="Search posts..." 
                    className="pl-10 w-full bg-muted/50 focus:bg-background transition-all"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery?.(e.target.value)}
                  />
                </div>
              </div>
            )}
            
            {/* Mobile Navigation */}
            <nav className="flex flex-col gap-2">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              
              {!isAuthenticated && (
                <>
                  <Link
                    href="/login"
                    className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <UserIcon className="w-4 h-4" />
                    <span>Sign In</span>
                  </Link>
                  <Link
                    href="/login"
                    className="flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <span>Get Started</span>
                  </Link>
                </>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
