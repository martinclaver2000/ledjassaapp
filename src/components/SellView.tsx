import { useState, useMemo, useRef, useEffect, ChangeEvent } from 'react';
import { Camera, X, ChevronDown, Tag, AlertTriangle } from 'lucide-react';
import { YMaps, Map, Placemark, GeolocationControl } from '@pbe/react-yandex-maps';
import { useI18n } from '../lib/i18n';
import { LeDjassaLogo } from './Logo';
import { CATEGORIES, SUB_CATEGORY_SPECS, CAR_BRANDS_MODELS, getYearOptions, type Product } from '../types';

interface SellViewProps {
  onPostAd: (product: Product) => void;
  currentUser: any;
}

export const SellView = ({ onPostAd, currentUser }: SellViewProps) => {
  const { t, locale } = useI18n();
  const [formError, setFormError] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [specs, setSpecs] = useState<Record<string, string | number>>({});
  const [price, setPrice] = useState<string | number>('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState<[number, number]>([5.3484, -4.0305]); // Abidjan center
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedCategoryObj = useMemo(() => 
    CATEGORIES.find(c => c.name === category), 
  [category]);

  const currentSpecs = useMemo(() => {
    if (!subCategory) return null;
    const baseSpecs = SUB_CATEGORY_SPECS[subCategory] || [];
    
    if (subCategory === 'Cars') {
      return baseSpecs.map(field => {
        if (field.name === 'model') {
          const selectedBrand = specs['brand'] as string;
          return {
            ...field,
            options: selectedBrand ? (CAR_BRANDS_MODELS[selectedBrand] || []) : []
          };
        }
        return field;
      });
    }

    if (['Apartment', 'Villa', 'Commercial', 'Building'].includes(subCategory)) {
      const isRental = specs['type'] === 'rental';
      return baseSpecs.filter(field => {
        if (!isRental && ['rentalPeriod', 'securityDeposit', 'upfrontRent'].includes(field.name)) {
          return false;
        }
        return true;
      });
    }
    
    return baseSpecs;
  }, [subCategory, specs]);

  const handleCategoryChange = (val: string) => {
    setCategory(val);
    setSubCategory('');
    setSpecs({});
  };

  const handleSubCategoryChange = (val: string) => {
    setSubCategory(val);
    setSpecs({});
  };

  const setSpecValue = (name: string, value: string | number) => {
    setSpecs(prev => {
      const processedValue = (typeof value === 'number' && value < 0) ? 0 : value;
      const next = { ...prev, [name]: processedValue };
      if (name === 'brand' && subCategory === 'Cars') {
        const { model, ...rest } = next;
        return rest;
      }
      return next;
    });
  };

  // Auto location detection removed by user request

  const maxImages = (category === 'Vehicles' || category === 'Real Estate') ? 10 : 5;

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const remainingSlots = maxImages - images.length;
      const filesToProcess = Array.from(files).slice(0, remainingSlots);
      
      filesToProcess.forEach((file: File) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            setImages(prev => {
              if (prev.length >= maxImages) return prev;
              return [...prev, event.target!.result as string].slice(0, maxImages);
            });
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    setFormError('');
    if (!title.trim()) {
      setFormError(locale === 'fr' ? 'Veuillez saisir un titre' : 'Please enter a title');
      return;
    }
    if (!category) {
      setFormError(locale === 'fr' ? 'Veuillez sélectionner une catégorie' : 'Please select a category');
      return;
    }
    if (!price) {
      setFormError(locale === 'fr' ? 'Veuillez entrer un prix valide' : 'Please enter a valid price');
      return;
    }

    const newProduct: Product = {
      id: `ad_${Date.now()}`,
      name: title,
      category: category,
      price: Number(price) || 0,
      description: description,
      image: images[0] || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=600',
      images: images.length > 0 ? images : ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=600'],
      seller: currentUser?.name || 'Seller',
      sellerId: currentUser?.id || 'U1',
      sellerType: currentUser?.isBusiness ? 'Business' : 'Individual',
      location: currentUser?.location || 'Abidjan',
      coordinates: { lat: location[0], lng: location[1] },
      postedAt: locale === 'fr' ? "À l'instant" : "Just now",
      condition: (specs['condition'] as any) || 'New',
      viewCount: 0,
      rating: 5
    };

    onPostAd(newProduct);
  };

  const isRTL = locale === 'ar';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className={`p-6 pb-24 bg-white min-h-screen ${isRTL ? 'text-right' : 'text-left'}`}>
      <h1 className="text-2xl font-bold mb-6 text-brand-dark uppercase tracking-widest border-b-2 border-brand-primary w-fit pb-2">
        {t('add')}
      </h1>
      
      {formError && (
        <div className="mb-4 p-4 bg-red-50 border border-red-100 flex items-center gap-3 text-red-600 rounded-none animate-shake">
          <AlertTriangle size={18} />
          <p className="text-xs font-bold uppercase tracking-wide leading-tight">{formError}</p>
        </div>
      )}

      <div className="space-y-4">
        {/* Pictures Section */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-end">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">{t('photos')}</label>
            <span className={`text-[9px] font-black tracking-widest ${images.length === maxImages ? 'text-red-500' : 'text-brand-primary'}`}>
              {images.length}/{maxImages}
            </span>
          </div>
          <div className={`flex gap-3 overflow-x-auto no-scrollbar pb-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
            {images.length < maxImages && (
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-24 h-24 bg-gray-50 rounded-none flex flex-col items-center justify-center gap-2 text-gray-400 border-2 border-dashed border-gray-200 hover:border-brand-primary/30 transition-colors shrink-0"
              >
                <Camera size={24} />
                <span className="text-[9px] font-bold uppercase tracking-tighter">{t('addPhotos')}</span>
              </button>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              multiple 
              accept="image/*" 
              onChange={handleImageUpload} 
            />
            {images.map((img, index) => (
              <div key={index} className="relative w-24 h-24 bg-gray-150 border border-gray-100 shrink-0 group">
                <img src={img} className="w-full h-full object-cover" alt="" />
                {index === 0 && (
                  <div className="absolute top-0 left-0 right-0 bg-brand-primary/90 text-white text-[7px] font-black uppercase py-0.5 text-center tracking-widest">
                    {t('mainPhotoLabel')}
                  </div>
                )}
                <button 
                  onClick={() => removeImage(index)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white flex items-center justify-center rounded-full shadow-md z-10 scale-90 group-hover:scale-110 transition-transform"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            {images.length === 0 && (
              <div className="w-24 h-24 bg-gray-150 border border-gray-100 flex items-center justify-center shrink-0">
                <LeDjassaLogo size={32} className="text-gray-400 opacity-40" />
              </div>
            )}
          </div>
          {images.length === maxImages && (
            <p className="text-[9px] font-bold text-red-500 uppercase tracking-tight mt-1">
              {t('maxPhotosLimit').replace('{limit}', String(maxImages))}
            </p>
          )}
        </div>

        {/* Form Fields */}
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('title')}</label>
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="..."
              className="w-full border border-gray-200 px-4 py-3 text-sm font-medium focus:border-brand-primary outline-none bg-gray-50/20 transition-colors rounded-none" 
              dir={isRTL ? 'rtl' : 'ltr'}
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('category')}</label>
            <div className="relative">
              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full border border-gray-200 px-4 py-3 text-sm font-medium focus:border-brand-primary outline-none bg-gray-50/20 appearance-none transition-colors rounded-none"
                dir={isRTL ? 'rtl' : 'ltr'}
              >
                <option value="">{t('selectCategory')}</option>
                {CATEGORIES.slice(1).map(cat => (
                  <option key={cat.name} value={cat.name}>
                    {t(`categories.${cat.name}`) || cat.name}
                  </option>
                ))}
              </select>
              <div className={`absolute inset-y-0 ${isRTL ? 'left-4' : 'right-4'} flex items-center pointer-events-none text-gray-400`}>
                <ChevronDown size={18} />
              </div>
            </div>
          </div>

          {selectedCategoryObj?.subCategories && (
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-brand-primary uppercase tracking-widest">
                {t(`categories.${category}`) || category}
              </label>
              <div className="relative">
                <select
                  value={subCategory}
                  onChange={(e) => handleSubCategoryChange(e.target.value)}
                  className="w-full border border-gray-200 px-4 py-3 text-sm font-medium focus:border-brand-primary outline-none bg-gray-50/10 appearance-none transition-colors rounded-none"
                  dir={isRTL ? 'rtl' : 'ltr'}
                >
                  <option value="">{t('selectSubCategory') || 'Select...'}</option>
                  {selectedCategoryObj.subCategories.map(sub => (
                    <option key={sub} value={sub}>
                      {t(`subCategories.${sub}`) || sub}
                    </option>
                  ))}
                </select>
                <div className={`absolute inset-y-0 ${isRTL ? 'left-4' : 'right-4'} flex items-center pointer-events-none text-gray-400`}>
                  <ChevronDown size={18} />
                </div>
              </div>
            </div>
          )}

          {currentSpecs && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-brand-primary/[0.03] border border-brand-primary/10">
              {currentSpecs.map(field => (
                <div key={field.name} className="space-y-1">
                  <label className="text-[9px] font-black text-brand-dark/40 uppercase tracking-widest">{t(field.labelKey) || field.labelKey}</label>
                  <div className="relative">
                    {field.type === 'select' ? (
                      <>
                        <select
                          value={specs[field.name] || ''}
                          onChange={(e) => setSpecValue(field.name, e.target.value)}
                          className="w-full border border-gray-200 px-3 py-2 text-xs font-bold focus:border-brand-primary outline-none bg-white appearance-none transition-colors rounded-none"
                          dir={isRTL ? 'rtl' : 'ltr'}
                        >
                          <option value="">...</option>
                          {field.options?.map(opt => (
                            <option key={opt} value={opt}>
                              {t(opt) || opt}
                            </option>
                          ))}
                        </select>
                        <div className={`absolute inset-y-0 ${isRTL ? 'left-3' : 'right-3'} flex items-center pointer-events-none text-gray-300`}>
                          <ChevronDown size={14} />
                        </div>
                      </>
                    ) : (
                      <input 
                        type={field.type} 
                        value={specs[field.name] || ''}
                        onChange={(e) => {
                          const rawValue = e.target.value;
                          const val = field.type === 'number' 
                            ? (rawValue === '' ? '' : Math.max(0, Number(rawValue))) 
                            : rawValue;
                          setSpecValue(field.name, val);
                        }}
                        min={field.type === 'number' ? "0" : undefined}
                        placeholder="..."
                        className="w-full border border-gray-200 px-3 py-2 text-xs font-bold focus:border-brand-primary outline-none bg-white transition-colors rounded-none" 
                        dir={isRTL ? 'rtl' : 'ltr'}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('price')}</label>
            <div className="relative">
              <div className={`absolute inset-y-0 ${isRTL ? 'right-4' : 'left-4'} flex items-center pointer-events-none`}>
                 <Tag size={16} className="text-brand-primary" />
              </div>
              <input 
                type="number" 
                value={price}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '') {
                    setPrice('');
                  } else {
                    const numVal = Number(val);
                    setPrice(numVal < 0 ? 0 : numVal);
                  }
                }}
                min="0"
                placeholder="0"
                className={`w-full border border-gray-200 ${isRTL ? 'pr-12 pl-16' : 'pl-12 pr-16'} py-3 text-sm font-bold focus:border-brand-primary outline-none bg-gray-50/20 transition-all rounded-none`} 
              />
              <span className={`absolute inset-y-0 ${isRTL ? 'left-4' : 'right-4'} flex items-center text-[10px] font-black text-brand-primary uppercase`}>FCFA</span>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('description')}</label>
            <textarea 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder={t('descriptionPlaceholder')}
              className="w-full border border-gray-200 p-4 text-sm font-medium focus:border-brand-primary outline-none bg-gray-50/20 transition-colors resize-none rounded-none" 
              dir={isRTL ? 'rtl' : 'ltr'}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{t('locationOnMap')}</label>
            <div className="h-64 border border-gray-200 overflow-hidden bg-gray-100 relative rounded-none shadow-inner">
              <YMaps query={{ lang: locale === 'fr' ? 'fr_FR' : locale === 'en' ? 'en_US' : 'ru_RU' }}>
                <Map 
                  state={{ center: location, zoom: 14 }} 
                  width="100%" 
                  height="100%"
                  onClick={(e: any) => {
                    const newCoords = e.get('coords');
                    setLocation(newCoords);
                  }}
                >
                  <Placemark geometry={location} options={{ preset: 'islands#violetDotIconWithCaption' }} />
                  <GeolocationControl options={{ float: 'right' }} />
                </Map>
              </YMaps>
            </div>
          </div>
        </div>

        <button 
          onClick={handleSubmit}
          className="w-full py-5 bg-brand-primary text-white font-black rounded-none shadow-lg shadow-brand-primary/20 text-xs uppercase tracking-[0.2em] hover:bg-brand-dark transition-all active:scale-[0.95] mt-4"
        >
          {t('post')}
        </button>
      </div>
    </div>
  );
};
