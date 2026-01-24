'use client';

import { useState, useEffect } from 'react';
import { fetchApi } from '@/lib/api';
import { User } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  Users, UserPlus, Shield, ShieldAlert, ShieldCheck, 
  Trash2, Settings2, Loader2, X, Check
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

const AVAILABLE_PERMISSIONS = [
  { id: 'posts:create', label: 'Create Posts', description: 'Can draft and publish new posts' },
  { id: 'posts:edit_all', label: 'Edit All Posts', description: 'Can edit any post, not just their own' },
  { id: 'posts:delete', label: 'Delete Posts', description: 'Can remove posts permanently' },
  { id: 'comments:moderate', label: 'Moderate Comments', description: 'Can delete or flag any comment' },
];

export default function TeamPage() {
  const [team, setTeam] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitLoading, setIsSubmitLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  // New user form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'editor',
    permissions: [] as string[]
  });

  useEffect(() => {
    fetchTeam();
  }, []);

  const fetchTeam = async () => {
    setIsLoading(true);
    try {
      const data = await fetchApi('/admin/users');
      setTeam(data);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch team members."
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitLoading(true);
    try {
      await fetchApi('/admin/users', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
      toast({
        title: "Success",
        description: `${formData.name} added to the team.`
      });
      setIsDialogOpen(false);
      fetchTeam();
      setFormData({ name: '', email: '', password: '', role: 'editor', permissions: [] });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Creation Failed",
        description: error.message
      });
    } finally {
      setIsSubmitLoading(false);
    }
  };

  const togglePermission = (userId: string, permission: string) => {
    const user = team.find(u => u.id === userId);
    if (!user) return;

    const currentPerms = user.permissions || [];
    const newPerms = currentPerms.includes(permission)
      ? currentPerms.filter(p => p !== permission)
      : [...currentPerms, permission];

    updateUser(userId, { permissions: newPerms });
  };

  const updateUser = async (userId: string, updates: Partial<User>) => {
    try {
      await fetchApi(`/admin/users/${userId}`, {
        method: 'PATCH',
        body: JSON.stringify(updates)
      });
      setTeam(prev => prev.map(u => u.id === userId ? { ...u, ...updates } : u));
      toast({
        title: "Updated",
        description: "User privileges saved."
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: "Could not save changes."
      });
    }
  };

  const handleDelete = async (userId: string) => {
    if (!confirm("Are you sure you want to remove this team member?")) return;
    try {
      await fetchApi(`/admin/users/${userId}`, { method: 'DELETE' });
      setTeam(prev => prev.filter(u => u.id !== userId));
      toast({ title: "Removed", description: "User removed from team." });
    } catch (error) {
      toast({ variant: "destructive", title: "Error", description: "Could not delete user." });
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-headline font-bold">Team Management</h2>
          <p className="text-muted-foreground">Manage roles and permissions for your staff.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <UserPlus className="h-4 w-4" />
              Add Member
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <form onSubmit={handleCreateUser}>
              <DialogHeader>
                <DialogTitle>Add Team Member</DialogTitle>
                <DialogDescription>
                  Create a new staff account and assign a role.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input 
                    id="name" 
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Jane Doe" 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input 
                    id="email" 
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    placeholder="jane@cbc.com" 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input 
                    id="password" 
                    type="password"
                    value={formData.password}
                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                    placeholder="••••••••" 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Select 
                    value={formData.role} 
                    onValueChange={v => setFormData({ ...formData, role: v })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="editor">Editor</SelectItem>
                      <SelectItem value="moderator">Moderator</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isSubmitLoading}>
                  {isSubmitLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Member
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6">
        {team.map((user, index) => (
          <Card key={user.id || (user as any)._id || index} className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 bg-muted/50 pb-4">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-full overflow-hidden bg-primary/10 flex items-center justify-center">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.name} className="h-full w-full object-cover" />
                  ) : (
                    <Users className="h-6 w-6 text-primary" />
                  )}
                </div>
                <div>
                  <CardTitle className="text-xl">{user.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant={user.role === 'admin' ? 'default' : 'secondary'} className="capitalize">
                  {user.role}
                </Badge>
                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(user.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Shield className="h-4 w-4" />
                  Role-Based Privileges (Facilities)
                </div>
                
                <div className="grid gap-4 md:grid-cols-2">
                  {AVAILABLE_PERMISSIONS.map((perm) => {
                    const isEnabled = user.permissions?.includes(perm.id) || user.role === 'admin';
                    return (
                      <div 
                        key={perm.id} 
                        className={`group flex items-center justify-between p-3 rounded-lg border transition-all ${
                          isEnabled ? 'bg-primary/5 border-primary/20' : 'bg-background hover:bg-muted/50'
                        }`}
                      >
                        <div className="space-y-0.5">
                          <Label className="text-sm font-medium cursor-pointer">{perm.label}</Label>
                          <p className="text-xs text-muted-foreground">{perm.description}</p>
                        </div>
                        <Switch 
                          checked={isEnabled}
                          disabled={user.role === 'admin'} // Admin has all perms
                          onCheckedChange={() => togglePermission(user.id, perm.id)}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
