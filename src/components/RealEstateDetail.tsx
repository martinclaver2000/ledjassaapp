import { Maximize2, Bed, Droplets, Zap, Shield, Key } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { type RealEstateDetails } from '../types';

export const RealEstateDetail = ({ details }: { details: RealEstateDetails }) => {
  const { t } = useI18n();
  
  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 bg-gray-50 border border-gray-100 flex items-center gap-3">
          <div className="w-8 h-8 rounded-none bg-white flex items-center justify-center text-brand-primary shadow-sm">
            <Maximize2 size={16} />
          </div>
          <div>
            <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">{t('surface')}</p>
            <p className="text-xs font-bold text-brand-dark">{details.surfaceArea} m²</p>
          </div>
        </div>
        
        {details.bedrooms !== undefined && (
          <div className="p-3 bg-gray-50 border border-gray-100 flex items-center gap-3">
            <div className="w-8 h-8 rounded-none bg-white flex items-center justify-center text-brand-primary shadow-sm">
              <Bed size={16} />
            </div>
            <div>
              <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">{t('rooms')}</p>
              <p className="text-xs font-bold text-brand-dark">{details.bedrooms + (details.livingRooms || 0)} {t('rooms')}</p>
            </div>
          </div>
        )}
      </div>

      {/* Transaction Info */}
      <div className="flex flex-wrap gap-2">
        <span className={`px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest ${details.type === 'Sale' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
          {details.type === 'Sale' ? t('sale') : t('rental')}
        </span>
        {details.rentalPeriod && (
          <span className="px-2.5 py-1 bg-gray-100 text-gray-600 text-[9px] font-bold uppercase tracking-widest">
            {t(details.rentalPeriod.toLowerCase())}
          </span>
        )}
        <span className="px-2.5 py-1 bg-brand-primary/10 text-brand-primary text-[9px] font-bold uppercase tracking-widest">
          {t(details.subCategory.toLowerCase())}
        </span>
      </div>

      {/* Detailed Amenities */}
      {(details.bedrooms !== undefined || details.bathrooms !== undefined || details.kitchens !== undefined) && (
        <div className="space-y-3">
          <h3 className="text-[9px] font-bold text-gray-400 uppercase tracking-[0.2em]">{t('details')}</h3>
          <div className="grid grid-cols-2 gap-x-8 gap-y-2">
            {details.bedrooms !== undefined && (
              <div className="flex justify-between items-center text-[11px] font-medium text-brand-dark pb-2 border-b border-gray-50 uppercase tracking-tighter">
                <span>{t('bedrooms')}</span>
                <span className="font-bold">{details.bedrooms}</span>
              </div>
            )}
            {details.livingRooms !== undefined && (
              <div className="flex justify-between items-center text-[11px] font-medium text-brand-dark pb-2 border-b border-gray-50 uppercase tracking-tighter">
                <span>Salons</span>
                <span className="font-bold">{details.livingRooms}</span>
              </div>
            )}
            {details.bathrooms !== undefined && (
              <div className="flex justify-between items-center text-[11px] font-medium text-brand-dark pb-2 border-b border-gray-50 uppercase tracking-tighter">
                <span>{t('bathrooms')}</span>
                <span className="font-bold">{details.bathrooms}</span>
              </div>
            )}
            {details.kitchens !== undefined && (
              <div className="flex justify-between items-center text-[11px] font-medium text-brand-dark pb-2 border-b border-gray-50 uppercase tracking-tighter">
                <span>Cuisines</span>
                <span className="font-bold">{details.kitchens}</span>
              </div>
            )}
            {details.floors !== undefined && (
              <div className="flex justify-between items-center text-[11px] font-medium text-brand-dark pb-2 border-b border-gray-50 uppercase tracking-tighter">
                <span>{details.subCategory === 'Villa' ? 'Type' : t('floors')}</span>
                <span className="font-bold">
                  {details.subCategory === 'Villa' ? (
                    details.floors === 0 ? 'Plain-pied' : 
                    details.floors === 1 ? 'Duplex' : 
                    details.floors === 2 ? 'Triplex' : `R+${details.floors}`
                  ) : (
                    details.floors === 0 ? 'RDC' : `R+${details.floors}`
                  )}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modern Amenities List */}
      {(details.hasPool || details.hasGarden || details.hasGenerator || details.hasElevator || details.hasPenthouse) && (
        <div className="space-y-3">
          <h3 className="text-[9px] font-bold text-gray-400 uppercase tracking-[0.2em]">{t('amenities')}</h3>
          <div className="grid grid-cols-1 gap-2">
            {details.hasPool && <div className="flex items-center gap-2 text-[10px] font-bold text-brand-dark uppercase tracking-wide"><div className="w-1.5 h-1.5 bg-brand-primary rounded-full" /> {t('pool')}</div>}
            {details.hasGarden && <div className="flex items-center gap-2 text-[10px] font-bold text-brand-dark uppercase tracking-wide"><div className="w-1.5 h-1.5 bg-brand-primary rounded-full" /> {t('garden')}</div>}
            {details.hasGenerator && <div className="flex items-center gap-2 text-[10px] font-bold text-brand-dark uppercase tracking-wide"><div className="w-1.5 h-1.5 bg-brand-primary rounded-full" /> {t('generator')}</div>}
            {details.hasElevator && <div className="flex items-center gap-2 text-[10px] font-bold text-brand-dark uppercase tracking-wide"><div className="w-1.5 h-1.5 bg-brand-primary rounded-full" /> {t('elevator')}</div>}
            {details.hasPenthouse && <div className="flex items-center gap-2 text-[10px] font-bold text-brand-dark uppercase tracking-wide"><div className="w-1.5 h-1.5 bg-brand-primary rounded-full" /> {t('penthouse')}</div>}
            {details.hasBalcony && <div className="flex items-center gap-2 text-[10px] font-bold text-brand-dark uppercase tracking-wide"><div className="w-1.5 h-1.5 bg-brand-primary rounded-full" /> {t('balcony')}</div>}
          </div>
        </div>
      )}
    </div>
  );
};
