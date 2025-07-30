import { PostsTable } from '@/components/admin/posts-table';

export default function AdminPostsPage() {
  return (
    <div className="space-y-4">
        <div>
            <h2 className="text-2xl font-bold tracking-tight">Blog Posts</h2>
            <p className="text-muted-foreground">Manage all your blog posts here.</p>
        </div>
        <PostsTable />
    </div>
  );
}
