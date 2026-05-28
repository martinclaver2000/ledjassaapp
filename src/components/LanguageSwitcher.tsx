import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { type Locale } from '../types';

export const LanguageSwitcher = () => {
  const { locale, setLocale } = useI18n();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 border border-gray-200 bg-white flex items-center gap-1 text-[10px] uppercase font-bold rounded-none"
      >
        <Globe size={14} /> {locale}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            className={`absolute top-full mt-1 bg-white border border-gray-200 z-[60] min-w-[100px] rounded-none shadow-xl ${locale === 'ar' ? 'left-0' : 'right-0'}`}
          >
            {(['en', 'fr', 'ar', 'ru', 'pt', 'es'] as Locale[]).map((l) => (
              <button 
                key={l}
                onClick={() => { setLocale(l); setIsOpen(false); }}
                className={`w-full px-4 py-3 text-[10px] font-bold uppercase hover:bg-gray-50 flex items-center gap-2 rounded-none transition-colors ${locale === l ? 'text-brand-primary' : 'text-gray-600'} ${locale === 'ar' ? 'flex-row-reverse text-right' : 'text-left'}`}
              >
                <div className={`w-1 h-1 rounded-full ${locale === l ? 'bg-brand-primary' : 'bg-transparent'}`} />
                {l === 'en' ? 'English' : 
                 l === 'fr' ? 'Français' : 
                 l === 'ar' ? 'العربية' : 
                 l === 'ru' ? 'Русский' : 
                 l === 'pt' ? 'Português' : 'Español'}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
