import { Heart, MessageCircle, User, CopyPlus } from 'lucide-react';
import { useI18n } from '../lib/i18n';
import { LeDjassaLogo } from './Logo';

interface NavBarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  unreadMessagesCount: number;
}

export const NavBar = ({ activeTab, setActiveTab, unreadMessagesCount }: NavBarProps) => {
  const { t } = useI18n();
  
  const tabs = [
    { id: 'home', icon: LeDjassaLogo, label: t('search') },
    { id: 'favorites', icon: Heart, label: t('favorites') },
    { id: 'sell', icon: CopyPlus, label: t('postAd') },
    { id: 'messages', icon: MessageCircle, label: t('messages'), badge: unreadMessagesCount },
    { id: 'profile', icon: User, label: t('profile') },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex justify-between items-center z-[3000] safe-p rounded-none shadow-none">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex flex-col items-center gap-1 py-2.5 transition-all rounded-none relative ${
              isActive ? 'text-brand-primary' : 'text-gray-400'
            }`}
          >
            <div className="relative">
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className="absolute -top-1 -right-2 w-4 h-4 bg-brand-primary text-white text-[8px] font-bold flex items-center justify-center rounded-full border-2 border-white shadow-sm">
                  {tab.badge}
                </span>
              )}
            </div>
            <span className={`text-[9px] font-bold uppercase tracking-tighter ${isActive ? 'text-brand-primary' : 'text-gray-400'}`}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
