
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Home, Newspaper, Shield, MessageSquare, LineChart, LogOut } from 'lucide-react';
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

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    // This check should only run in the browser
    if (typeof window !== 'undefined') {
      const authStatus = localStorage.getItem('authenticated');
      if (authStatus !== 'true' && pathname !== '/admin/login') {
        router.push('/admin/login');
      } else {
        setIsAuthenticated(authStatus === 'true');
      }
      setIsCheckingAuth(false);
    }
  }, [pathname, router]);

  const handleLogout = () => {
    localStorage.removeItem('authenticated');
    setIsAuthenticated(false);
    router.push('/admin/login');
  };

  const menuItems = [
    { href: '/admin', label: 'Dashboard', icon: Home },
    { href: '/admin/posts', label: 'Posts', icon: Newspaper },
    { href: '/admin/comments', label: 'Comments', icon: MessageSquare },
    { href: '/admin/analytics', label: 'Analytics', icon: LineChart },
  ];

  const pageTitle = menuItems.find(item => item.href === pathname || (item.href !== '/admin' && pathname.startsWith(item.href)))?.label || 'Admin';

  // If on the login page, just render children without the layout
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  // While checking auth, show a loading state or nothing
  if (isCheckingAuth) {
    return null; // Or a loading spinner
  }

  // If not authenticated and not on the login page, the useEffect will redirect.
  // We can return null here to avoid a flash of unauthenticated content.
  if (!isAuthenticated) {
    return null;
  }
  
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
            <div className="flex items-center gap-2">
                <Shield className="h-8 w-8 text-primary" />
                <h1 className="text-xl font-headline font-bold">CyberPulse</h1>
            </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href))}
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
            <Button variant="ghost" asChild>
                <Link href="/">Back to Blog</Link>
            </Button>
            <Button variant="ghost" onClick={handleLogout}>
                <LogOut />
                <span>Logout</span>
            </Button>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="p-4 sm:p-6 lg:p-8 flex items-center justify-between border-b bg-background sticky top-0 z-10">
            <SidebarTrigger className="md:hidden"/>
            <h2 className="font-headline text-2xl font-bold">
              {pageTitle}
            </h2>
             {/* Placeholder for any header actions */}
            <div></div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
