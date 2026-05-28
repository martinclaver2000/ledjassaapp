import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Share2, Search, Heart, MapPin, Eye, Clock, ChevronUp, ChevronDown, Check, Star, Gift, Copy, CheckCircle } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { ImageSlider } from './ImageSlider';
import { RealEstateDetail } from './RealEstateDetail';
import { MOCK_USERS, type Product } from '../types';

interface ProductDetailViewProps {
  product: Product;
  onBack: () => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onMessage: () => void;
  onProfileClick: (sellerId: string) => void;
}

export const ProductDetailView = ({ 
  product, 
  onBack, 
  isFavorite, 
  onToggleFavorite, 
  onMessage, 
  onProfileClick 
}: ProductDetailViewProps) => {
  const { locale, t } = useI18n();
  const [showMap, setShowMap] = useState(false);
  const [showCopySuccess, setShowCopySuccess] = useState(false);
  const isRealEstate = product.category === 'Real Estate';
  const seller = MOCK_USERS.find(u => u.id === product.sellerId);

  const mapCoords = product.coordinates || { lat: 5.33, lng: -3.98 };
  const yandexMapUrl = `https://yandex.com/map-widget/v1/?ll=${mapCoords.lng},${mapCoords.lat}&z=14&pt=${mapCoords.lng},${mapCoords.lat},pm2rdm`;
  
  const images = product.images && product.images.length > 0 ? product.images : [product.image].filter(Boolean) as string[];

  const isRTL = locale === 'ar';

  return (
    <motion.div 
      className="fixed inset-x-0 top-0 bottom-[64px] bg-white z-[100] overflow-y-auto"
      initial={{ opacity: 1, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
    >
      <div className="relative w-full aspect-square overflow-hidden bg-gray-150">
        <ImageSlider images={images} productName={product.name} />
        
        {/* Header Controls */}
        <div className="absolute top-0 inset-x-0 p-6 flex justify-between items-center safe-p z-30">
          <button onClick={onBack} className="p-2.5 bg-white/90 backdrop-blur rounded-none border border-gray-200 text-brand-dark shadow-sm active:scale-95 transition-transform">
            <X size={20} />
          </button>
          <div className="flex gap-4 items-center">
            <button className="text-white drop-shadow-md active:scale-90 transition-transform"><Share2 size={22} /></button>
            <button className="text-white drop-shadow-md active:scale-90 transition-transform"><Search size={22} /></button>
            <button 
              onClick={() => onToggleFavorite(product.id)}
              className={`drop-shadow-md active:scale-90 transition-all ${isFavorite ? 'text-red-500' : 'text-white'}`}
            >
              <Heart size={22} fill={isFavorite ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className={`flex items-center gap-2 text-[8px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 ${isRTL ? 'flex-row-reverse text-right' : ''}`}>
          <span>{product.category}</span>
          <span>•</span>
          <span>{product.postedAt}</span>
        </div>
        <h1 className={`text-lg font-bold leading-tight uppercase tracking-tight text-brand-dark ${isRTL ? 'text-right' : ''}`}>
          {product.name}
        </h1>
        <div className={`mt-2 ${isRTL ? 'text-right' : ''}`}>
          <div className={`flex items-baseline gap-2 flex-wrap ${isRTL ? 'flex-row-reverse' : ''}`}>
            <p className="text-2xl font-black text-brand-primary leading-none">
              {product.price.toLocaleString('fr-FR')} 
              <span className="text-[10px] font-medium opacity-60 ml-1">FCFA</span>
            </p>
            {product.oldPrice && (
              <p className="text-gray-400 line-through font-bold text-sm decoration-gray-300">
                {product.oldPrice.toLocaleString('fr-FR')} FCFA
              </p>
            )}
          </div>
          
          {product.oldPrice && (
            <div className={`mt-2 inline-flex items-center gap-1.5 px-2 py-1 bg-red-50 border border-red-100 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <span className="text-[9px] font-black uppercase text-red-600 tracking-wider">
                {t('priceDroppedBy')}{(product.oldPrice - product.price).toLocaleString('fr-FR')} FCFA
              </span>
              <div className="w-1 h-1 rounded-full bg-red-400" />
              <span className="text-[9px] font-black uppercase text-red-600 tracking-wider">
                -{Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)}%
              </span>
            </div>
          )}

          <div className={`flex items-center mt-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
            {isRealEstate && product.realEstateDetails?.rentalPeriod && (
              <span className="text-[10px] font-medium opacity-60 text-gray-400">
                / {t(product.realEstateDetails.rentalPeriod.toLowerCase())}
              </span>
            )}
            {isRealEstate && product.realEstateDetails?.type === 'Sale' && (
              <span className={`${isRTL ? 'mr-3' : 'ml-3'} px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold uppercase tracking-widest border border-green-200`}>
                {t('sale')}
              </span>
            )}
          </div>
        </div>
        
        {product.isHolidaySale && seller?.isBusiness && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6 p-4 bg-brand-dark rounded-none border-l-4 border-yellow-400 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-2 opacity-10">
              <Gift size={64} className="text-yellow-400" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-1">
                <Gift size={16} className="text-yellow-400" />
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white">
                  {t('holidaySpecialOffer')}
                </h3>
              </div>
              <p className="text-[10px] text-gray-300 mb-4 font-medium max-w-[80%]">
                {t('promoInstructions').replace('{percent}', String(product.promoDiscountPercent || 0))}
              </p>
              
              <div className="flex items-center gap-2">
                <div className="bg-white/10 backdrop-blur-md border border-white/20 px-3 py-2 flex items-center gap-3">
                  <span className="text-white text-xs font-black tracking-widest uppercase">
                    {t('useCode')} <span className="text-yellow-400 ml-1">{product.promoCode}</span>
                  </span>
                  <button 
                    onClick={() => {
                      if (product.promoCode) {
                        navigator.clipboard.writeText(product.promoCode);
                        setShowCopySuccess(true);
                        setTimeout(() => setShowCopySuccess(false), 2000);
                      }
                    }}
                    className="text-white/60 hover:text-white transition-colors"
                  >
                    {showCopySuccess ? <CheckCircle size={14} className="text-green-400" /> : <Copy size={14} />}
                  </button>
                </div>
                {showCopySuccess && (
                  <motion.span 
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-[9px] font-bold text-green-400 uppercase tracking-widest"
                  >
                    {t('copySuccess')}
                  </motion.span>
                )}
              </div>
            </div>
          </motion.div>
        )}

        <div className={`flex items-center gap-4 mt-6 py-3 border-y border-gray-100 text-[8px] font-bold text-gray-500 uppercase tracking-tight overflow-x-auto no-scrollbar ${isRTL ? 'flex-row-reverse' : ''}`}>
          <div className="flex items-center gap-1 shrink-0"><MapPin size={12} className="text-brand-primary" /> {product.location}</div>
          <div className="flex items-center gap-1 shrink-0"><Eye size={12} className="text-brand-primary" /> {product.viewCount} {t('views')}</div>
          {product.condition && !isRealEstate && <div className="flex items-center gap-1 shrink-0"><Clock size={12} className="text-brand-primary" /> {t(product.condition.toLowerCase())}</div>}
        </div>

        <div className="mt-8">
          <h3 className={`font-bold mb-2 text-[10px] uppercase tracking-widest text-gray-400 ${isRTL ? 'text-right' : ''}`}>Description</h3>
          <p className={`text-xs text-brand-dark leading-relaxed font-medium mb-6 ${isRTL ? 'text-right' : ''}`}>
            {product.description}
          </p>

          {isRealEstate && product.realEstateDetails && (
            <RealEstateDetail details={product.realEstateDetails} />
          )}

          {/* Map Link / Dropdown */}
          <div className="mt-6 border-t border-gray-100 pt-6">
            <button 
              onClick={() => setShowMap(!showMap)}
              className={`flex items-center justify-between w-full py-2 group ${isRTL ? 'flex-row-reverse' : ''}`}
            >
              <div className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <MapPin size={16} className="text-brand-primary" />
                <span className="text-xs font-bold uppercase tracking-widest text-brand-dark group-hover:text-brand-primary transition-colors">
                  {showMap ? t('hideMap') : t('showMap')}
                </span>
              </div>
              {showMap ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
            </button>
            
            <AnimatePresence>
              {showMap && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden mt-4"
                >
                  <div className="w-full aspect-video border border-gray-100 bg-gray-50 overflow-hidden relative">
                    <iframe 
                      src={yandexMapUrl} 
                      width="100%" 
                      height="100%" 
                      frameBorder="0"
                      allowFullScreen={true}
                      className="absolute inset-0"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className={`mt-8 p-4 bg-gray-50 rounded-none border border-gray-100 flex items-center gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <div className="w-12 h-12 bg-white rounded-none flex items-center justify-center font-bold border border-gray-200 overflow-hidden shrink-0">
            {seller?.avatar || seller?.logo ? (
              <img src={seller.avatar || seller.logo} alt={seller.name} className="w-full h-full object-cover" />
            ) : (
              <div className="text-gray-400 text-lg font-bold uppercase">{product.seller[0]}</div>
            )}
          </div>
          <div className={`flex-1 min-w-0 ${isRTL ? 'text-right' : ''}`}>
            <div className={`flex items-center gap-1.5 mb-0.5 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <h4 className="font-bold text-xs uppercase tracking-tight truncate">{product.seller}</h4>
              {seller?.isVerified && (
                <div className="bg-brand-primary rounded-full p-0.5">
                  <Check size={8} strokeWidth={4} className="text-white" />
                </div>
              )}
            </div>
            <div className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    size={8} 
                    className={i < Math.floor(product.rating) ? "fill-brand-primary text-brand-primary" : "text-gray-300"} 
                  />
                ))}
              </div>
              <span className="text-[9px] text-gray-400 font-bold uppercase">
                {product.rating} ({seller?.reviewCount || 0})
              </span>
            </div>
          </div>
          <button 
            onClick={() => onProfileClick(product.sellerId)}
            className={`${isRTL ? 'mr-auto' : 'ml-auto'} text-[9px] font-bold text-brand-primary px-3 py-2 border border-brand-primary/30 hover:bg-brand-primary/5 rounded-none uppercase tracking-tighter`}
          >
            {t('profile')}
          </button>
        </div>
      </div>

      <div className="sticky bottom-0 bg-white border-t border-gray-100 p-4 flex flex-col gap-2 safe-p">
        <div className={`flex gap-2 w-full ${isRTL ? 'flex-row-reverse' : ''}`}>
          <button 
            onClick={onMessage}
            className="flex-1 py-4 bg-brand-dark text-white font-bold rounded-none text-xs uppercase tracking-widest active:scale-95 transition-all"
          >
            {t('chat')}
          </button>
          <button 
            onClick={() => {
              const phone = product.sellerPhone || "+2250700000000";
              window.location.href = `tel:${phone.replace(/\s+/g, '')}`;
            }}
            className="flex-1 py-4 bg-brand-primary text-white font-bold rounded-none text-xs uppercase tracking-widest active:scale-95 transition-all"
          >
            {t('call')}
          </button>
        </div>
        <button 
          onClick={() => {
            const phone = product.sellerPhone || "+2250700000000";
            const cleanPhone = phone.replace(/\D/g, '');
            const message = `Hi, i just saw you ad "${product.name}" and i'm interesting about it - ${window.location.origin}/?product=${product.id}`;
            window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`, '_blank');
          }}
          className="w-full py-4 bg-[#25D366] text-white font-bold rounded-none text-xs uppercase tracking-widest active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          {t('whatsapp')}
        </button>
      </div>
    </motion.div>
  );
};
