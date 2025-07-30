import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

export function CommentForm() {
  return (
    <div className="flex items-start gap-4">
      <Avatar>
        <AvatarImage src="https://placehold.co/100x100/72b8f2/ffffff?text=U" alt="Current User" />
        <AvatarFallback>You</AvatarFallback>
      </Avatar>
      <form className="flex-1 space-y-4">
        <Textarea
          placeholder="Add a comment..."
          rows={3}
        />
        <div className="flex justify-end">
          <Button>Post Comment</Button>
        </div>
      </form>
    </div>
  );
}
