import { useState, cloneElement, ReactElement } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, Tag, Bell, HelpCircle, ChevronRight, ChevronLeft } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { type Locale } from '../types';

export const NotificationsViewContent = ({ 
  isGuest = false, 
  notifications: externalNotifications,
  onNotificationClick: externalOnNotificationClick
}: { 
  isGuest?: boolean,
  notifications?: any[],
  onNotificationClick?: (notif: any) => void
}) => {
  const { locale, t } = useI18n();
  const [selectedNotification, setSelectedNotification] = useState<any | null>(null);
  
  const [internalNotifications, setInternalNotifications] = useState([
    { id: '1', title: 'Offre reçue', desc: 'Vous avez reçu une offre de 12 000 FCFA pour votre annonce "iPhone 13 Pro". L\'acheteur attend votre réponse.', time: 'Il y a 2 min', unread: true, icon: <Tag size={24} className="text-brand-primary" />, isUserSpecific: true },
    { id: '2', title: 'Nouvelle annonce', desc: 'Un nouvel article correspond à votre alerte "PlayStation 5" à Douala. Ne ratez pas cette occasion !', time: 'Il y a 1h', unread: true, icon: <Bell size={24} className="text-yellow-500" />, isUserSpecific: true },
    { id: '3', title: 'Bienvenue chez nous !', desc: 'Merci d\'avoir rejoint la plus grande communauté de vente au Cameroun. Complétez votre profil pour vendre plus vite.', time: 'Hier', unread: false, icon: <HelpCircle size={24} className="text-green-500" />, isUserSpecific: false }
  ]);

  const notifications = externalNotifications || internalNotifications;
  const onNotificationClick = externalOnNotificationClick || ((notif: any) => {
    setInternalNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, unread: false } : n));
    setSelectedNotification(notif);
  });

  const filteredNotifications = isGuest 
    ? notifications.filter(n => !n.isUserSpecific)
    : notifications;

  const handleItemClick = (notif: any) => {
    onNotificationClick(notif);
    setSelectedNotification(notif);
  };

  const isRTL = locale === 'ar';

  return (
    <div className="space-y-1">
      {selectedNotification ? (
        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
          <div className="p-8 bg-gray-50/50 border border-gray-100 text-center">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-gray-100">
              {selectedNotification.icon}
            </div>
            <h2 className="text-sm font-bold text-brand-dark uppercase tracking-[0.2em]">{selectedNotification.title}</h2>
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tight mt-2 block">{selectedNotification.time}</span>
          </div>
          <div className="p-6">
            <p className="text-xs leading-relaxed text-gray-600 font-medium">{selectedNotification.desc}</p>
            <button onClick={() => setSelectedNotification(null)} className="mt-10 w-full py-4 bg-brand-dark text-white text-[10px] font-bold uppercase tracking-widest active:bg-brand-primary transition-colors">{t('back')}</button>
          </div>
        </motion.div>
      ) : filteredNotifications.length > 0 ? (
        filteredNotifications.map((notif) => (
          <button key={notif.id} onClick={() => handleItemClick(notif)} className={`w-full p-5 flex justify-between items-start border border-gray-100 mb-2 text-left transition-all active:bg-gray-100 ${notif.unread ? 'bg-white' : 'bg-gray-50/50 opacity-70'}`}>
            <div className={`flex gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <div className={`w-10 h-10 rounded-none flex items-center justify-center shrink-0 ${notif.unread ? 'bg-brand-primary/5' : 'bg-gray-100'}`}>
                {cloneElement(notif.icon as ReactElement, { size: 18 })}
              </div>
              <div className={`flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                <h4 className={`text-[10px] uppercase tracking-widest ${notif.unread ? 'font-bold text-brand-dark' : 'text-gray-500 font-medium'}`}>{notif.title}</h4>
                <p className="text-[11px] text-gray-500 mt-1 font-medium leading-tight line-clamp-1">{notif.desc}</p>
                <span className="text-[9px] text-gray-400 mt-2 block font-bold uppercase tracking-tighter">{notif.time}</span>
              </div>
            </div>
            {notif.unread && <div className={`w-1.5 h-1.5 bg-brand-primary rounded-full mt-1.5 shrink-0 ${isRTL ? 'mr-4' : 'ml-4'}`} />}
            {!notif.unread && <ChevronRight size={14} className={`text-gray-300 mt-1.5 ${isRTL ? 'mr-4 rotate-180' : 'ml-4'}`} />}
          </button>
        ))
      ) : (
        <div className="flex flex-col items-center justify-center p-8 text-center opacity-20 py-20">
          <Bell size={64} className="mb-4 text-gray-300" strokeWidth={1} />
          <p className="text-sm font-medium uppercase tracking-[0.2em]">{t('empty') || 'Coming Soon'}</p>
        </div>
      )}
    </div>
  );
};

