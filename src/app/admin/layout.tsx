
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Newspaper, Shield, MessageSquare, LineChart, LogOut, Users, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  SidebarInset,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';

import { useAuth } from '@/lib/auth-context';
import { AdminNavbar } from '@/components/admin/admin-navbar';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout, hasRole } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && pathname !== '/admin/login') {
      if (!user || !hasRole(['admin', 'editor', 'moderator'])) {
        router.push('/admin/login');
      }
    }
  }, [user, isLoading, pathname, router, hasRole]);

  const handleLogout = () => {
    logout();
    router.push('/admin/login');
  };

  const menuItems = [
    { href: '/admin', label: 'Dashboard', icon: Home },
    { href: '/admin/posts', label: 'Posts', icon: Newspaper },
    { href: '/admin/comments', label: 'Comments', icon: MessageSquare },
    { href: '/admin/team', label: 'Team', icon: Users },
    { href: '/admin/analytics', label: 'Analytics', icon: LineChart },
  ];

  const pageTitle = menuItems.find(item => item.href === pathname || (item.href !== '/admin' && pathname.startsWith(item.href)))?.label || 'Admin';

  // If on the login page, just render children without the layout
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  // While checking auth, show a loading state or nothing
  if (isLoading) {
    return (
        <div className="flex h-screen w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    );
  }

  // If not authenticated and not on the login page, the useEffect will redirect.
  // We can return null here to avoid a flash of unauthenticated content.
  if (!user && pathname !== '/admin/login') {
    return null;
  }
  
  // Also check role for non-login pages
  if (pathname !== '/admin/login' && !hasRole(['admin', 'editor', 'moderator'])) {
      return null;
  }
  
  return (
    <SidebarProvider>
      <div className="flex h-screen overflow-hidden">
        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 z-40 bg-black/50 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        
        {/* Sidebar */}
        <div className={`md:flex md:flex-shrink-0 ${sidebarOpen ? 'flex fixed inset-y-0 left-0 z-50 w-64' : 'hidden md:relative'}`}>
          <Sidebar className="block">
            <SidebarHeader>
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center">
                  <Shield className="h-4 w-4 text-white" />
                </div>
                <h1 className="text-xl font-headline font-bold">CyberBiz Admin</h1>
              </div>
            </SidebarHeader>
            <SidebarContent>
              <SidebarMenu>
                {menuItems.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href))}
                      onClick={() => setSidebarOpen(false)}
                    >
                      <Link href={item.href}>
                        <item.icon />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarContent>
            <SidebarFooter>
              <Button variant="ghost" asChild className="w-full justify-start">
                <Link href="/" onClick={() => setSidebarOpen(false)}>
                  <Home className="mr-2 h-4 w-4" />
                  Back to Blog
                </Link>
              </Button>
              <Button variant="ghost" onClick={handleLogout} className="w-full justify-start">
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </SidebarFooter>
          </Sidebar>
        </div>

        {/* Main content */}
        <div className="flex flex-1 flex-col overflow-hidden">
          <AdminNavbar onSidebarToggle={() => setSidebarOpen(!sidebarOpen)} />
          <main className="flex-1 overflow-y-auto bg-muted/30">
            <div className="p-4 sm:p-6 lg:p-8">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
