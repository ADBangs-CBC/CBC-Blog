import { PostsTable } from '@/components/admin/posts-table';
import { getPosts } from '@/lib/mock-data';

export default async function AdminPostsPage() {
  const posts = await getPosts();
  return (
    <div className="space-y-4">
        <div>
            <h2 className="text-2xl font-bold tracking-tight">Blog Posts</h2>
            <p className="text-muted-foreground">Manage all your blog posts here.</p>
        </div>
        <PostsTable posts={posts} />
    </div>
  );
}
