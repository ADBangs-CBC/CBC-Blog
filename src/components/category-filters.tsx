import { CATEGORIES, type Category } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

interface CategoryFiltersProps {
  activeCategory: Category | 'All';
  setActiveCategory: (category: Category | 'All') => void;
}

export function CategoryFilters({ activeCategory, setActiveCategory }: CategoryFiltersProps) {
  const allCategories = [{ name: 'All', icon: null }, ...CATEGORIES];

  return (
    <div className="relative">
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex w-max space-x-2 py-2">
          {allCategories.map(({ name, icon: Icon }) => (
            <Button
              key={name}
              variant={activeCategory === name ? 'default' : 'outline'}
              className="rounded-full"
              onClick={() => setActiveCategory(name as Category | 'All')}
            >
              {Icon && <Icon className="mr-2 h-4 w-4" />}
              {name}
            </Button>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}
