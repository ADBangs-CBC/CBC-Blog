import type { Comment as CommentType } from '@/lib/types';
import { Comment } from './comment';
import { CommentForm } from './comment-form';

interface CommentSectionProps {
  comments: CommentType[];
  postId: string;
}

export function CommentSection({ comments, postId }: CommentSectionProps) {
  const totalComments = comments.reduce((count, comment) => {
    return count + 1 + (comment.replies?.length || 0);
  }, 0);

  return (
    <section className="space-y-8">
      <div>
        <h2 className="text-2xl font-headline font-bold mb-4">{totalComments} Comments</h2>
        <div className="mb-8">
            <CommentForm postId={postId} />
        </div>
        <div className="space-y-6">
          {comments.map((comment, index) => (
            <Comment key={comment.id || (comment as any)._id || index} comment={comment} postId={postId} />
          ))}
        </div>
      </div>
    </section>
  );
}
