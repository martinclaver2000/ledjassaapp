import { useState, ChangeEvent, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Bell, Settings, ChevronLeft, Shield, EyeOff, Eye } from 'lucide-react';
import { signInWithGoogle, signInWithFacebook, signInWithApple } from '../lib/firebase';
import { useI18n } from '../lib/i18n';
import { LeDjassaLogo } from './Logo';
import { type User } from '../types';
import { getStoredUsers, addUser, findUserByEmail, findUserByPhone } from '../lib/storage';

interface LoginViewProps {
  key?: string;
  onSuccess: (user: User) => void;
  onClose: () => void;
  onRegister: () => void;
  onLogin: () => void;
  onBellClick: () => void;
  onToolClick: () => void;
  showExtraIcons?: boolean;
}

export const LoginView = ({ 
  onSuccess, 
  onClose, 
  onRegister, 
  onLogin, 
  onBellClick, 
  onToolClick, 
  showExtraIcons = false 
}: LoginViewProps) => {
  const { locale, t } = useI18n();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const isRTL = locale === 'ar';

  const handleSocialLogin = async (provider: 'google' | 'facebook' | 'apple') => {
    try {
      let result;
      if (provider === 'google') result = await signInWithGoogle();
      else if (provider === 'facebook') result = await signInWithFacebook();
      else result = await signInWithApple();

      const user = result.user;
      
      const storedUsers = getStoredUsers();
      const existingUser = storedUsers.find(u => u.id === user.uid);
      
      let finalUser: User;
      
      if (existingUser) {
        finalUser = existingUser;
      } else {
        finalUser = {
          id: user.uid,
          name: user.displayName || 'User',
          email: user.email || '',
          avatar: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`,
          phone: user.phoneNumber || '',
          location: 'Abidjan',
          memberSince: new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
          rating: 5,
          reviewCount: 0
        };
        addUser(finalUser);
      }
      
      onSuccess(finalUser);
      setIsSheetOpen(false);
    } catch (error) {
      console.error('Social login error:', error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: '100%' }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: '100%' }}
      className="fixed inset-0 bg-white text-brand-dark z-[2000] flex flex-col pb-16"
    >
      <div className={`p-4 landscape:p-0 flex items-center justify-between ${isRTL ? 'flex-row-reverse' : ''}`}>
        <button onClick={onClose} className={`p-2 ${isRTL ? '-mr-2' : '-ml-2'} text-brand-dark landscape:pt-4 landscape:pl-6 opacity-70 hover:opacity-100 transition-opacity`}>
          <X size={24} />
        </button>
        <div className={`flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
          {showExtraIcons && (
            <>
              <button onClick={onBellClick} className="p-2 text-gray-400 hover:text-brand-primary transition-colors">
                <Bell size={20} />
              </button>
              <button onClick={onToolClick} className="p-2 text-gray-400 hover:text-brand-primary transition-colors">
                <Settings size={20} />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex-1 px-8 pt-10 landscape:pt-0 flex flex-col landscape:flex-row items-center justify-center landscape:justify-around text-center max-w-5xl mx-auto w-full gap-8 landscape:gap-16 pb-12">
        <div className="flex flex-col items-center landscape:flex-1">
          <div className="mb-8 landscape:mb-4">
            <LeDjassaLogo size={80} className="text-brand-primary landscape:scale-75" />
          </div>
          
          <h2 className="text-xl landscape:text-3xl font-bold text-brand-dark mb-3 uppercase tracking-tight">
            LeDjassa
          </h2>
          
          <p className="text-sm landscape:text-base text-gray-500 mb-8 landscape:mb-0 max-w-xs leading-relaxed">
            {t('loginPrompt')}
          </p>
        </div>
        
        <div className="flex flex-col items-center w-full max-w-[280px] landscape:max-w-xs landscape:flex-1">
          <button 
            onClick={() => setIsSheetOpen(true)}
            className="w-full bg-brand-primary text-white text-xs font-bold py-3.5 rounded-none uppercase tracking-widest hover:bg-brand-primary/90 transition-colors shadow-lg shadow-brand-primary/20 mb-6"
          >
            {t('loginAction')}
          </button>
          
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">
            Powered by LeDjassa Group
          </p>
        </div>
      </div>

      <AnimatePresence>
        {isSheetOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSheetOpen(false)}
              className="fixed inset-0 bg-brand-dark/20 z-[150] backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ y: "100%", x: 0 }}
              animate={{ y: 0, x: 0 }}
              exit={{ y: "100%", x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 h-auto landscape:h-full landscape:top-0 landscape:left-auto landscape:w-[400px] bg-white rounded-t-[40px] landscape:rounded-t-none landscape:rounded-l-[40px] z-[160] flex flex-col p-8 pt-4 pb-10 text-brand-dark shadow-[0_-12px_48px_rgba(244,115,13,0.12)] border-t-2 landscape:border-t-0 landscape:border-l-2 border-brand-primary/5"
            >
              <div className="w-12 h-1.5 bg-gray-100 rounded-full mx-auto mb-4 shrink-0 landscape:hidden" />
              
              <div className="flex-1 flex flex-col">
                <div className="mb-4">
                  <h3 className="text-center font-bold uppercase text-[10px] tracking-widest text-brand-primary mb-6">
                    {t('socialLoginTitle')}
                  </h3>
                  
                  <div className="flex justify-center gap-5 mb-8">
                    <button onClick={() => handleSocialLogin('facebook')} className="w-12 h-12 rounded-full bg-white border-2 border-brand-primary flex items-center justify-center hover:bg-orange-50 transition-all shadow-sm text-[#1877F2]">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                      </svg>
                    </button>
                    <button onClick={() => handleSocialLogin('google')} className="w-12 h-12 rounded-full bg-white border-2 border-brand-primary flex items-center justify-center hover:bg-orange-50 transition-all shadow-sm">
                      <svg width="20" height="20" viewBox="0 0 24 24">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                      </svg>
                    </button>
                    <button onClick={() => handleSocialLogin('apple')} className="w-12 h-12 rounded-full bg-white border-2 border-brand-primary flex items-center justify-center hover:bg-orange-50 transition-all shadow-sm text-black">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M17.05 20.28c-.96.95-2.06 1.9-3.37 1.9-1.27 0-1.62-.77-3.14-.77-1.55 0-1.93.75-3.14.77-1.28.02-2.32-.97-3.3-2.38-2.02-2.88-1.55-7.14.43-9.98 1-1.42 2.15-2.28 3.39-2.28 1.25 0 2.45.85 3.19.85.74 0 2.22-.97 3.65-.82 1.5.15 2.65.68 3.42 1.8-3.15 1.83-2.65 6.08 1 7.82-.9 2-2 3.8-2.9 5v-.01z" />
                      </svg>
                    </button>
                  </div>
                </div>
                
                <div className="space-y-3 mb-6">
                  <button onClick={onRegister} className="w-full bg-brand-primary text-white font-bold py-[18px] rounded-[24px] text-[13px] uppercase tracking-widest shadow-lg shadow-brand-primary/20 transition-all active:scale-[0.98] hover:bg-brand-primary/90">
                    {t('register')}
                  </button>
                  <button onClick={onLogin} className="w-full bg-transparent text-brand-primary font-bold py-[18px] rounded-[24px] text-[13px] uppercase tracking-widest transition-all active:scale-[0.98] border border-brand-primary">
                    {t('login')}
                  </button>
                </div>
                
                <p className="text-[10px] text-gray-400 text-center leading-tight px-6 font-medium mt-auto">
                  {t('termsAgreement')}
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export const PhoneAuthView = ({ onClose, onSuccess, onOtpVerified, initialPhoneNumber = '' }: { onClose: () => void, onSuccess: (user: User) => void, onOtpVerified?: () => void, initialPhoneNumber?: string, key?: string }) => {
  const { t, locale } = useI18n();
  const [step, setStep] = useState<'PHONE' | 'OTP'>(initialPhoneNumber ? 'OTP' : 'PHONE');
  const [phoneNumber, setPhoneNumber] = useState(initialPhoneNumber);
  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(initialPhoneNumber ? 60 : 0); 
  const [isSending, setIsSending] = useState(false);
  const [sendMethod, setSendMethod] = useState<'WHATSAPP' | 'SMS'>('WHATSAPP');
  const [smsAttempts, setSmsAttempts] = useState(0);
  const [showLimitReached, setShowLimitReached] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handlePhoneChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const cleanValue = value.replace(/\D/g, '');
    if (cleanValue.length <= 10) {
      setPhoneNumber(cleanValue);
    }
  };

  const formatDisplayPhone = (value: string) => {
    const clean = value.replace(/\D/g, '');
    return clean.match(/.{1,2}/g)?.join(' ') || clean;
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const sendCode = async () => {
    if (phoneNumber.length < 10) return;
    
    if (step === 'OTP') {
      if (smsAttempts >= 3) {
        setShowLimitReached(true);
        return;
      }
      setSmsAttempts(prev => prev + 1);
      setSendMethod('SMS');
    } else {
      setSendMethod('WHATSAPP');
    }

    setIsSending(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    setStep('OTP');
    setTimer(60);
    setIsSending(false);
  };

  const verifyCode = async () => {
    if (otp.length !== 6) return;
    setIsSending(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      const fullPhone = `+225${phoneNumber}`;
      
      if (onOtpVerified) {
        onOtpVerified();
        return;
      }

      const existingUser = findUserByPhone(fullPhone);

      if (existingUser) {
        onSuccess(existingUser);
      } else {
        const userId = `user_${Date.now()}`;
        const newUser: User = {
          id: userId,
          name: `User_${phoneNumber.slice(-4)}`,
          email: `${phoneNumber}@ledjassa.ci`,
          phone: fullPhone,
          location: 'Abidjan',
          memberSince: new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
          rating: 5,
          reviewCount: 0
        };
        addUser(newUser);
        onSuccess(newUser);
      }
    } catch (error) {
      console.error("Auth error:", error);
    } finally {
      setIsSending(false);
    }
  };

  const isRTL = locale === 'ar';

  return (
    <motion.div
      initial={{ opacity: 0, x: '100%' }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: '100%' }}
      transition={{ type: "spring", damping: 30, stiffness: 300 }}
      className={`fixed inset-0 bg-white text-brand-dark z-[2000] flex flex-col p-6 pb-16 overflow-hidden ${isRTL ? 'text-right' : 'text-left'}`}
    >
      <div className={`flex justify-start mb-6 pt-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
        <button onClick={onClose} className="p-2 -ml-2 text-brand-dark hover:opacity-70 transition-opacity">
          <ChevronLeft size={28} className={isRTL ? 'rotate-180' : ''} />
        </button>
      </div>
      <div className="flex-1 flex flex-col max-w-lg mx-auto w-full">
        <AnimatePresence mode="wait">
          {step === 'PHONE' ? (
            <motion.div key="phone-step" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex-1 flex flex-col">
              <h1 className="text-[32px] font-bold mb-4 leading-tight">{t('enterPhone')}</h1>
              <p className="text-gray-400 text-sm font-medium mb-10 px-1">{t('hidePhoneDesc')}</p>
              <div className="relative mb-3">
                <div className={`bg-gray-100 rounded-2xl flex items-center p-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <span className="text-gray-500 font-medium mr-3">+225</span>
                  <input type="tel" maxLength={14} value={formatDisplayPhone(phoneNumber)} onChange={handlePhoneChange} className={`flex-1 bg-transparent border-none p-0 text-brand-dark font-medium focus:ring-0 outline-none text-lg ${isRTL ? 'text-right' : 'text-left'}`} placeholder="00 00 00 00 00" />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div key="otp-step" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex-1 flex flex-col">
              <h1 className="text-[32px] font-bold mb-4 leading-tight">{t('confirmNumber')}</h1>
              <p className="text-gray-400 text-sm font-medium mb-10 px-1">{t('otpMessage').replace('{phone}', `+225 ${formatDisplayPhone(phoneNumber)}`)}</p>
              <div className="relative mb-3">
                <div className={`bg-gray-100 rounded-2xl flex items-center p-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <input type="text" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} className={`flex-1 bg-transparent border-none p-0 text-brand-dark font-medium tracking-[0.5em] focus:ring-0 outline-none text-xl text-center ${isRTL ? 'text-right' : ''}`} placeholder="••••••" />
                </div>
                <div className="flex flex-col items-center gap-4 mt-8">
                  <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold uppercase tracking-widest text-center">
                    <Shield size={12} className="text-brand-primary" />
                    {sendMethod === 'WHATSAPP' 
                      ? 'OTP CODE SENT ON WHATSAPP' 
                      : `OTP CODE SENT VIA SMS (Attempt ${smsAttempts}/3)`}
                  </div>
                  
                  {showLimitReached && (
                    <motion.p 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-red-500 text-[10px] font-bold uppercase tracking-widest"
                    >
                      Please try creating your account later
                    </motion.p>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="mt-auto pb-10 flex flex-col gap-3">
        {step === 'OTP' && !showLimitReached && (
          <button disabled={isSending || timer > 0} onClick={sendCode} className={`w-full py-[18px] rounded-[24px] font-bold text-[15px] transition-all flex items-center justify-center gap-2 border-2 ${(isSending || timer > 0) ? 'bg-transparent text-gray-300 border-gray-100 cursor-not-allowed' : 'bg-white text-brand-primary border-brand-primary active:scale-[0.98]'}`}>
            {timer > 0 ? `${t('newCode').toUpperCase()} : ${formatTime(timer)}` : t('newCode').toUpperCase()}
          </button>
        )}
        <button disabled={isSending || showLimitReached || (step === 'PHONE' ? phoneNumber.length < 10 : otp.length < 6)} onClick={step === 'PHONE' ? sendCode : verifyCode} className={`w-full py-[18px] rounded-[24px] font-bold text-[15px] transition-all flex items-center justify-center gap-2 ${(isSending || showLimitReached || (step === 'PHONE' ? phoneNumber.length < 10 : otp.length < 6)) ? 'bg-orange-100 text-orange-300 cursor-not-allowed' : 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20 active:scale-[0.98]'}`}>
          {isSending ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : t('continue')}
        </button>
      </div>
    </motion.div>
  );
};

export const EmailLoginView = ({ onClose, onSuccess, onForgotPassword }: { onClose: () => void, onSuccess: (user: User) => void, onForgotPassword: () => void, key?: string }) => {
  const { t } = useI18n();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleEmailLogin = () => {
    if (!identifier || !password) return;
    const cleanId = identifier.trim();
    
    // Look up by email or phone
    const existing = findUserByEmail(cleanId) || findUserByPhone(cleanId);
    if (existing) {
      onSuccess(existing);
    } else {
      // Create user on-the-fly for testing/demo purposes if they don't exist yet!
      const isEmail = cleanId.includes('@');
      const userId = `user_${Date.now()}`;
      const newUser: User = {
        id: userId,
        name: isEmail ? cleanId.split('@')[0] : `User_${cleanId.slice(-4)}`,
        email: isEmail ? cleanId : `${cleanId}@ledjassa.ci`,
        phone: isEmail ? '' : cleanId,
        location: 'Abidjan',
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${userId}`,
        memberSince: new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }),
        rating: 5,
        reviewCount: 0
      };
      addUser(newUser);
      onSuccess(newUser);
    }
  };
  
  return (
    <motion.div initial={{ opacity: 0, x: '100%' }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: '100%' }} transition={{ type: "spring", damping: 30, stiffness: 300 }} className="fixed inset-0 bg-white text-brand-dark z-[2000] flex flex-col p-6 pb-16 overflow-hidden">
      <div className="flex items-center justify-between mb-6 pt-4">
        <button onClick={onClose} className="p-2 -ml-2 text-brand-dark hover:opacity-70 transition-opacity"><X size={28} /></button>
        <button onClick={onForgotPassword} className="text-[14px] font-medium text-gray-500 hover:text-brand-dark transition-colors">{t('forgotPassword')}</button>
      </div>
      <div className="flex-1 flex flex-col landscape:flex-row landscape:items-center landscape:gap-16 max-w-5xl mx-auto w-full">
        <div className="landscape:flex-1">
          <h1 className="text-[32px] landscape:text-[48px] font-bold mb-8 landscape:mb-0 leading-tight">{t('loginTitle')}</h1>
        </div>
        <div className="flex-1 flex flex-col justify-center landscape:flex-1">
          <div className="space-y-4 mb-6">
            <div className="bg-gray-100 rounded-2xl flex items-center p-4">
              <input type="text" value={identifier} onChange={(e) => setIdentifier(e.target.value)} className="flex-1 bg-transparent border-none p-0 text-brand-dark font-medium focus:ring-0 outline-none text-base placeholder:text-gray-400" placeholder={t('loginPhoneOrEmail')} />
            </div>
            <div className="bg-gray-100 rounded-2xl flex items-center p-4">
              <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} className="flex-1 bg-transparent border-none p-0 text-brand-dark font-medium focus:ring-0 outline-none text-base placeholder:text-gray-400" placeholder={t('password')} />
              <button onClick={() => setShowPassword(!showPassword)} className="ml-3 text-gray-400 hover:text-brand-dark transition-colors">{showPassword ? <EyeOff size={24} /> : <Eye size={24} />}</button>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-auto pb-10 landscape:pb-4">
        <button disabled={!identifier || !password} onClick={handleEmailLogin} className={`w-full py-[18px] rounded-[24px] font-bold text-[15px] transition-all ${identifier && password ? 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20 active:scale-[0.98]' : 'bg-orange-100 text-orange-300 cursor-not-allowed'}`}>
          {t('signIn')}
        </button>
      </div>
    </motion.div>
  );
};

export const ForgotPasswordView = ({ onClose, onNext }: { 
  onClose: () => void, 
  onNext: (identifier: string, isPhone: boolean) => void,
  key?: string
}) => {
  const { t, locale } = useI18n();
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);
  const isRTL = locale === 'ar';

  const validate = () => {
    setError('');
    const cleanId = identifier.trim();
    if (!cleanId) return;

    // Detection logic
    const isPhone = /^\d{10}$/.test(cleanId.replace(/\s/g, ''));
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanId);

    if (!isPhone && !isEmail) {
      if (/^\d+$/.test(cleanId.replace(/\s/g, ''))) {
        setError(t('invalidPhone'));
      } else {
        setError(t('invalidEmail'));
      }
      return;
    }

    setIsSending(true);
    // Simulate delay
    setTimeout(() => {
      setIsSending(false);
      onNext(cleanId, isPhone);
    }, 1000);
  };

  const handleIdentifierChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    // Allow spaces for easy typing but we validate clean version
    setIdentifier(val);
    if (error) setError('');
  };

  return (
    <motion.div initial={{ opacity: 0, x: '100%' }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: '100%' }} transition={{ type: "spring", damping: 30, stiffness: 300 }} className={`fixed inset-0 bg-white text-brand-dark z-[2000] flex flex-col p-6 pb-16 overflow-hidden ${isRTL ? 'text-right' : 'text-left'}`}>
      <div className={`flex justify-start mb-6 pt-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
        <button onClick={onClose} className="p-2 -ml-2 text-brand-dark hover:opacity-70 transition-opacity">
          <ChevronLeft size={28} className={isRTL ? 'rotate-180' : ''} />
        </button>
      </div>
      <div className="flex-1 flex flex-col max-w-lg mx-auto w-full">
        <h1 className="text-[32px] font-bold mb-4 leading-tight">{t('forgotPasswordTitle')}</h1>
        <p className="text-gray-400 text-sm font-medium mb-10 px-1 leading-relaxed">
          {t('forgotPasswordSubtitle')}
        </p>
        
        <div className="space-y-4">
          <div className={`bg-gray-100 rounded-2xl flex items-center p-4 ${error ? 'border-2 border-red-200' : ''}`}>
            <input 
              type="text" 
              value={identifier} 
              onChange={handleIdentifierChange} 
              className={`flex-1 bg-transparent border-none p-0 text-brand-dark font-medium focus:ring-0 outline-none text-lg ${isRTL ? 'text-right' : 'text-left'}`} 
              placeholder={t('loginPhoneOrEmail')} 
            />
          </div>
          {error && (
            <p className="text-red-500 text-[11px] font-bold uppercase tracking-wider px-2">
              {error}
            </p>
          )}
        </div>
      </div>

      <div className="mt-auto pb-10 flex flex-col gap-3">
        <button 
          disabled={isSending || !identifier.trim()} 
          onClick={validate} 
          className={`w-full py-[18px] rounded-[24px] font-bold text-[15px] transition-all flex items-center justify-center gap-2 ${(isSending || !identifier.trim()) ? 'bg-orange-100 text-orange-300 cursor-not-allowed' : 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20 active:scale-[0.98]'}`}
        >
          {isSending ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : t('continue')}
        </button>
      </div>
    </motion.div>
  );
};

export const ResetLinkSentView = ({ identifier, onClose, onSimulateClick }: { 
  identifier: string, 
  onClose: () => void, 
  onSimulateClick: () => void
}) => {
  const { t, locale } = useI18n();
  const isRTL = locale === 'ar';

  return (
    <motion.div initial={{ opacity: 0, x: '100%' }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: '100%' }} transition={{ type: "spring", damping: 30, stiffness: 300 }} className={`fixed inset-0 bg-white text-brand-dark z-[2001] flex flex-col p-6 pb-16 overflow-hidden ${isRTL ? 'text-right' : 'text-left'}`}>
      <div className={`flex justify-start mb-6 pt-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
        <button onClick={onClose} className="p-2 -ml-2 text-brand-dark hover:opacity-70 transition-opacity text-brand-primary font-bold text-xs uppercase tracking-widest">
           {t('back')}
        </button>
      </div>
      <div className="flex-1 flex flex-col items-center justify-center max-w-lg mx-auto w-full text-center">
        <div className="w-20 h-20 bg-brand-primary/10 rounded-full flex items-center justify-center mb-8">
          <Bell size={40} className="text-brand-primary animate-bounce" />
        </div>
        <h1 className="text-[28px] font-bold mb-4 leading-tight">{t('resetLinkSent')}</h1>
        <p className="text-gray-400 text-sm font-medium px-4 leading-relaxed whitespace-pre-wrap">
          {t('resetLinkSentDesc').replace('{identifier}', identifier)}
        </p>
      </div>

      <div className="mt-auto pb-10 flex flex-col gap-3">
        <button 
          onClick={onSimulateClick} 
          className="w-full py-[18px] rounded-[24px] font-bold text-[13px] border-2 border-brand-primary text-brand-primary uppercase tracking-widest active:scale-[0.98] transition-all bg-brand-primary/5"
        >
          {t('simulateClick')}
        </button>
      </div>
    </motion.div>
  );
};

export const ResetPasswordView = ({ onClose, onSuccess }: { 
  onClose: () => void, 
  onSuccess: (user: User) => void,
  key?: string
}) => {
  const { t, locale } = useI18n();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const isRTL = locale === 'ar';

  const handleReset = async () => {
    if (!password || password !== confirmPassword) return;
    setIsResetting(true);
    
    // Simulate API call and success logic
    setTimeout(() => {
      setIsResetting(false);
      // Retrieve/simulate auth token and login with the first user
      const list = getStoredUsers();
      onSuccess(list[0]);
    }, 2000);
  };

  return (
    <motion.div initial={{ opacity: 0, x: '100%' }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: '100%' }} transition={{ type: "spring", damping: 30, stiffness: 300 }} className={`fixed inset-0 bg-white text-brand-dark z-[2002] flex flex-col p-6 pb-16 overflow-hidden ${isRTL ? 'text-right' : 'text-left'}`}>
      <div className={`flex justify-start mb-6 pt-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
        <button onClick={onClose} className="p-2 -ml-2 text-brand-dark hover:opacity-70 transition-opacity">
          <X size={28} />
        </button>
      </div>
      <div className="flex-1 flex flex-col max-w-lg mx-auto w-full">
        <h1 className="text-[32px] font-bold mb-4 leading-tight">{t('resetPasswordTitle')}</h1>
        <p className="text-gray-400 text-sm font-medium mb-10 px-1 leading-relaxed">
          {t('resetPasswordSubtitle')}
        </p>

        <div className="space-y-4">
          <div className="bg-gray-100 rounded-2xl flex items-center p-4">
            <input 
              type={showPassword ? "text" : "password"} 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              className={`flex-1 bg-transparent border-none p-0 text-brand-dark font-medium focus:ring-0 outline-none text-lg ${isRTL ? 'text-right' : 'text-left'}`} 
              placeholder={t('newPassword')} 
            />
            <button onClick={() => setShowPassword(!showPassword)} className="ml-3 text-gray-400 hover:text-brand-dark transition-colors">
              {showPassword ? <EyeOff size={24} /> : <Eye size={24} />}
            </button>
          </div>
          <div className="bg-gray-100 rounded-2xl flex items-center p-4">
            <input 
              type={showPassword ? "text" : "password"} 
              value={confirmPassword} 
              onChange={(e) => setConfirmPassword(e.target.value)} 
              className={`flex-1 bg-transparent border-none p-0 text-brand-dark font-medium focus:ring-0 outline-none text-lg ${isRTL ? 'text-right' : 'text-left'}`} 
              placeholder={t('confirmNewPassword')} 
            />
          </div>
          {password && confirmPassword && password !== confirmPassword && (
             <p className="text-red-500 text-[10px] font-bold uppercase tracking-widest px-2">Passwords do not match</p>
          )}
        </div>
      </div>

      <div className="mt-auto pb-10">
        <button 
          disabled={isResetting || !password || password !== confirmPassword} 
          onClick={handleReset} 
          className={`w-full py-[18px] rounded-[24px] font-bold text-[15px] transition-all flex items-center justify-center gap-2 ${(isResetting || !password || password !== confirmPassword) ? 'bg-orange-100 text-orange-300 cursor-not-allowed' : 'bg-brand-primary text-white shadow-lg shadow-brand-primary/20 active:scale-[0.98]'}`}
        >
          {isResetting ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : t('continue')}
        </button>
      </div>
    </motion.div>
  );
};
