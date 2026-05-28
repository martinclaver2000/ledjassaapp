import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Check, MapPin, Globe, MessageCircle, Clock, ChevronDown, Star, Calendar, Instagram, Facebook as FacebookIcon, Share2, LayoutGrid } from 'lucide-react';
import { YMaps, Map, Placemark } from '@pbe/react-yandex-maps';
import { useI18n } from '../lib/i18n';
import { ProductCard } from './ProductCard';
import { type User, type Product } from '../types';
import { getStoredUsers } from '../lib/storage';

interface SellerProfileViewProps {
  products: Product[];
  userId: string;
  onBack: () => void;
  onProductSelect: (p: any) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
}

export const SellerProfileView = ({ products, userId, onBack, onProductSelect, favorites, onToggleFavorite }: SellerProfileViewProps) => {
  const { t, locale } = useI18n();
  const [showHours, setShowHours] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  const seller = useMemo(() => getStoredUsers().find(u => u.id === userId), [userId]);
  const sellerProducts = useMemo(() => products.filter(p => p.sellerId === userId), [products, userId]);
  
  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'All') return sellerProducts;
    return sellerProducts.filter(p => p.category === selectedCategory);
  }, [sellerProducts, selectedCategory]);

  const sellerCategories = useMemo(() => {
    const cats = new Set(sellerProducts.map(p => p.category));
    return ['All', ...Array.from(cats)];
  }, [sellerProducts]);

  if (!seller) return null;

  const isRTL = locale === 'ar';
  // Use a hardcoded day name mapping to avoid locale issues with translations keys
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const currentDay = dayNames[new Date().getDay()];
  const todaySchedule = seller.openingHours?.[currentDay];
  const isCurrentlyOpen = todaySchedule && !todaySchedule.closed;

  return (
    <motion.div
      initial={{ x: isRTL ? '-100%' : '100%' }}
      animate={{ x: 0 }}
      exit={{ x: isRTL ? '-100%' : '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed inset-0 bg-white z-[120] overflow-y-auto flex flex-col pb-16"
    >
      {/* Dynamic Header */}
      <div className="relative h-48 shrink-0">
        <div className="absolute inset-0 bg-brand-dark overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/20 to-transparent" />
          {seller.isBusiness && seller.coverPhoto ? (
            <img src={seller.coverPhoto} className="w-full h-full object-cover opacity-60" alt="" />
          ) : (
             <div className="w-full h-full bg-gradient-to-br from-brand-primary/10 via-brand-dark/30 to-brand-dark/50" />
          )}
        </div>
        
        <button 
          onClick={onBack} 
          className="absolute top-6 left-6 w-10 h-10 bg-white/10 backdrop-blur-md rounded-none border border-white/20 text-white flex items-center justify-center z-10 hover:bg-white/20 transition-colors"
        >
          {isRTL ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
        </button>

        <div className="absolute -bottom-10 left-6 flex items-end gap-4">
          <div className="relative">
            <div className="w-24 h-24 bg-white p-1 rounded-none shadow-xl border border-gray-100 overflow-hidden">
              <img src={seller.avatar} className="w-full h-full object-cover " alt={seller.name} />
            </div>
            {seller.isVerified && (
              <div className="absolute -top-2 -right-2 w-8 h-8 bg-brand-primary text-white border-4 border-white rounded-full flex items-center justify-center shadow-lg">
                <Check size={16} strokeWidth={4} />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-14 px-6 space-y-8 flex-1 pb-10 text-left">
        {/* Header Info */}
        <div className="space-y-4">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-brand-dark uppercase tracking-tight">{seller.name}</h1>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <MapPin size={14} className="text-brand-primary" />
                <span className="text-[10px] font-bold uppercase tracking-widest">{seller.location}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="p-2 bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors border border-transparent active:scale-95">
                <Share2 size={18} />
              </button>
              <button className="px-5 py-2.5 bg-brand-primary text-white text-[11px] font-black uppercase tracking-[0.15em] shadow-lg shadow-brand-primary/20 active:scale-95 transition-transform">
                {t('chat')}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 items-center border-y border-gray-50 py-4">
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter mb-0.5">{t('rating')}</span>
              <div className="flex items-center gap-1.5 ">
                <Star size={14} className="fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-bold text-brand-dark">{seller.rating}</span>
                <span className="text-[10px] font-medium text-gray-400">({seller.reviewCount})</span>
              </div>
            </div>

            <div className="w-[1px] h-8 bg-gray-100" />

            <div className="flex flex-col">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter mb-0.5">{t('memberSince')}</span>
              <div className="flex items-center gap-1.5">
                <Calendar size={14} className="text-brand-primary" />
                <span className="text-sm font-bold text-brand-dark">{seller.memberSince}</span>
              </div>
            </div>

            <div className="w-[1px] h-8 bg-gray-100" />

            <div className="flex flex-col">
              <span className="text-[10px] font-black text-gray-400 uppercase tracking-tighter mb-0.5">{t('responseTime')}</span>
              <div className="flex items-center gap-1.5">
                <Clock size={14} className="text-brand-primary" />
                <span className="text-[10px] font-bold text-gray-700 tracking-tight">{seller.responseTime || t('typicalResponse')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Business-Specific Features */}
        {seller.isBusiness && (
          <div className="space-y-6">
            {/* Opening Hours */}
            {seller.openingHours && (
              <div className="space-y-3">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">{t('openingHours')}</h3>
                <div className="bg-white border border-gray-100 rounded-none overflow-hidden">
                  <button 
                    onClick={() => setShowHours(!showHours)}
                    className="w-full p-4 flex items-center justify-between group transition-colors hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 flex items-center justify-center transition-colors ${isCurrentlyOpen ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                        <Clock size={16} />
                      </div>
                      <p className={`text-xs font-bold uppercase tracking-tight ${isCurrentlyOpen ? 'text-green-600' : 'text-red-600'}`}>
                        {isCurrentlyOpen ? `Ouvert • Jusqu'à ${todaySchedule.closeAt}` : 'Fermé actuellement'}
                      </p>
                    </div>
                    <motion.div animate={{ rotate: showHours ? 180 : 0 }} className="text-gray-400 group-hover:text-brand-primary transition-colors">
                      <ChevronDown size={20} />
                    </motion.div>
                  </button>
                  <AnimatePresence>
                    {showHours && (
                      <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden border-t border-gray-50">
                        <div className="p-4 space-y-2 bg-gray-50/30">
                          {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => {
                            const schedule = seller.openingHours?.[day];
                            if (!schedule) return null;
                            return (
                              <div key={day} className={`flex justify-between items-center text-[11px] ${day === currentDay ? 'text-brand-primary font-black' : 'text-gray-500 font-medium'}`}>
                                <span className="uppercase tracking-widest">{t(`days.${day}`)}</span>
                                <span className="uppercase font-bold tracking-tighter">
                                  {schedule.closed ? t('closed') : `${schedule.openAt} - ${schedule.closeAt}`}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}

            {/* Description */}
            {seller.description && (
              <div className="space-y-3">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">{t('aboutBusiness')}</h3>
                <p className="text-xs text-gray-600 leading-relaxed font-medium bg-gray-50/50 p-4 border-l-2 border-brand-primary">
                  {seller.description}
                </p>
              </div>
            )}

            {/* Social Links */}
            {seller.socials && (
              <div className="space-y-3">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Social & Contact</h3>
                <div className="flex flex-wrap gap-2">
                  {seller.socials.website && (
                    <a href={seller.socials.website} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 border border-gray-100 bg-white hover:border-brand-primary transition-colors text-[10px] font-extrabold uppercase tracking-widest text-gray-600">
                      <Globe size={14} className="text-brand-primary" /> {t('visitWebsite')}
                    </a>
                  )}
                  {seller.socials.instagram && (
                    <a href={`https://instagram.com/${seller.socials.instagram}`} target="_blank" rel="noreferrer" className="w-10 h-10 flex items-center justify-center border border-gray-100 bg-white hover:border-brand-primary transition-colors text-pink-600">
                      <Instagram size={20} />
                    </a>
                  )}
                  {seller.socials.facebook && (
                    <a href={`https://facebook.com/${seller.socials.facebook}`} target="_blank" rel="noreferrer" className="w-10 h-10 flex items-center justify-center border border-gray-100 bg-white hover:border-brand-primary transition-colors text-blue-600">
                      <FacebookIcon size={20} />
                    </a>
                  )}
                  {seller.socials.whatsapp && (
                    <a href={`https://wa.me/${seller.socials.whatsapp}`} target="_blank" rel="noreferrer" className="w-10 h-10 flex items-center justify-center border border-gray-100 bg-white hover:border-brand-primary transition-colors text-green-500">
                      <MessageCircle size={20} />
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* Location Map */}
            {seller.coordinates && (
              <div className="space-y-3">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">{t('location')}</h3>
                <div className="bg-white border border-gray-100 rounded-none overflow-hidden">
                  <button 
                    onClick={() => setShowMap(!showMap)}
                    className="w-full p-4 flex items-center justify-between group transition-colors hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 flex items-center justify-center bg-brand-primary text-white">
                        <MapPin size={16} />
                      </div>
                      <p className="text-xs font-bold uppercase tracking-tight text-brand-dark">
                        {showMap ? t('hideMap') : t('showMap')}
                      </p>
                    </div>
                    <motion.div animate={{ rotate: showMap ? 180 : 0 }} className="text-gray-400 group-hover:text-brand-primary transition-colors">
                      <ChevronDown size={20} />
                    </motion.div>
                  </button>
                  <AnimatePresence>
                    {showMap && (
                      <motion.div 
                        initial={{ height: 0 }} 
                        animate={{ height: 'auto' }} 
                        exit={{ height: 0 }} 
                        className="overflow-hidden border-t border-gray-50"
                      >
                        <div className="p-4 bg-gray-50/50 space-y-3">
                          <div className="flex items-center gap-2">
                             <MapPin size={12} className="text-brand-primary" />
                             <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">{seller.location}</span>
                          </div>
                          <div className="h-48 bg-gray-100 grayscale hover:grayscale-0 transition-all duration-700 overflow-hidden relative group">
                            <YMaps>
                              <Map 
                                state={{ center: [seller.coordinates.lat, seller.coordinates.lng], zoom: 14 }} 
                                width="100%" 
                                height="100%"
                                options={{ suppressMapOpenBlock: true }}
                              >
                                <Placemark geometry={[seller.coordinates.lat, seller.coordinates.lng]} />
                              </Map>
                            </YMaps>
                            <div className="absolute inset-0 bg-brand-dark/10 pointer-events-none group-hover:bg-transparent transition-colors" />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Active Ads with Category Filter for Business */}
        <div className="space-y-6 pt-4 border-t border-gray-50">
          <div className="flex justify-between items-center bg-white sticky top-0 py-2 z-10">
            <div className="flex items-center gap-2">
              <LayoutGrid size={16} className="text-brand-primary" />
              <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-brand-dark">{t('activeAds')}</h2>
            </div>
            <span className="px-2 py-0.5 bg-brand-primary text-white text-[9px] font-black">{filteredProducts.length}</span>
          </div>

          {seller.isBusiness && sellerCategories.length > 2 && (
            <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar">
              <button 
                onClick={() => setSelectedCategory('All')}
                className={`px-4 py-1.5 whitespace-nowrap text-[9px] font-black uppercase tracking-widest transition-all ${selectedCategory === 'All' ? 'bg-brand-dark text-white' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}
              >
                {t('categories.All')}
              </button>
              {sellerCategories.filter(c => c !== 'All').map(cat => (
                <button 
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-1.5 whitespace-nowrap text-[9px] font-black uppercase tracking-widest transition-all ${selectedCategory === cat ? 'bg-brand-dark text-white' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}
                >
                  {t(`categories.${cat}`)}
                </button>
              ))}
            </div>
          )}
          
          <div className="grid grid-cols-2 gap-x-2 gap-y-4">
            {filteredProducts.map(product => (
              <ProductCard 
                key={product.id}
                product={product}
                onClick={() => onProductSelect(product)}
                isFavorite={favorites.includes(product.id)}
                onToggleFavorite={onToggleFavorite}
                variant="grid"
              />
            ))}
            {filteredProducts.length === 0 && (
              <div className="col-span-2 py-10 text-center">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{t('noAds')}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