export const SettingsViewContent = ({ isGuest = false }: { isGuest?: boolean }) => {
  const { locale, setLocale, t } = useI18n();
  const [isLangExpanded, setIsLangExpanded] = useState(false);
  const [privacySettings, setPrivacySettings] = useState({
    showPhone: true,
    acceptMessages: true,
    contactWhatsapp: true
  });
  const isRTL = locale === 'ar';

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <h4 className="text-[9px] font-bold text-gray-400 uppercase tracking-[0.2em] px-1">{t('globe')}</h4>
        <div className="bg-white border border-gray-100 rounded-none overflow-hidden">
          <button onClick={() => setIsLangExpanded(!isLangExpanded)} className="w-full p-5 flex justify-between items-center text-xs font-bold uppercase tracking-widest text-gray-700 active:bg-gray-50">
            <span>{{ fr: 'Français', en: 'English', ar: 'العربية', ru: 'Русский', pt: 'Português', es: 'Español' }[locale] || 'Language'}</span>
            <ChevronDown size={14} className={`transition-transform ${isLangExpanded ? 'rotate-180' : ''}`} />
          </button>
          <AnimatePresence>
            {isLangExpanded && (
              <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden bg-gray-50/50">
                {[ { id: 'fr', label: 'Français' }, { id: 'en', label: 'English' }, { id: 'ar', label: 'العربية' }, { id: 'ru', label: 'Русский' }, { id: 'pt', label: 'Português' }, { id: 'es', label: 'Español' } ].map(lang => (
                  <button key={lang.id} onClick={() => { setLocale(lang.id as Locale); setIsLangExpanded(false); }} className={`w-full p-4 flex justify-between items-center text-[10px] font-bold uppercase tracking-widest transition-colors ${locale === lang.id ? 'text-brand-primary' : 'text-gray-500 active:text-brand-primary'}`}>
                    <span className={isRTL ? 'mr-4' : 'ml-4'}>{lang.label}</span>
                    {locale === lang.id && <div className={`w-1 h-1 bg-brand-primary rounded-full ${isRTL ? 'ml-4' : 'mr-4'}`} />}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      {!isGuest && (
        <>
          <div className="space-y-3">
            <h4 className="text-[9px] font-bold text-gray-400 uppercase tracking-[0.2em] px-1">{t('privacy')}</h4>
            <div className="bg-white border border-gray-100 rounded-none overflow-hidden divide-y divide-gray-50">
              {[ { id: 'showPhone', label: t('showPhone'), key: 'showPhone' }, { id: 'acceptMessages', label: t('acceptMessages'), key: 'acceptMessages' }, { id: 'contactWhatsapp', label: t('contactWhatsapp'), key: 'contactWhatsapp' } ].map((setting) => (
                <div key={setting.id} className="flex items-center justify-between p-5">
                  <span className="text-[11px] font-bold uppercase tracking-tight text-gray-700">{setting.label}</span>
                  <button onClick={() => setPrivacySettings(prev => ({ ...prev, [setting.key]: !prev[setting.key as keyof typeof prev] }))} className={`w-10 h-5 rounded-full relative transition-colors ${privacySettings[setting.key as keyof typeof privacySettings] ? 'bg-brand-primary' : 'bg-gray-200'}`}>
                    <motion.div className="w-3.5 h-3.5 bg-white rounded-full absolute top-0.5" animate={{ x: privacySettings[setting.key as keyof typeof privacySettings] ? 22 : 4 }} transition={{ type: "spring", stiffness: 500, damping: 30 }} />
                  </button>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <h4 className="text-[9px] font-bold text-gray-400 uppercase tracking-[0.2em] px-1">{t('profile')}</h4>
            <div className="bg-white border border-gray-100 rounded-none overflow-hidden">
              <button className="w-full p-5 text-left text-xs text-gray-700 font-bold uppercase tracking-widest active:bg-gray-50">{t('editInfo')}</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export const GuestNotificationsView = ({ onBack }: { onBack: () => void }) => {
  const { locale, t } = useI18n();
  const isRTL = locale === 'ar';
  return (
    <motion.div initial={{ opacity: 0, x: isRTL ? '-100%' : '100%' }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: isRTL ? '-100%' : '100%' }} className="fixed inset-0 bg-white z-[2100] flex flex-col pb-16">
      <div className={`p-4 border-b border-gray-100 flex items-center gap-3 safe-p ${isRTL ? 'flex-row-reverse' : ''}`}>
        <button onClick={onBack} className={`p-2 ${isRTL ? '-mr-2 px-4' : '-ml-2'} text-brand-dark`}>{isRTL ? <ChevronRight size={24} /> : <ChevronLeft size={24} />}</button>
        <div className={`flex-1 flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}><Bell size={20} className="text-brand-primary" /><h3 className="text-sm font-bold uppercase tracking-widest text-brand-dark">{t('notifications')}</h3></div>
      </div>
      <div className="flex-1 overflow-y-auto p-6 bg-gray-50/10"><NotificationsViewContent isGuest={true} /></div>
    </motion.div>
  );
};

export const BlankPageView = ({ title, onBack, icon: Icon }: { title: string, onBack: () => void, icon: any }) => {
  const { locale, t } = useI18n();
  const isRTL = locale === 'ar';
  return (
    <motion.div initial={{ opacity: 0, x: isRTL ? '-100%' : '100%' }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: isRTL ? '-100%' : '100%' }} className="fixed inset-0 bg-white z-[2100] flex flex-col pb-16">
      <div className={`p-4 border-b border-gray-100 flex items-center gap-3 safe-p ${isRTL ? 'flex-row-reverse' : ''}`}>
        <button onClick={onBack} className={`p-2 ${isRTL ? '-mr-2 px-4' : '-ml-2'} text-brand-dark`}>{isRTL ? <ChevronRight size={24} /> : <ChevronLeft size={24} />}</button>
        <div className={`flex-1 flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}><Icon size={20} className="text-brand-primary" /><h3 className="text-sm font-bold uppercase tracking-widest text-brand-dark">{title}</h3></div>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center opacity-20"><Icon size={64} className="mb-4 text-gray-300" strokeWidth={1} /><p className="text-sm font-medium uppercase tracking-[0.2em]">{t('empty') || 'Coming Soon'}</p></div>
    </motion.div>
  );
};
