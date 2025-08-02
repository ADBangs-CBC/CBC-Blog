
'use client';

import { useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { addComment } from '@/lib/actions';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface CommentFormProps {
    postId: string;
    parentId?: string;
    onCommentAdded?: () => void;
}

export function CommentForm({ postId, parentId, onCommentAdded }: CommentFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const { toast } = useToast();

  const handleAction = async (formData: FormData) => {
    const result = await addComment(formData);
    if (result?.success) {
      formRef.current?.reset();
      if (onCommentAdded) {
        onCommentAdded();
      }
      toast({
        title: 'Comment posted!',
      });
    } else if (result?.error) {
       toast({
        title: 'Error',
        description: result.error,
        variant: 'destructive',
      });
    }
  }

  return (
    <div className="flex items-start gap-4">
      <Avatar>
        <AvatarImage src="https://placehold.co/100x100/72b8f2/ffffff?text=U" alt="Current User" />
        <AvatarFallback>You</AvatarFallback>
      </Avatar>
      <form ref={formRef} action={handleAction} className="flex-1 space-y-4">
        <input type="hidden" name="postId" value={postId} />
        {parentId && <input type="hidden" name="parentId" value={parentId} />}
        <Textarea
          name="text"
          placeholder="Add a comment..."
          rows={3}
          required
        />
        <div className="flex justify-end">
          <SubmitButton />
        </div>
      </form>
    </div>
  );
}

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button type="submit" disabled={pending}>
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {pending ? 'Posting...' : 'Post Comment'}
        </Button>
    )
}
