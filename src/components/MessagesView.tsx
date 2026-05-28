import { useI18n } from '../lib/i18n';
import { MOCK_PRODUCTS, type Product } from '../types';

interface MessagesViewProps {
  products: Product[];
  onChatSelect: (product: Product) => void;
  unreadChatIds: string[];
}

export const MessagesView = ({ products, onChatSelect, unreadChatIds }: MessagesViewProps) => {
  const { locale, t } = useI18n();
  const isRTL = locale === 'ar';
  
  return (
    <div className={`p-6 pb-16 ${isRTL ? 'text-right' : 'text-left'}`}>
      <h1 className="text-2xl font-bold mb-6 uppercase tracking-widest">{t('messages')}</h1>
      <div className="space-y-4">
        {products.slice(0, 3).map(p => {
          const isUnread = unreadChatIds.includes(p.id);
          return (
            <div 
              key={p.id} 
              onClick={() => onChatSelect(p)}
              className={`flex gap-4 p-4 bg-white rounded-none border transition-colors cursor-pointer active:bg-gray-50 ${
                isUnread ? 'border-brand-primary/30 ring-1 ring-brand-primary/5 shadow-sm' : 'border-gray-100'
              } ${isRTL ? 'flex-row-reverse' : ''}`}
            >
              <div className="relative w-14 h-14 bg-gray-50 rounded-none overflow-hidden border border-gray-100 shrink-0">
                <img src={p.image} className="w-full h-full object-cover" alt={p.name} />
                {isUnread && (
                  <div className={`absolute top-0 w-3 h-3 bg-brand-primary border-2 border-white rounded-full -translate-y-1/3 ${isRTL ? 'left-0 -translate-x-1/3' : 'right-0 translate-x-1/3'}`} />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className={`flex justify-between items-start ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <h4 className={`text-sm truncate font-bold ${isUnread ? 'text-brand-dark' : 'text-gray-700'}`}>{p.seller}</h4>
                  <span className={`text-[10px] ${isUnread ? 'text-brand-primary font-bold' : 'text-gray-400'}`}>10:45 AM</span>
                </div>
                <p className={`text-xs mt-1 truncate ${isRTL ? 'text-right' : 'text-left'} ${isUnread ? 'text-brand-dark font-medium' : 'text-gray-500'}`}>
                  {isUnread ? (isRTL ? 'رسالة جديدة: ' : 'Nouveau message: ') : ''}Is the {p.name} still available?
                </p>
                <div className={`flex justify-between items-center mt-1 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <p className="text-[10px] font-bold text-brand-primary">{p.price.toLocaleString()} FCFA</p>
                  {isUnread && (
                    <span className="bg-brand-primary text-white text-[8px] font-bold px-1.5 py-0.5 uppercase tracking-tighter">New</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
