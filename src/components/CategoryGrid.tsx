import { LayoutGrid } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { IconMap } from '../lib/icons';
import { CATEGORIES } from '../types';

interface CategoryGridProps {
  selected: string;
  onSelect: (cat: string) => void;
}

export const CategoryGrid = ({ selected, onSelect }: CategoryGridProps) => {
  const { t } = useI18n();
  return (
    <div className="flex overflow-x-auto no-scrollbar gap-x-4 px-4 py-2 border-b border-gray-100 bg-white shadow-sm">
      {CATEGORIES.map((cat) => {
        const Icon = IconMap[cat.icon] || LayoutGrid;
        const isSelected = selected === cat.name;
        const label = t(`categories.${cat.name}`) || cat.name;
        return (
          <button
            key={cat.name}
            onClick={() => onSelect(cat.name)}
            className="flex flex-col items-center gap-1.5 group rounded-none shrink-0"
          >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all border ${
              isSelected 
                ? 'bg-brand-primary text-white border-brand-primary shadow-lg shadow-brand-primary/20' 
                : 'bg-gray-50/50 text-gray-500 border-gray-100 group-hover:bg-gray-50 group-hover:border-gray-200'
            }`}>
              <Icon size={20} strokeWidth={isSelected ? 2.5 : 2} />
            </div>
            <span className={`text-[9px] font-bold text-center uppercase tracking-tighter whitespace-nowrap ${isSelected ? 'text-brand-primary' : 'text-gray-400'}`}>
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
};
