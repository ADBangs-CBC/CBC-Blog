import { fetchApi } from '@/lib/api';
import { CommentsTable } from '@/components/admin/comments-table';

async function getAllComments() {
  try {
    return await fetchApi('/posts/all-comments');
  } catch (error) {
    console.error("Error fetching all comments: ", error);
    return [];
  }
}

export default async function AdminCommentsPage() {
    const comments = await getAllComments();
    
    return (
        <div className="space-y-4">
            <div>
                <h2 className="text-2xl font-bold tracking-tight">Comment Management</h2>
                <p className="text-muted-foreground">Approve, edit, or delete comments from across your blog.</p>
            </div>
            <CommentsTable comments={comments} />
        </div>
    );
}
