import { motion } from 'motion/react';
import { Heart, MapPin, Check } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { ProductImage } from './ProductImage';
import { MOCK_USERS, type Product } from '../types';

interface ProductCardProps {
  key?: string | number;
  product?: Product;
  onClick?: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
  variant?: 'grid' | 'list';
  isLoading?: boolean;
}

export const ProductCard = ({ 
  product, 
  onClick, 
  isFavorite, 
  onToggleFavorite, 
  variant = 'grid',
  isLoading = false
}: ProductCardProps) => {
  const { t } = useI18n();
  
  if (isLoading) {
    if (variant === 'grid') {
      return (
        <div className="bg-white rounded-none overflow-hidden border border-gray-100 flex flex-col h-full animate-pulse shadow-none">
          <div className="relative w-full pb-[100%] bg-gray-300 shrink-0" />
          <div className="p-2 flex flex-col flex-1 gap-2">
            <div className="h-3 bg-gray-300 rounded-none w-3/4" />
            <div className="h-4 bg-gray-300 rounded-none w-1/2" />
            <div className="mt-auto pt-1 flex flex-col gap-1 border-t border-gray-100">
              <div className="h-2 bg-gray-200 rounded-none w-2/3" />
              <div className="h-2 bg-gray-200 rounded-none w-1/3" />
            </div>
          </div>
        </div>
      );
    }
    return (
      <div className="bg-white rounded-none overflow-hidden border border-gray-100 flex flex-row h-32 animate-pulse shadow-none">
        <div className="relative w-32 h-full bg-gray-300 shrink-0 border-r border-gray-100" />
        <div className="p-2.5 flex flex-col flex-1 justify-between">
          <div className="space-y-2">
            <div className="h-3 bg-gray-300 rounded-none w-3/4" />
            <div className="h-4 bg-gray-300 rounded-none w-1/2" />
          </div>
          <div className="flex items-end justify-between">
            <div className="space-y-1 flex-1">
              <div className="h-2 bg-gray-200 rounded-none w-20" />
              <div className="h-2 bg-gray-200 rounded-none w-24" />
            </div>
            <div className="h-3 bg-gray-200 rounded-none w-10" />
          </div>
        </div>
      </div>
    );
  }

  if (!product || !onClick || isFavorite === undefined || !onToggleFavorite) return null;

  const seller = MOCK_USERS.find(u => u.id === product.sellerId);
  const discount = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;
  
  if (variant === 'grid') {
    return (
      <motion.div
        layoutId={`card-grid-${product.id}`}
        onClick={onClick}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        whileTap={{ scale: 0.98 }}
        className="bg-white rounded-none overflow-hidden border border-gray-100 flex flex-col h-full shadow-none group"
      >
        <div className="relative w-full pb-[100%] overflow-hidden bg-gray-150 shrink-0">
          <ProductImage 
            product={product}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          {product.isUrgent && (
            <div className="absolute top-2 left-2 bg-yellow-400 text-brand-dark px-1.5 py-0.5 rounded-none text-[8px] font-bold uppercase shadow-sm z-10">
              {t('urgent')}
            </div>
          )}
          {discount > 0 && (
            <div className={`absolute top-2 left-2 bg-red-500 text-white px-1.5 py-0.5 rounded-none text-[8px] font-bold uppercase shadow-sm z-10 ${product.isUrgent ? 'mt-4' : ''}`}>
              -{discount}%
            </div>
          )}
          {product.isHolidaySale && seller?.isBusiness && (
            <div className={`absolute top-2 right-10 bg-brand-dark text-white px-1.5 py-0.5 rounded-none text-[8px] font-bold uppercase shadow-sm z-10 flex items-center gap-1`}>
              <span className="text-[6px] text-yellow-400 animate-pulse">★</span>
              {t('promo')}
            </div>
          )}
          <button 
            onClick={(e) => { e.stopPropagation(); onToggleFavorite(product.id); }}
            className={`absolute top-2 right-2 w-7 h-7 bg-white rounded-full flex items-center justify-center transition-colors shadow-md z-10 ${isFavorite ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}
          >
            <Heart size={12} fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
        </div>
        <div className="p-2 flex flex-col flex-1 gap-1">
          <div className="h-7 overflow-hidden">
            <h3 className="text-[10px] font-bold line-clamp-2 leading-tight text-gray-800 uppercase tracking-tight">
              {product.name}
            </h3>
          </div>
          
          <div className="flex flex-col">
            {product.oldPrice && (
              <span className="text-[8px] text-gray-400 line-through decoration-gray-300 font-bold mb-0.5 leading-none">
                {product.oldPrice.toLocaleString('fr-FR')} FCFA
              </span>
            )}
            <p className="text-brand-primary font-black text-[12px] leading-tight flex items-center flex-wrap gap-1">
              <span>{product.price.toLocaleString('fr-FR')}</span>
              <span className="text-[8px] font-medium uppercase opacity-60">FCFA</span>
              {product.category === 'Real Estate' && product.realEstateDetails?.rentalPeriod && (
                <span className="text-[8px] font-medium text-gray-400">
                  / {t(product.realEstateDetails.rentalPeriod.toLowerCase())}
                </span>
              )}
              {product.category === 'Real Estate' && product.realEstateDetails?.type === 'Sale' && (
                <span className="px-1 py-0.5 bg-green-50 text-green-600 text-[6px] font-bold uppercase border border-green-100">
                  {t('sale')}
                </span>
              )}
            </p>
          </div>
          
          <div className="mt-auto pt-1 flex flex-col gap-0.5 border-t border-gray-50">
            <p className="text-[8px] text-gray-400 font-bold uppercase tracking-tighter truncate flex items-center gap-0.5">
              <MapPin size={7} /> {product.location}
            </p>
            <p className="text-[7px] text-gray-300 font-medium">
              {product.postedAt}
            </p>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      layoutId={`card-list-${product.id}`}
      onClick={onClick}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      whileTap={{ scale: 0.98 }}
      className="bg-white rounded-none overflow-hidden border border-gray-100 flex flex-row h-28 shadow-none group"
    >
      <div className="relative w-28 h-full overflow-hidden bg-gray-150 shrink-0 border-r border-gray-50">
        <ProductImage 
          product={product}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {product.isUrgent && (
          <div className="absolute top-1.5 left-1.5 bg-yellow-400 text-brand-dark px-1.5 py-0.5 rounded-none text-[7px] font-bold uppercase shadow-sm z-10">
            {t('urgent')}
          </div>
        )}
        {discount > 0 && (
          <div className="absolute top-1.5 left-1.5 bg-red-500 text-white px-1.5 py-0.5 rounded-none text-[7px] font-bold uppercase shadow-sm z-10 flex items-center gap-0.5 mt-4">
            -{discount}%
          </div>
        )}
        {product.isHolidaySale && seller?.isBusiness && (
          <div className="absolute top-1.5 right-10 bg-brand-dark text-white px-1.5 py-0.5 rounded-none text-[7px] font-bold uppercase shadow-sm z-10 flex items-center gap-1">
            <span className="text-[5px] text-yellow-400 animate-pulse">★</span>
            {t('promo')}
          </div>
        )}
        <div className="absolute bottom-1.5 left-1.5 bg-white/90 backdrop-blur-sm text-[7px] font-black uppercase text-brand-dark px-1.5 py-0.5 border border-gray-100 shadow-sm z-10">
          {product.condition === 'New' ? t('new') : t('used')}
        </div>
      </div>
      <div className="p-2 flex flex-col flex-1 justify-between bg-white relative">
        <button 
          onClick={(e) => { e.stopPropagation(); onToggleFavorite(product.id); }}
          className={`absolute top-2 right-2 w-7 h-7 bg-white rounded-full flex items-center justify-center transition-all shadow-md z-10 border border-gray-50 ${isFavorite ? 'text-red-500' : 'text-gray-300 hover:text-red-500'}`}
        >
          <Heart size={12} fill={isFavorite ? 'currentColor' : 'none'} strokeWidth={isFavorite ? 0 : 2} />
        </button>

        <div className="pr-8">
          <h3 className="text-[10px] font-bold line-clamp-2 leading-tight text-gray-800 uppercase tracking-tight mb-1">
            {product.name}
          </h3>
          <div className="flex flex-col">
            {product.oldPrice && (
              <span className="text-[8px] text-gray-400 line-through decoration-gray-300 font-bold mb-0.5">
                {product.oldPrice.toLocaleString('fr-FR')} FCFA
              </span>
            )}
            <p className="text-brand-primary font-black text-[13px] leading-none flex items-center flex-wrap gap-1">
              <span>{product.price.toLocaleString('fr-FR')}</span>
              <span className="text-[8px] font-medium uppercase opacity-60">FCFA</span>
              {product.category === 'Real Estate' && product.realEstateDetails?.rentalPeriod && (
                <span className="text-[8px] font-medium text-gray-400 uppercase">
                  / {t(product.realEstateDetails.rentalPeriod.toLowerCase())}
                </span>
              )}
            </p>
          </div>
        </div>
        
        <div className="flex items-end justify-between border-t border-gray-50 pt-1.5">
          <div className="space-y-0.5 text-[8px] leading-tight flex-1 min-w-0">
            <div className="flex items-center gap-1">
              <p className="text-gray-500 font-bold uppercase truncate max-w-[80px]">{product.seller}</p>
              {seller?.isVerified && (
                <div className="bg-brand-primary text-white p-0.5 rounded-full shadow-sm shrink-0">
                  <Check size={5} strokeWidth={4} />
                </div>
              )}
            </div>
            <p className="text-gray-400 font-bold uppercase tracking-tighter flex items-center gap-0.5 truncate">
              <MapPin size={7} className="text-brand-primary" /> {product.location}
            </p>
          </div>
          <div className="text-[7px] text-gray-300 font-medium tracking-tight">
            {product.postedAt}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
