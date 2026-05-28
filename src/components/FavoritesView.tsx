import { useI18n } from '../lib/i18n';
import { ProductCard } from './ProductCard';
import { MOCK_PRODUCTS, type Product } from '../types';

interface FavoritesViewProps {
  products: Product[];
  favorites: string[];
  onProductSelect: (p: Product) => void;
  onToggleFavorite: (id: string) => void;
}

export const FavoritesView = ({ products, favorites, onProductSelect, onToggleFavorite }: FavoritesViewProps) => {
  const { t, locale } = useI18n();
  const favoriteProducts = products.filter(p => favorites.includes(p.id));
  const isRTL = locale === 'ar';

  return (
    <div className={`p-6 pb-16 ${isRTL ? 'text-right' : 'text-left'}`}>
      <h1 className="text-2xl font-bold mb-6 uppercase tracking-widest">{t('favorites')}</h1>
      
      {favoriteProducts.length > 0 ? (
        <div className="grid grid-cols-1 gap-3">
          {favoriteProducts.map(p => (
            <ProductCard 
              key={p.id} 
              product={p} 
              variant="list"
              onClick={() => onProductSelect(p)}
              isFavorite={true}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center opacity-30">
          <div className="w-20 h-20 bg-gray-100 flex items-center justify-center rounded-none mb-6">
            <span className="text-4xl text-gray-400">❤</span>
          </div>
          <h2 className="text-sm font-bold uppercase tracking-widest mb-2">{t('noFavorites')}</h2>
          <p className="text-xs font-medium max-w-[200px] leading-relaxed">{t('noFavoritesDesc')}</p>
        </div>
      )}
    </div>
  );
};
