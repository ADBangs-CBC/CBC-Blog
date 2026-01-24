'use client';

import { useAuth } from '@/lib/auth-context';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Shield, Mail, User as UserIcon, Calendar, Save, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Button onClick={() => router.push('/login')}>Sign in to view profile</Button>
      </div>
    );
  }

  return (
    <>
      <Header />
      <main className="flex-1 bg-muted/30 pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="grid gap-8 md:grid-cols-[300px_1fr]">
            {/* Sidebar info */}
            <div className="space-y-6">
              <Card className="overflow-hidden border-none shadow-xl bg-card/60 backdrop-blur-md">
                <div className="h-24 bg-gradient-to-br from-primary to-purple-600" />
                <CardContent className="relative pt-0 flex flex-col items-center -mt-12">
                  <Avatar className="h-24 w-24 border-4 border-background shadow-xl">
                    <AvatarImage src={user.avatarUrl} alt={user.name} />
                    <AvatarFallback className="bg-primary/10 text-primary text-2xl font-bold">
                        {user.name.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="mt-4 text-center">
                    <h2 className="text-xl font-bold">{user.name}</h2>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                    <Badge className="mt-2 capitalize" variant="secondary">{user.role}</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-lg bg-card/60 backdrop-blur-md">
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center gap-3 text-sm">
                    <Calendar className="w-4 h-4 text-primary" />
                    <span>Member since Jan 2024</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Shield className="w-4 h-4 text-primary" />
                    <span>Account Security: High</span>
                  </div>
                </CardContent>
              </Card>

              <Button variant="outline" className="w-full text-destructive hover:bg-destructive/10" onClick={logout}>
                <LogOut className="mr-2 h-4 w-4" /> Sign Out
              </Button>
            </div>

            {/* Main Content */}
            <div className="space-y-6">
              <Card className="border-none shadow-xl bg-card/60 backdrop-blur-md">
                <CardHeader>
                  <CardTitle>Account Settings</CardTitle>
                  <CardDescription>Update your personal information and preferences.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">Full Name</Label>
                      <Input id="firstName" defaultValue={user.name} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input id="email" defaultValue={user.email} disabled />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="bio">About You</Label>
                    <textarea 
                        id="bio"
                        className="flex min-h-[100px] w-full rounded-md border border-input bg-background/50 px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        placeholder="Tell us a bit about yourself..."
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t">
                    <Button variant="ghost">Cancel</Button>
                    <Button className="gap-2">
                      <Save className="w-4 h-4" /> Save Changes
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-none shadow-xl bg-card/60 backdrop-blur-md overflow-hidden">
                <CardHeader className="bg-primary/5">
                  <CardTitle className="text-lg">Granted Facilities</CardTitle>
                  <CardDescription>Advanced permissions assigned to your account.</CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  {user.permissions && user.permissions.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {user.permissions.map(p => (
                        <Badge key={p} className="bg-primary/10 text-primary border-primary/20 hover:bg-primary hover:text-white transition-colors">
                          {p.replace(':', ' ')}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">No specialized facilities assigned. Standard user access.</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
