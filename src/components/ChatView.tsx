import { useState, useRef, ChangeEvent } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Image, Send } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { type Product } from '../types';

interface ChatViewProps {
  recipient: string;
  product: Product;
  onBack: () => void;
}

export const ChatView = ({ recipient, product, onBack }: ChatViewProps) => {
  const { locale, t } = useI18n();
  const [messages, setMessages] = useState<{id: number, text?: string, image?: string, sender: string, time: string}[]>([
    { id: 1, text: t('greeting'), sender: 'me', time: '10:30' },
    { id: 2, text: t('reply'), sender: 'them', time: '10:32' },
  ]);
  const [inputText, setInputText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sendMessage = (text?: string, image?: string) => {
    if (!text?.trim() && !image) return;
    setMessages([...messages, { 
      id: Date.now(), 
      text, 
      image,
      sender: 'me', 
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    }]);
    setInputText('');
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        sendMessage(undefined, reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const isRTL = locale === 'ar';

  return (
    <motion.div 
      initial={{ x: isRTL ? '-100%' : '100%' }}
      animate={{ x: 0 }}
      exit={{ x: isRTL ? '-100%' : '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed inset-0 bg-white z-[110] flex flex-col pb-16"
    >
      <div className={`p-4 border-b border-gray-100 flex items-center gap-3 safe-p ${isRTL ? 'flex-row-reverse' : ''}`}>
        <button onClick={onBack} className={`p-2 ${isRTL ? '-mr-2 px-4' : '-ml-2'} text-brand-dark`}>
          {isRTL ? <ChevronRight size={24} /> : <ChevronLeft size={24} />}
        </button>
        <div className="w-12 h-12 rounded-lg bg-gray-100 border border-gray-100 overflow-hidden shrink-0">
          <img src={product.image} className="w-full h-full object-cover" alt={product.name} />
        </div>
        <div className={`flex-1 min-w-0 ${isRTL ? 'text-right' : 'text-left'}`}>
          <h3 className="text-[11px] font-bold uppercase tracking-tight text-brand-dark truncate">{product.name}</h3>
          <p className="text-[10px] text-brand-primary font-bold">{product.price.toLocaleString('fr-FR')} FCFA</p>
          <p className="text-[9px] text-gray-400 truncate tracking-wide">{recipient}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-1.5 bg-gray-50/30">
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.sender === 'me' ? (isRTL ? 'justify-start' : 'justify-end') : (isRTL ? 'justify-end' : 'justify-start')}`}>
            <div className={`max-w-[80%] p-3 text-xs ${
              msg.sender === 'me' 
                ? 'bg-brand-primary text-white font-medium rounded-2xl rounded-br-none' 
                : 'bg-gray-300 text-brand-dark rounded-2xl rounded-bl-none'
            }`}>
              {msg.image && (
                <img src={msg.image} className="max-w-full rounded-lg mb-1" alt="Sent" />
              )}
              {msg.text && <p className={isRTL ? 'text-right' : 'text-left'}>{msg.text}</p>}
              <p className={`text-[8px] mt-1 ${isRTL ? 'text-left' : 'text-right'} ${
                msg.sender === 'me' 
                  ? 'text-white/90 font-normal' 
                  : 'text-brand-dark/70 font-medium'
              }`}>
                {msg.time}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-gray-100 bg-white safe-pb">
        <div className={`flex gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="w-12 h-12 bg-gray-50 text-gray-400 flex items-center justify-center rounded-none active:scale-95 transition-transform"
          >
            <Image size={20} />
          </button>
          <input 
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage(inputText)}
            placeholder={t('writeMessage')}
            className={`flex-1 bg-gray-50 border-none rounded-none px-4 py-3 text-xs focus:ring-1 focus:ring-brand-primary/20 outline-none ${isRTL ? 'text-right' : 'text-left'}`}
          />
          <button 
            onClick={() => sendMessage(inputText)}
            className={`w-12 h-12 bg-brand-primary text-white flex items-center justify-center rounded-none active:scale-95 transition-transform ${isRTL ? 'rotate-180' : ''}`}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
