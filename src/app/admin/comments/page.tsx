import { collection, getDocs, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { Post, Comment } from '@/lib/types';
import { CommentsTable } from '@/components/admin/comments-table';

async function getAllComments() {
  const postsCollection = collection(db, 'posts');
  const postSnapshot = await getDocs(postsCollection);
  const posts = postSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));

  const allComments: (Comment & { postId: string; postTitle: string; parentId?: string })[] = [];

  for (const post of posts) {
    const commentsCollection = collection(db, `posts/${post.id}/comments`);
    const commentSnapshot = await getDocs(query(commentsCollection));
    
    for (const commentDoc of commentSnapshot.docs) {
        const comment = { id: commentDoc.id, ...commentDoc.data() } as Comment;
        
        allComments.push({
            ...comment,
            postId: post.id,
            postTitle: post.title,
        });

        if (comment.replies && comment.replies.length > 0) {
            for (const reply of comment.replies) {
                allComments.push({
                    ...reply,
                    postId: post.id,
                    postTitle: post.title,
                    parentId: comment.id,
                });
            }
        }
    }
  }

  // Sort comments by date, newest first
  allComments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return allComments;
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
