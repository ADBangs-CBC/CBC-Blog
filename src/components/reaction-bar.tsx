
'use client';

import { useTransition } from 'react';
import { SmilePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toggleReaction } from '@/lib/actions';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

interface ReactionBarProps {
  reactions: Record<string, number>;
  docPath: string; // e.g. "posts/postId" or "posts/postId/comments/commentId"
  isReply?: boolean;
  replyId?: string;
  commentId?: string;
}

const EMOJI_MAP: Record<string, string> = {
  '👍': 'Thumbs Up',
  '❤️': 'Love',
  '💡': 'Insightful',
  '🎉': 'Celebrate',
  '🚀': 'Rocket',
};

export function ReactionBar({ reactions, docPath, isReply = false, replyId, commentId }: ReactionBarProps) {
  const [isPending, startTransition] = useTransition();

  const handleReaction = (emoji: string) => {
    startTransition(async () => {
      const formData = new FormData();
      formData.append('emoji', emoji);
      formData.append('docPath', docPath);
      formData.append('isReply', String(isReply));
      if (isReply && replyId && commentId) {
        formData.append('replyId', replyId);
        formData.append('commentId', commentId);
      }
      await toggleReaction(formData);
    });
  };

  const sortedReactions = Object.entries(reactions)
    .filter(([, count]) => count > 0)
    .sort(([, a], [, b]) => b - a);
  
  const topReactions = sortedReactions.slice(0, 2);
  const allEmojis = Object.keys(EMOJI_MAP);

  return (
    <div className="flex items-center gap-1">
      {topReactions.map(([emoji, count]) => (
        <Button
          key={emoji}
          variant="outline"
          size="sm"
          className="rounded-full group"
          aria-label={`React with ${EMOJI_MAP[emoji]}`}
          onClick={() => handleReaction(emoji)}
          disabled={isPending}
        >
          <span className="text-base transition-transform duration-200 group-hover:scale-125">{emoji}</span>
          <span className="ml-1.5 text-xs font-medium">{count}</span>
        </Button>
      ))}

      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline" size="icon" className="rounded-full h-8 w-8">
            <SmilePlus className="h-4 w-4" />
            <span className="sr-only">Add reaction</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="p-2 w-auto">
          <div className="flex gap-1">
            {allEmojis.map((emoji) => (
               <Button
                key={emoji}
                variant="ghost"
                size="icon"
                className="rounded-full text-lg"
                aria-label={`React with ${EMOJI_MAP[emoji]}`}
                onClick={() => handleReaction(emoji)}
                disabled={isPending}
              >
                {emoji}
              </Button>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
