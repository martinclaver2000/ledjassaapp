import { useState, useEffect, useMemo } from 'react';
import { Search as SearchIcon, SlidersHorizontal } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { LanguageSwitcher } from './LanguageSwitcher';
import { CategoryGrid } from './CategoryGrid';
import { ProductCard } from './ProductCard';
import { AdBanner } from './AdBanner';
import { MOCK_PRODUCTS, type Product } from '../types';

interface HomeViewProps {
  products: Product[];
  onProductSelect: (p: Product) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
}

export const HomeView = ({ products, onProductSelect, favorites, onToggleFavorite }: HomeViewProps) => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { locale, t } = useI18n();

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, [selectedCategory, searchQuery]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchCategory = selectedCategory === 'All' || p.category === selectedCategory;
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCategory && matchSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const itemsWithAds = useMemo(() => {
    const products = [...filteredProducts];
    const result: (Product | { isAd: true, id: string })[] = [];
    
    products.forEach((p, index) => {
      result.push(p);
      const seed = p.id.split('').reduce((a, b) => a + b.charCodeAt(0), 0);
      if (seed % 10 < 2 && index < products.length - 1) {
        result.push({ isAd: true, id: `ad-${p.id}` });
      }
    });

    if (products.length > 0 && products.length < 5 && !result.some(i => 'isAd' in i)) {
       result.splice(Math.min(2, result.length), 0, { isAd: true, id: 'ad-fixed' });
    }

    return result;
  }, [filteredProducts]);

  return (
    <div className="pb-16">
      {/* Search Header */}
      <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-md px-4 py-3 border-b border-gray-100 flex items-center gap-3">
        <div className="flex-1 flex items-center gap-2">
          <div className="flex-1 relative">
            <button 
              onClick={() => console.log('Advanced Search Clicked')}
              className={`absolute top-1/2 -translate-y-1/2 text-gray-400 hover:text-brand-primary transition-colors z-10 ${locale === 'ar' ? 'left-3' : 'right-3'}`}
            >
              <SlidersHorizontal size={16} />
            </button>
            <SearchIcon size={16} className={`absolute top-1/2 -translate-y-1/2 text-gray-400 ${locale === 'ar' ? 'right-3' : 'left-3'}`} />
            <input 
              type="text"
              placeholder={t('searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full bg-gray-50 border border-gray-100 rounded-none py-2.5 text-xs focus:ring-0 focus:border-brand-primary outline-none ${locale === 'ar' ? 'pr-10 pl-10' : 'pl-10 pr-10'}`}
            />
          </div>
          <LanguageSwitcher />
        </div>
      </div>

      <CategoryGrid selected={selectedCategory} onSelect={setSelectedCategory} />

      {/* Product Grid - Denser Layout */}
      <section className="px-2 py-1">
        <div className="flex justify-between items-center mb-1.5 px-1 pt-1">
          <h2 className="text-[10px] font-black uppercase tracking-widest text-gray-400">{t('recommended')}</h2>
          <button className="text-[9px] text-brand-primary font-bold uppercase tracking-tight">{t('seeAll')}</button>
        </div>
        <div className="grid grid-cols-2 landscape:grid-cols-4 md:grid-cols-4 gap-1">
          {isLoading ? (
            Array.from({ length: 8 }).map((_, idx) => (
              <ProductCard key={`skeleton-${idx}`} isLoading variant="grid" />
            ))
          ) : (
            itemsWithAds.map((item, idx) => {
              if ('isAd' in item) {
                return <AdBanner key={item.id} id={item.id} />;
              }
              return (
                <ProductCard 
                  key={item.id} 
                  product={item} 
                  onClick={() => onProductSelect(item)}
                  isFavorite={favorites.includes(item.id)}
                  onToggleFavorite={onToggleFavorite}
                  variant="grid"
                />
              );
            })
          )}
        </div>
      </section>
    </div>
  );
};
