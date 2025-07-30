import type { Comment as CommentType } from '@/lib/types';
import { Comment } from './comment';
import { CommentForm } from './comment-form';

interface CommentSectionProps {
  comments: CommentType[];
}

export function CommentSection({ comments }: CommentSectionProps) {
  const totalComments = comments.reduce((count, comment) => {
    return count + 1 + (comment.replies?.length || 0);
  }, 0);

  return (
    <section className="space-y-8">
      <div>
        <h2 className="text-2xl font-headline font-bold mb-4">{totalComments} Comments</h2>
        <div className="mb-8">
            <CommentForm />
        </div>
        <div className="space-y-6">
          {comments.map(comment => (
            <Comment key={comment.id} comment={comment} />
          ))}
        </div>
      </div>
    </section>
  );
}
