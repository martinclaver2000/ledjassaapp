import { useState, useEffect } from 'react';
import { AnimatePresence } from 'motion/react';
import { logOut } from './lib/firebase';
import { MOCK_PRODUCTS, type Product, type User, type Locale } from './types.ts';
import { LanguageProvider, useI18n } from './lib/i18n';
import { getStoredProducts, addProduct } from './lib/storage';

// Components
import { NavBar } from './components/NavBar';
import { HomeView } from './components/HomeView';
import { FavoritesView } from './components/FavoritesView';
import { MessagesView } from './components/MessagesView';
import { ProfileView } from './components/ProfileView';
import { SellView } from './components/SellView';
import { ChatView } from './components/ChatView';
import { SellerProfileView } from './components/SellerProfileView';
import { ProductDetailView } from './components/ProductDetailView';
import { 
  LoginView, 
  PhoneAuthView, 
  EmailLoginView,
  ForgotPasswordView,
  ResetLinkSentView,
  ResetPasswordView
} from './components/AuthViews';
import { 
  GuestNotificationsView, 
  BlankPageView 
} from './components/AccountSettings';
import { Settings, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

function AppContent() {
  const { locale, setLocale, t } = useI18n();
  const [activeTab, setActiveTab] = useState('home');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedSellerId, setSelectedSellerId] = useState<string | null>(null);
  const [activeChatRecipient, setActiveChatRecipient] = useState<string | null>(null);
  const [activeChatProduct, setActiveChatProduct] = useState<Product | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('ledjassa_current_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [products, setProducts] = useState<Product[]>(() => getStoredProducts());

  // Keep localStorage ledjassa_current_user synced with currentUser state
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('ledjassa_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('ledjassa_current_user');
    }
  }, [currentUser]);

  const [authView, setAuthView] = useState<'NONE' | 'LOGIN' | 'PHONE' | 'EMAIL' | 'FORGOT_PASSWORD' | 'RESET_LINK_SENT' | 'RESET_PASSWORD'>('NONE');
  const [authIdentifier, setAuthIdentifier] = useState('');
  const [showBlankNotifications, setShowBlankNotifications] = useState(false);
  const [showBlankTools, setShowBlankTools] = useState(false);
  const [pendingTab, setPendingTab] = useState<string | null>(null);
  const [unreadChatIds, setUnreadChatIds] = useState<string[]>([products[0]?.id].filter(Boolean));
  const unreadMessagesCount = currentUser ? unreadChatIds.length : 0;
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('favorites');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Keyboard and Viewport handling
  useEffect(() => {
    const handleFocus = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        setIsKeyboardVisible(true);
      }
    };
    const handleBlur = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        setTimeout(() => {
          if (document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
            setIsKeyboardVisible(false);
          }
        }, 100);
      }
    };

    const handleViewportResize = () => {
      if (window.visualViewport) {
        const isShrunk = window.visualViewport.height < window.innerHeight * 0.85;
        if (isShrunk) setIsKeyboardVisible(true);
        else setIsKeyboardVisible(false);
      }
    };

    window.addEventListener('focusin', handleFocus);
    window.addEventListener('focusout', handleBlur);
    window.visualViewport?.addEventListener('resize', handleViewportResize);

    return () => {
      window.removeEventListener('focusin', handleFocus);
      window.removeEventListener('focusout', handleBlur);
      window.visualViewport?.removeEventListener('resize', handleViewportResize);
    };
  }, []);

  // Locale Detection
  useEffect(() => {
    const detectLocale = async () => {
      try {
        const response = await fetch('https://ipapi.co/json/');
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        const country = data.country_code;

        const frenchCountries = ['CI', 'FR', 'BE', 'CH', 'CA', 'SN', 'ML', 'GN', 'BF', 'NE', 'TG', 'BJ', 'CG', 'CD', 'GA', 'MC'];
        const arabicCountries = ['SA', 'AE', 'QA', 'KW', 'BH', 'OM', 'YE', 'JO', 'LB', 'SY', 'IQ', 'EG', 'LY', 'SD', 'MA', 'DZ', 'TN', 'MR'];

        if (frenchCountries.includes(country)) setLocale('fr');
        else if (arabicCountries.includes(country)) setLocale('ar');
        else setLocale('en');
      } catch (err) {
        const navLang = navigator.language.split('-')[0];
        if (['fr', 'en', 'ar', 'ru', 'pt', 'es'].includes(navLang)) {
          setLocale(navLang as Locale);
        }
      }
    };
    detectLocale();
  }, [setLocale]);

  const toggleFavorite = (id: string) => {
    setFavorites(prev => prev.includes(id) ? prev.filter(fid => fid !== id) : [...prev, id]);
  };

  const handleTabChange = (tabId: string) => {
    const protectedTabs = ['sell', 'messages', 'profile'];
    
    // Close overlays when navigating
    setSelectedProduct(null);
    setActiveChatRecipient(null);
    setActiveChatProduct(null);

    if (!protectedTabs.includes(tabId)) {
      setAuthView('NONE');
      setShowBlankNotifications(false);
      setShowBlankTools(false);
      setPendingTab(null);
    }

    if (protectedTabs.includes(tabId) && !currentUser) {
      setPendingTab(tabId);
      setAuthView('LOGIN');
      return;
    }

    setActiveTab(tabId);
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    setAuthView('NONE');
    if (pendingTab) {
      setActiveTab(pendingTab);
      setPendingTab(null);
    }
  };

  const renderView = () => {
    switch (activeTab) {
      case 'home': 
        return <HomeView products={products} onProductSelect={setSelectedProduct} favorites={favorites} onToggleFavorite={toggleFavorite} />;
      case 'sell': 
        return currentUser ? (
          <SellView 
            currentUser={currentUser} 
            onPostAd={(newProduct) => {
              const updated = addProduct(newProduct);
              setProducts(updated);
              setActiveTab('home');
              setToast({ 
                message: locale === 'fr' ? 'Annonce publiée avec succès !' : 'Ad published successfully!', 
                type: 'success' 
              });
            }} 
          />
        ) : null;
      case 'messages': 
        return currentUser ? (
          <MessagesView 
            products={products}
            unreadChatIds={unreadChatIds}
            onChatSelect={(p) => {
              setUnreadChatIds(prev => prev.filter(id => id !== p.id));
              setActiveChatRecipient(p.seller);
              setActiveChatProduct(p);
            }} 
          />
        ) : null;
      case 'profile': 
        return currentUser ? (
          <ProfileView 
            products={products}
            user={currentUser}
            onLogout={async () => {
              try { await logOut(); } catch (e) { console.error(e); }
              setCurrentUser(null);
              setActiveTab('home');
            }}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            onProductSelect={setSelectedProduct}
          />
        ) : null;
      case 'favorites': 
        return (
          <FavoritesView 
            products={products}
            favorites={favorites} 
            onProductSelect={setSelectedProduct} 
            onToggleFavorite={toggleFavorite} 
          />
        );
      default: 
        return null;
    }
  };

  return (
    <div className={`min-h-screen bg-white text-brand-dark font-sans selection:bg-brand-primary/10 ${locale === 'ar' ? 'rtl' : 'ltr'}`}>
      {renderView()}

      <AnimatePresence>
        {selectedProduct && (
          <ProductDetailView 
            product={selectedProduct} 
            onBack={() => setSelectedProduct(null)}
            isFavorite={favorites.includes(selectedProduct.id)}
            onToggleFavorite={toggleFavorite}
            onMessage={() => {
              const p = selectedProduct;
              setSelectedProduct(null);
              setUnreadChatIds(prev => prev.filter(id => id !== p.id));
              setActiveChatRecipient(p.seller);
              setActiveChatProduct(p);
            }}
            onProfileClick={setSelectedSellerId}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedSellerId && (
          <SellerProfileView 
            products={products}
            userId={selectedSellerId}
            onBack={() => setSelectedSellerId(null)}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            onProductSelect={(p) => {
              setSelectedSellerId(null);
              setSelectedProduct(p);
            }}
          />
        )}
      </AnimatePresence>
      
      <AnimatePresence mode="wait">
        {authView === 'LOGIN' && (
          <LoginView 
            key="login"
            onSuccess={handleLoginSuccess} 
            onLogin={() => setAuthView('EMAIL')}
            onRegister={() => setAuthView('PHONE')}
            onClose={() => { setAuthView('NONE'); setPendingTab(null); }} 
            onBellClick={() => setShowBlankNotifications(true)}
            onToolClick={() => setShowBlankTools(true)}
            showExtraIcons={pendingTab === 'profile'}
          />
        )}
        {authView === 'PHONE' && (
          <PhoneAuthView 
            key={authIdentifier ? "phone-reset" : "phone"}
            initialPhoneNumber={authIdentifier}
            onSuccess={handleLoginSuccess}
            onOtpVerified={authIdentifier ? () => setAuthView('RESET_PASSWORD') : undefined}
            onClose={() => {
              if (authIdentifier) {
                setAuthView('FORGOT_PASSWORD');
              } else {
                setAuthView('LOGIN');
              }
            }}
          />
        )}
        {authView === 'EMAIL' && (
          <EmailLoginView 
            key="email"
            onSuccess={handleLoginSuccess}
            onClose={() => setAuthView('LOGIN')}
            onForgotPassword={() => setAuthView('FORGOT_PASSWORD')}
          />
        )}
        {authView === 'FORGOT_PASSWORD' && (
          <ForgotPasswordView 
            key="forgot"
            onClose={() => setAuthView('EMAIL')}
            onNext={(identifier, isPhone) => {
              setAuthIdentifier(identifier);
              if (isPhone) {
                setAuthView('PHONE');
              } else {
                setAuthView('RESET_LINK_SENT');
              }
            }}
          />
        )}
        {authView === 'RESET_LINK_SENT' && (
          <ResetLinkSentView 
            identifier={authIdentifier}
            onClose={() => setAuthView('FORGOT_PASSWORD')}
            onSimulateClick={() => setAuthView('RESET_PASSWORD')}
          />
        )}
        {authView === 'RESET_PASSWORD' && (
          <ResetPasswordView 
            key="reset"
            onClose={() => setAuthView('NONE')}
            onSuccess={(user) => {
              handleLoginSuccess(user);
              setToast({ message: t('resetSuccess'), type: 'success' });
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-24 left-6 right-6 z-[5000] flex justify-center"
          >
            <div className={`px-6 py-4 rounded-3xl shadow-2xl flex items-center gap-3 border ${
              toast.type === 'success' ? 'bg-white border-green-100 text-green-600' : 'bg-white border-red-100 text-red-600'
            }`}>
              <CheckCircle2 size={24} className={toast.type === 'success' ? 'text-green-500' : 'text-red-500'} />
              <span className="text-sm font-bold uppercase tracking-tight">{toast.message}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showBlankNotifications && (
          <GuestNotificationsView onBack={() => setShowBlankNotifications(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showBlankTools && (
          <BlankPageView 
            title={t('settings')}
            onBack={() => setShowBlankTools(false)} 
            icon={Settings}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {activeChatRecipient && activeChatProduct && (
          <ChatView 
            recipient={activeChatRecipient} 
            product={activeChatProduct}
            onBack={() => {
              setActiveChatRecipient(null);
              setActiveChatProduct(null);
            }} 
          />
        )}
      </AnimatePresence>

      {!isKeyboardVisible && (
        <NavBar 
          activeTab={activeTab} 
          unreadMessagesCount={unreadMessagesCount}
          setActiveTab={handleTabChange} 
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
