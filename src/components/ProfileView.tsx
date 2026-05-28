import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, Wallet, Settings, HelpCircle, LogOut, ChevronRight, Check, 
  ChevronLeft, Briefcase, Plus, Calendar, MapPin, Clock, Star, 
  Globe, ChevronDown, Sparkles 
} from 'lucide-react';
import { YMaps, Map, Placemark } from '@pbe/react-yandex-maps';
import { useI18n } from '../lib/i18n';
import { ProductCard } from './ProductCard';
import { SettingsViewContent, NotificationsViewContent } from './AccountSettings';
import { MOCK_PRODUCTS, type User, type Product } from '../types';

interface ProfileViewProps {
  products: Product[];
  user: User;
  onLogout: () => void;
  onProductSelect: (p: Product) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
}

interface CustomBusinessAccount {
  id: string;
  name: string;
  type: string;
  ads: number;
  avatar: string;
  coverPhoto: string;
  foundedDate: string;
  accountCreated: string;
  address: string;
  openingHours: Record<string, { closed: boolean; openAt: string; closeAt: string }>;
}

export const ProfileView = ({ products, user, onLogout, onProductSelect, favorites, onToggleFavorite }: ProfileViewProps) => {
  const { t, locale } = useI18n();
  const [activeScreen, setActiveScreen] = useState<'MAIN' | 'NOTIFICATIONS' | 'SETTINGS' | 'WALLET' | 'ADS' | 'HELP' | 'BUSINESS' | 'ADD_BUSINESS_ACCOUNT' | 'VIEW_BUSINESS_PROFILE'>('MAIN');
  const [selectedBusinessAccount, setSelectedBusinessAccount] = useState<CustomBusinessAccount | null>(null);
  
  // Hours collapse in profile view
  const [showHoursDetail, setShowHoursDetail] = useState(false);
  const [showMapDetail, setShowMapDetail] = useState(false);

  // Load and manage stateful business accounts
  const [businessAccounts, setBusinessAccounts] = useState<CustomBusinessAccount[]>(() => {
    const saved = localStorage.getItem('user_business_accounts');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fall back to default mock list
      }
    }
    return [
      { 
        id: 'b1', 
        name: 'LeDjassa Store', 
        type: 'E-commerce', 
        ads: 12, 
        avatar: 'https://images.unsplash.com/photo-1562519819-016930ada31b?q=80&w=200',
        coverPhoto: 'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?q=80&w=1200',
        foundedDate: '2023-04-15',
        accountCreated: 'April 2023',
        address: 'Abidjan Cocody, Blvd Hassan II',
        openingHours: {
          Monday: { closed: false, openAt: '08:30', closeAt: '18:00' },
          Tuesday: { closed: false, openAt: '08:30', closeAt: '18:00' },
          Wednesday: { closed: false, openAt: '08:30', closeAt: '18:00' },
          Thursday: { closed: false, openAt: '08:30', closeAt: '18:00' },
          Friday: { closed: false, openAt: '08:30', closeAt: '18:00' },
          Saturday: { closed: false, openAt: '09:00', closeAt: '16:00' },
          Sunday: { closed: true, openAt: '09:00', closeAt: '16:00' }
        }
      },
      { 
        id: 'b2', 
        name: 'Claver Motors', 
        type: 'Vehicles', 
        ads: 5, 
        avatar: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=200',
        coverPhoto: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1200',
        foundedDate: '2021-08-10',
        accountCreated: 'August 2021',
        address: 'Abidjan Marcory, Zone 4, Rue des Carrosses',
        openingHours: {
          Monday: { closed: false, openAt: '08:00', closeAt: '17:30' },
          Tuesday: { closed: false, openAt: '08:00', closeAt: '17:30' },
          Wednesday: { closed: false, openAt: '08:00', closeAt: '17:30' },
          Thursday: { closed: false, openAt: '08:00', closeAt: '17:30' },
          Friday: { closed: false, openAt: '08:00', closeAt: '17:30' },
          Saturday: { closed: true, openAt: '08:00', closeAt: '17:30' },
          Sunday: { closed: true, openAt: '08:00', closeAt: '17:30' }
        }
      }
    ];
  });

  // State for Add Business Account Form
  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState('E-commerce');
  const [formFoundedDate, setFormFoundedDate] = useState('2026-05-21');
  const [formAddress, setFormAddress] = useState('');
  const [formHours, setFormHours] = useState<Record<string, { closed: boolean; openAt: string; closeAt: string }>>({
    Monday: { closed: false, openAt: '09:00', closeAt: '18:00' },
    Tuesday: { closed: false, openAt: '09:00', closeAt: '18:00' },
    Wednesday: { closed: false, openAt: '09:00', closeAt: '18:00' },
    Thursday: { closed: false, openAt: '09:00', closeAt: '18:00' },
    Friday: { closed: false, openAt: '09:00', closeAt: '18:00' },
    Saturday: { closed: true, openAt: '10:00', closeAt: '17:00' },
    Sunday: { closed: true, openAt: '10:00', closeAt: '17:00' }
  });

  const getCategoryAssets = (cat: string) => {
    switch (cat) {
      case 'Vehicles':
        return {
          avatar: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=200',
          coverPhoto: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1200'
        };
      case 'Real Estate':
        return {
          avatar: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?q=80&w=200',
          coverPhoto: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?q=80&w=1200'
        };
      case 'Services':
        return {
          avatar: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=200',
          coverPhoto: 'https://images.unsplash.com/photo-1521791136368-1a46827d0505?q=80&w=1200'
        };
      case 'Hobbies':
        return {
          avatar: 'https://images.unsplash.com/photo-1502082553048-f009c37129b9?q=80&w=200',
          coverPhoto: 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?q=80&w=1200'
        };
      default: // E-commerce
        return {
          avatar: 'https://images.unsplash.com/photo-1562519819-016930ada31b?q=80&w=200',
          coverPhoto: 'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?q=80&w=1200'
        };
    }
  };

  const handleCreateBusinessAccount = (e: FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formAddress.trim()) return;

    const assets = getCategoryAssets(formType);
    const today = new Date();
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const formattedAccountCreated = `${monthNames[today.getMonth()]} ${today.getFullYear()}`;

    const newAccount: CustomBusinessAccount = {
      id: 'dynamic_' + Date.now(),
      name: formName,
      type: formType,
      ads: 0,
      avatar: assets.avatar,
      coverPhoto: assets.coverPhoto,
      foundedDate: formFoundedDate,
      accountCreated: formattedAccountCreated,
      address: formAddress,
      openingHours: formHours
    };

    const updated = [...businessAccounts, newAccount];
    setBusinessAccounts(updated);
    localStorage.setItem('user_business_accounts', JSON.stringify(updated));

    // Reset Form
    setFormName('');
    setFormType('E-commerce');
    setFormAddress('');
    setFormFoundedDate('2026-05-21');
    setFormHours({
      Monday: { closed: false, openAt: '09:00', closeAt: '18:00' },
      Tuesday: { closed: false, openAt: '09:00', closeAt: '18:00' },
      Wednesday: { closed: false, openAt: '09:00', closeAt: '18:00' },
      Thursday: { closed: false, openAt: '09:00', closeAt: '18:00' },
      Friday: { closed: false, openAt: '09:00', closeAt: '18:00' },
      Saturday: { closed: true, openAt: '10:00', closeAt: '17:00' },
      Sunday: { closed: true, openAt: '10:00', closeAt: '17:00' }
    });

    // Go back to list
    setActiveScreen('BUSINESS');
  };

  const toggleDayClosed = (day: string) => {
    setFormHours(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        closed: !prev[day].closed
      }
    }));
  };

  const updateDayHours = (day: string, field: 'openAt' | 'closeAt', value: string) => {
    setFormHours(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: value
      }
    }));
  };

  const userAds = products.filter(p => p.sellerId === user.id);
  const isRTL = locale === 'ar';

  const menuItems = [
    { id: 'ADS', icon: <Check size={20} />, label: t('myAds'), badge: userAds.length },
    { id: 'NOTIFICATIONS', icon: <Bell size={20} />, label: t('notifications'), badge: 2 },
    { id: 'WALLET', icon: <Wallet size={20} />, label: t('wallet') },
    { id: 'BUSINESS', icon: <Briefcase size={20} />, label: t('myBusinessAccounts'), badge: businessAccounts.length },
    { id: 'SETTINGS', icon: <Settings size={20} />, label: t('settings') },
    { id: 'HELP', icon: <HelpCircle size={20} />, label: t('help') },
  ];

  const getScreenTitle = () => {
    if (activeScreen === 'ADD_BUSINESS_ACCOUNT') return t('addBusinessAccount') || 'Add Business Account';
    if (activeScreen === 'VIEW_BUSINESS_PROFILE') return t('viewProfile') || 'View Profile';
    return menuItems.find(m => m.id === activeScreen)?.label || '';
  };

  const handleBackClick = () => {
    if (activeScreen === 'ADD_BUSINESS_ACCOUNT' || activeScreen === 'VIEW_BUSINESS_PROFILE') {
      setActiveScreen('BUSINESS');
    } else {
      setActiveScreen('MAIN');
    }
  };

  // Helper to detect if open today for dynamic business
  const getBusinessStatus = (account: CustomBusinessAccount) => {
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const currentDay = dayNames[new Date().getDay()];
    const todaySchedule = account.openingHours?.[currentDay];
    const open = todaySchedule && !todaySchedule.closed;
    return { open, schedule: todaySchedule };
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-gray-50/30 text-left">
      <AnimatePresence mode="wait">
        {activeScreen === 'MAIN' ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-5 pb-24">
            <div className={`flex items-center gap-4 mb-5 ${isRTL ? 'flex-row-reverse text-right' : ''}`}>
              <div className="w-16 h-16 bg-white p-1 rounded-none shadow-xl shrink-0">
                <img src={user.avatar} className="w-full h-full object-cover" alt={user.name} />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-lg font-black text-brand-dark uppercase tracking-tight truncate">{user.name}</h1>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{user.location}</p>
                <div className={`flex items-center gap-2 mt-1 ${isRTL ? 'flex-row-reverse' : ''}`}>
                   <span className="text-[8px] font-black text-brand-primary uppercase bg-brand-primary/5 px-2 py-0.5">{t('verifiedUser')}</span>
                </div>
              </div>
            </div>

            <div className="space-y-1">
              {menuItems.map((item) => (
                <button 
                  key={item.id}
                  onClick={() => {
                    setActiveScreen(item.id as any);
                    setShowHoursDetail(false);
                    setShowMapDetail(false);
                  }}
                  className={`w-full p-3 bg-white border border-gray-100 flex items-center justify-between group active:bg-gray-50 transition-colors ${isRTL ? 'flex-row-reverse' : ''}`}
                >
                  <div className={`flex items-center gap-3.5 ${isRTL ? 'flex-row-reverse' : ''}`}>
                    <div className="w-9 h-9 bg-gray-50 text-gray-400 group-hover:text-brand-primary flex items-center justify-center transition-colors">
                      {item.icon}
                    </div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-brand-dark">{item.label}</span>
                  </div>
                  <div className={`flex items-center gap-2.5 ${isRTL ? 'flex-row-reverse' : ''}`}>
                    {item.badge !== undefined && (
                      <span className="text-[9px] font-black text-brand-primary bg-brand-primary/5 px-1.5 py-0.5">{item.badge}</span>
                    )}
                    <ChevronRight size={14} className={`text-gray-300 group-hover:text-brand-primary transition-all ${isRTL ? 'rotate-180' : ''}`} />
                  </div>
                </button>
              ))}
              
              <button 
                onClick={onLogout}
                className={`w-full p-3 mt-3 bg-red-50 border border-red-100 flex items-center justify-between group active:bg-red-100/50 transition-colors ${isRTL ? 'flex-row-reverse' : ''}`}
              >
                <div className={`flex items-center gap-3.5 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <div className="w-9 h-9 bg-white text-red-500 flex items-center justify-center">
                    <LogOut size={18} />
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-widest text-red-600">{t('logout')}</span>
                </div>
                <ChevronRight size={14} className={`text-red-200 group-hover:text-red-500 transition-all ${isRTL ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div initial={{ x: isRTL ? '-100%' : '100%' }} animate={{ x: 0 }} exit={{ x: isRTL ? '-100%' : '100%' }} className="flex-1 flex flex-col min-h-screen bg-white">
             <div className={`p-4 border-b border-gray-100 flex items-center gap-3 safe-p bg-white ${isRTL ? 'flex-row-reverse' : ''}`}>
                <button onClick={handleBackClick} className={`p-2 ${isRTL ? '-mr-2 px-4' : '-ml-2'} text-brand-dark`}>
                  {isRTL ? <ChevronRight size={24} /> : <ChevronLeft size={24} />}
                </button>
                <h3 className="text-sm font-bold uppercase tracking-widest text-brand-dark">
                  {getScreenTitle()}
                </h3>
             </div>
             
             <div className="flex-1 overflow-y-auto p-5 pb-28">
                {activeScreen === 'NOTIFICATIONS' && <NotificationsViewContent />}
                {activeScreen === 'SETTINGS' && <SettingsViewContent />}
                {activeScreen === 'ADS' && (
                  <div className="space-y-6">
                    {userAds.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3">
                      {userAds.map(p => (
                        <ProductCard 
                          key={p.id} 
                          product={p} 
                          onClick={() => onProductSelect(p)}
                          isFavorite={favorites.includes(p.id)}
                          onToggleFavorite={onToggleFavorite}
                        />
                      ))}
                    </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-10 opacity-20"><Check size={48} className="mb-4" strokeWidth={1} /><p className="text-[10px] uppercase font-black tracking-widest">{t('noAds')}</p></div>
                    )}
                  </div>
                )}
                {activeScreen === 'BUSINESS' && (
                  <div className="space-y-4">
                    <div className="flex flex-col gap-3">
                      {businessAccounts.map(acc => {
                        const status = getBusinessStatus(acc);
                        return (
                          <div key={acc.id} className={`p-4 border border-gray-100 flex items-center justify-between group active:bg-gray-50 transition-colors ${isRTL ? 'flex-row-reverse' : ''}`}>
                            <div className={`flex items-center gap-4 ${isRTL ? 'flex-row-reverse text-right' : ''}`}>
                              <div className="w-12 h-12 bg-gray-50 border border-gray-100 p-0.5 rounded-none shadow-sm shrink-0 overflow-hidden">
                                 <img src={acc.avatar} className="w-full h-full object-cover" alt="" />
                              </div>
                              <div className="min-w-0">
                                <h4 className="text-xs font-black text-brand-dark uppercase tracking-tight truncate">{acc.name}</h4>
                                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{t(`categories.${acc.type}`) || acc.type} • {acc.ads} ads</p>
                                <span className={`text-[8px] font-black uppercase tracking-widest ${status.open ? 'text-green-500' : 'text-red-400'}`}>
                                  {status.open ? 'OPEN NOW' : 'CLOSED'}
                                </span>
                              </div>
                            </div>
                            <button 
                              onClick={() => {
                                setSelectedBusinessAccount(acc);
                                setActiveScreen('VIEW_BUSINESS_PROFILE');
                                setShowHoursDetail(false);
                                setShowMapDetail(false);
                              }}
                              className="text-[9px] font-black text-brand-primary uppercase tracking-widest border-b border-brand-primary/20 pb-0.5 active:scale-95 transition-transform shrink-0"
                            >
                              {t('viewProfile')}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                    
                    <button 
                      onClick={() => setActiveScreen('ADD_BUSINESS_ACCOUNT')}
                      className="w-full mt-4 p-4 border-2 border-dashed border-gray-100 rounded-none flex items-center justify-center gap-3 text-brand-primary/70 hover:bg-brand-primary/5 hover:border-brand-primary/20 transition-all group"
                    >
                       <Plus size={18} className="group-hover:scale-110 transition-transform" />
                       <span className="text-xs font-black uppercase tracking-widest">{t('addBusinessAccount')}</span>
                    </button>
                  </div>
                )}

                {activeScreen === 'ADD_BUSINESS_ACCOUNT' && (
                  <form onSubmit={handleCreateBusinessAccount} className="space-y-5">
                    <div className="bg-brand-primary/5 p-4 border border-brand-primary/10 rounded-none flex items-start gap-3">
                      <Sparkles size={20} className="text-brand-primary shrink-0 mt-0.5" />
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-brand-dark">Create Your Shop</h4>
                        <p className="text-[10px] text-gray-500 mt-1 leading-relaxed">Fill out your professional shop details to enable customers to browse your inventory, see active opening hours, and locate your physical retail address.</p>
                      </div>
                    </div>

                    {/* Shop Name Label */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Shop Name</label>
                      <input 
                        type="text" 
                        required
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        placeholder="e.g. Abidjan Tech Center"
                        className="w-full px-4 py-3 bg-white border border-gray-100 rounded-none text-xs font-medium focus:border-brand-primary focus:outline-none transition-colors"
                      />
                    </div>

                    {/* Category Drodown selector */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Business Category</label>
                      <select 
                        value={formType}
                        onChange={(e) => setFormType(e.target.value)}
                        className="w-full px-4 py-3 bg-white border border-gray-100 rounded-none text-xs font-medium focus:border-brand-primary focus:outline-none transition-colors"
                      >
                        <option value="E-commerce">E-commerce</option>
                        <option value="Vehicles">Vehicles</option>
                        <option value="Real Estate">Real Estate</option>
                        <option value="Services">Services</option>
                        <option value="Hobbies">Hobbies</option>
                      </select>
                    </div>

                    {/* Business/Shop Founded Date */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Business Founded Date</label>
                      <input 
                        type="date" 
                        required
                        value={formFoundedDate}
                        onChange={(e) => setFormFoundedDate(e.target.value)}
                        className="w-full px-4 py-3 bg-white border border-gray-100 rounded-none text-xs font-medium focus:border-brand-primary focus:outline-none transition-colors"
                      />
                    </div>

                    {/* Address Field */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Address</label>
                      <div className="relative">
                        <MapPin size={16} className="absolute left-4 top-3.5 text-gray-400" />
                        <input 
                          type="text" 
                          required
                          value={formAddress}
                          onChange={(e) => setFormAddress(e.target.value)}
                          placeholder="e.g. Plateau, Rue des Banques, Abidjan"
                          className="w-full pl-11 pr-4 py-3 bg-white border border-gray-100 rounded-none text-xs font-medium focus:border-brand-primary focus:outline-none transition-colors"
                        />
                      </div>
                    </div>

                    {/* Interactive Opening hours */}
                    <div className="space-y-3 pt-2">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em]">Opening Hours</label>
                        <span className="text-[9px] text-brand-primary font-bold">Tap days to toggle open/closed</span>
                      </div>
                      <div className="border border-gray-100 bg-white p-3 space-y-3">
                        {Object.keys(formHours).map((day) => {
                          const schedule = formHours[day];
                          return (
                            <div key={day} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-gray-50 last:border-none last:pb-0">
                              <div className="flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => toggleDayClosed(day)}
                                  className={`px-3 py-1 text-[9px] font-black uppercase tracking-widest border transition-all ${
                                    schedule.closed 
                                      ? 'bg-red-50 text-red-500 border-red-100' 
                                      : 'bg-green-50 text-green-600 border-green-100'
                                  }`}
                                >
                                  {schedule.closed ? 'CLOSED' : 'OPEN'}
                                </button>
                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-dark min-w-[80px]">
                                  {t(`days.${day}`) || day}
                                </span>
                              </div>

                              {!schedule.closed && (
                                <div className="flex items-center gap-2">
                                  <input 
                                    type="time" 
                                    value={schedule.openAt}
                                    onChange={(e) => updateDayHours(day, 'openAt', e.target.value)}
                                    className="px-2 py-1 border border-gray-100 rounded-none text-[11px] font-bold focus:border-brand-primary focus:outline-none text-brand-dark bg-gray-50/50"
                                  />
                                  <span className="text-[10px] font-bold text-gray-400 capitalize">to</span>
                                  <input 
                                    type="time" 
                                    value={schedule.closeAt}
                                    onChange={(e) => updateDayHours(day, 'closeAt', e.target.value)}
                                    className="px-2 py-1 border border-gray-100 rounded-none text-[11px] font-bold focus:border-brand-primary focus:outline-none text-brand-dark bg-gray-50/50"
                                  />
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <button 
                      type="submit"
                      className="w-full py-4 mt-6 bg-brand-primary text-white text-xs font-black uppercase tracking-[0.2em] shadow-xl shadow-brand-primary/20 hover:bg-brand-primary/90 transition-all transform active:scale-98 flex items-center justify-center gap-2"
                    >
                      <Check size={16} strokeWidth={3} />
                      Create Business Profile
                    </button>
                  </form>
                )}

                {activeScreen === 'VIEW_BUSINESS_PROFILE' && selectedBusinessAccount && (
                  <div className="space-y-6">
                    {/* Header Banner / Logo */}
                    <div className="relative -mx-5 -mt-5 h-40 bg-brand-dark overflow-hidden">
                      <img src={selectedBusinessAccount.coverPhoto} className="w-full h-full object-cover opacity-60" alt="" />
                      <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/80 via-transparent to-transparent" />
                      <div className="absolute bottom-4 left-5 flex items-end gap-3.5">
                        <div className="w-16 h-16 bg-white p-1 shadow-2xl border border-gray-100 md:w-20 md:h-20">
                          <img src={selectedBusinessAccount.avatar} className="w-full h-full object-cover" alt="" />
                        </div>
                        <div className="pb-1 text-white">
                          <div className="flex items-center gap-2">
                            <h2 className="text-sm font-black uppercase tracking-tight truncate">{selectedBusinessAccount.name}</h2>
                            <div className="w-4 h-4 bg-brand-primary text-white rounded-full flex items-center justify-center shadow-lg shrink-0">
                              <Check size={8} strokeWidth={4} />
                            </div>
                          </div>
                          <p className="text-[8px] font-black tracking-widest text-brand-primary uppercase mt-0.5 bg-brand-primary/10 px-2 py-0.5 inline-block">
                            {t(`categories.${selectedBusinessAccount.type}`) || selectedBusinessAccount.type}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Quick Stats Grid */}
                    <div className="grid grid-cols-3 gap-2 border-y border-gray-50 py-3.5 mt-2 text-center">
                      <div className="space-y-0.5">
                        <p className="text-[8px] font-bold text-gray-400 uppercase tracking-wider">Rating</p>
                        <div className="flex items-center justify-center gap-1">
                          <Star size={11} className="fill-yellow-400 text-yellow-400" />
                          <span className="text-xs font-black text-brand-dark">4.9</span>
                        </div>
                      </div>
                      <div className="space-y-0.5 border-x border-gray-100">
                        <p className="text-[8px] font-bold text-gray-400 uppercase tracking-wider">Founded</p>
                        <div className="flex items-center justify-center gap-1.5 text-brand-dark">
                          <Calendar size={11} className="text-brand-primary" />
                          <span className="text-xs font-extrabold">{selectedBusinessAccount.foundedDate.substring(0, 7)}</span>
                        </div>
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[8px] font-bold text-gray-400 uppercase tracking-wider">Joined</p>
                        <div className="flex items-center justify-center gap-1 text-brand-dark">
                          <span className="text-xs font-black block leading-none">{selectedBusinessAccount.accountCreated}</span>
                        </div>
                      </div>
                    </div>

                    {/* Physical Location Address with Map Pin */}
                    <div className="space-y-2.5">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Physical Address & Map</h4>
                      <div className="bg-white border border-gray-100 rounded-none overflow-hidden">
                        <button 
                          type="button"
                          onClick={() => setShowMapDetail(!showMapDetail)}
                          className="w-full p-3.5 flex items-center justify-between group bg-white hover:bg-gray-50/50 transition-colors"
                        >
                          <div className="flex items-center gap-3.5">
                            <div className="w-8 h-8 bg-brand-primary/5 text-brand-primary flex items-center justify-center">
                              <MapPin size={15} />
                            </div>
                            <div className="text-left">
                              <p className="text-[11px] font-black text-brand-dark uppercase tracking-tight">{selectedBusinessAccount.address}</p>
                              <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">
                                {showMapDetail ? "Click to collapse map" : "Click to view map location"}
                              </p>
                            </div>
                          </div>
                          <ChevronDown size={14} className={`text-gray-400 transition-transform ${showMapDetail ? 'rotate-180' : ''}`} />
                        </button>
                        
                        <AnimatePresence>
                          {showMapDetail && (
                            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden border-t border-gray-50 bg-gray-50/30">
                              <div className="p-4">
                                <div className="h-44 bg-gray-100 relative grayscale hover:grayscale-0 transition-all duration-700">
                                  <YMaps>
                                    <Map state={{ center: [5.3400, -3.9700], zoom: 13 }} width="100%" height="100%" options={{ suppressMapOpenBlock: true }}>
                                      <Placemark geometry={[5.3400, -3.9700]} />
                                    </Map>
                                  </YMaps>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    {/* Interactive Opening hours Collapsible accordion display */}
                    <div className="space-y-2.5">
                      <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Business Hours</h4>
                      <div className="bg-white border border-gray-100 rounded-none overflow-hidden">
                        <button 
                          type="button"
                          onClick={() => setShowHoursDetail(!showHoursDetail)}
                          className="w-full p-3.5 flex items-center justify-between group bg-white hover:bg-gray-50/50 transition-colors"
                        >
                          <div className="flex items-center gap-3.5">
                            <div className={`w-8 h-8 flex items-center justify-center text-white ${getBusinessStatus(selectedBusinessAccount).open ? 'bg-green-500' : 'bg-red-400'}`}>
                              <Clock size={15} />
                            </div>
                            <div className="text-left">
                              <p className={`text-[11px] font-black uppercase tracking-tight ${getBusinessStatus(selectedBusinessAccount).open ? 'text-green-600' : 'text-red-500'}`}>
                                {getBusinessStatus(selectedBusinessAccount).open ? 'Open Right Now' : 'Closed Right Now'}
                              </p>
                              <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">
                                {showHoursDetail ? "Click to hide full week" : "Click to view full weekly schedule"}
                              </p>
                            </div>
                          </div>
                          <ChevronDown size={14} className={`text-gray-400 transition-transform ${showHoursDetail ? 'rotate-180' : ''}`} />
                        </button>

                        <AnimatePresence>
                          {showHoursDetail && (
                            <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden border-t border-gray-50">
                              <div className="p-4 space-y-2 bg-gray-50/20">
                                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => {
                                  const schedule = selectedBusinessAccount.openingHours?.[day];
                                  if (!schedule) return null;
                                  return (
                                    <div key={day} className="flex justify-between items-center text-[10px]">
                                      <span className="uppercase text-gray-500 font-extrabold tracking-widest">
                                        {t(`days.${day}`) || day}
                                      </span>
                                      <span className={`uppercase font-black tracking-tight ${schedule.closed ? 'text-red-400' : 'text-brand-dark'}`}>
                                        {schedule.closed ? 'Closed' : `${schedule.openAt} - ${schedule.closeAt}`}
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

                    <div className="pt-2">
                      <button 
                        onClick={() => setActiveScreen('BUSINESS')}
                        className="w-full p-4 border border-gray-100 bg-white hover:border-brand-primary text-gray-500 hover:text-brand-primary font-black uppercase text-xs tracking-widest transition-colors text-center"
                      >
                        Return to Accounts List
                      </button>
                    </div>
                  </div>
                )}

                {(activeScreen === 'WALLET' || activeScreen === 'HELP') && (
                  <div className="flex flex-col items-center justify-center py-20 text-center opacity-20">
                    <div className="mb-4 text-gray-300">
                      {activeScreen === 'WALLET' ? <Wallet size={64} strokeWidth={1} /> : <HelpCircle size={64} strokeWidth={1} />}
                    </div>
                    <p className="text-sm font-medium uppercase tracking-[0.2em]">{t('empty') || 'Coming Soon'}</p>
                  </div>
                )}
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
