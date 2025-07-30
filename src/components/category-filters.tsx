import { CATEGORIES } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

export function CategoryFilters() {
  const activeCategory = 'Cybersecurity Insights'; // Placeholder for state management

  return (
    <div className="relative">
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex w-max space-x-2 py-2">
          {CATEGORIES.map(({ name, icon: Icon }) => (
            <Button
              key={name}
              variant={activeCategory === name ? 'default' : 'outline'}
              className="rounded-full"
            >
              <Icon className="mr-2 h-4 w-4" />
              {name}
            </Button>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
