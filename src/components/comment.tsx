
'use client';

import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import type { Comment as CommentType } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ReactionBar } from './reaction-bar';
import { CommentForm } from './comment-form';

interface CommentProps {
  comment: CommentType;
  postId: string;
  isReply?: boolean;
  parentCommentId?: string;
}

export function Comment({ comment, postId, isReply = false, parentCommentId }: CommentProps) {
  const [isReplying, setIsReplying] = useState(false);
  
  // Construct the path for reactions. For replies, this will point to a sub-document that might not exist.
  // The toggleReaction action needs to handle this gracefully.
  const commentPath = parentCommentId 
    ? `posts/${postId}/comments/${parentCommentId}` // Path to parent comment for replies
    : `posts/${postId}/comments/${comment.id}`;
  
  return (
    <div className="flex gap-4">
      <Avatar>
        <AvatarImage src={comment.author.avatarUrl} alt={comment.author.name} />
        <AvatarFallback>{comment.author.name.substring(0, 2)}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <div className="bg-secondary rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="font-semibold">{comment.author.name}</p>
            <time dateTime={comment.createdAt} className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
            </time>
          </div>
          <p className="text-sm text-foreground/90">{comment.text}</p>
        </div>
        <div className="flex items-center gap-2 mt-2 px-2">
          <ReactionBar 
            reactions={comment.reactions} 
            docPath={commentPath}
            isReply={isReply}
            replyId={comment.id}
            commentId={parentCommentId}
           />
          <Button variant="ghost" size="sm" className="text-xs" onClick={() => setIsReplying(!isReplying)}>
            {isReplying ? 'Cancel' : 'Reply'}
          </Button>
        </div>

        {isReplying && (
          <div className="mt-4">
            <CommentForm postId={postId} parentId={comment.id} onCommentAdded={() => setIsReplying(false)} />
          </div>
        )}

        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-4 space-y-4 pl-8 border-l-2 ml-4">
            {comment.replies.map(reply => (
              <Comment key={reply.id} comment={reply} postId={postId} isReply={true} parentCommentId={comment.id} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
