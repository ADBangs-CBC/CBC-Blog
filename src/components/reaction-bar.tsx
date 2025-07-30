import { Button } from '@/components/ui/button';

interface ReactionBarProps {
  reactions: Record<string, number>;
}

const EMOJI_MAP: Record<string, string> = {
  '👍': 'Thumbs Up',
  '❤️': 'Love',
  '💡': 'Insightful',
  '🎉': 'Celebrate',
  '🚀': 'Rocket',
};

export function ReactionBar({ reactions }: ReactionBarProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {Object.entries(EMOJI_MAP).map(([emoji, label]) => {
        const count = reactions[emoji] || 0;
        return (
          <Button
            key={emoji}
            variant="outline"
            size="sm"
            className="rounded-full group"
            aria-label={`React with ${label}`}
          >
            <span className="text-lg transition-transform duration-200 group-hover:scale-125">{emoji}</span>
            {count > 0 && <span className="ml-2 text-xs font-medium">{count}</span>}
          </Button>
        );
      })}
    </div>
  );
}
