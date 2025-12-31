import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Smartphone } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface BeforeInstallPromptEvent extends Event {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const INSTALL_PROMPT_KEY = 'ocean_install_prompt_dismissed';
const DISMISSED_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days

export default function InstallPrompt() {
    const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
    const [isVisible, setIsVisible] = useState(false);
    const [isIOS, setIsIOS] = useState(false);
    const [isStandalone, setIsStandalone] = useState(false);
    const { i18n } = useTranslation();
    const isArabic = i18n.language === 'ar' || i18n.language?.startsWith('ar');

    useEffect(() => {
        // Check if already installed as PWA
        const standalone = window.matchMedia('(display-mode: standalone)').matches
            || (window.navigator as any).standalone === true;
        setIsStandalone(standalone);

        if (standalone) return;

        // Check if iOS
        const iOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
        setIsIOS(iOS);

        // Check if dismissed recently
        const dismissedAt = localStorage.getItem(INSTALL_PROMPT_KEY);
        if (dismissedAt && Date.now() - parseInt(dismissedAt) < DISMISSED_DURATION) {
            return;
        }

        // Listen for beforeinstallprompt event (Android/Chrome)
        const handleBeforeInstall = (e: Event) => {
            e.preventDefault();
            setDeferredPrompt(e as BeforeInstallPromptEvent);
            setTimeout(() => setIsVisible(true), 3000); // Show after 3 seconds
        };

        window.addEventListener('beforeinstallprompt', handleBeforeInstall);

        // Show iOS prompt after delay
        if (iOS) {
            setTimeout(() => setIsVisible(true), 5000);
        }

        return () => {
            window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
        };
    }, []);

    const handleInstall = async () => {
        if (deferredPrompt) {
            await deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            if (outcome === 'accepted') {
                setIsVisible(false);
            }
            setDeferredPrompt(null);
        }
    };

    const handleDismiss = () => {
        localStorage.setItem(INSTALL_PROMPT_KEY, Date.now().toString());
        setIsVisible(false);
    };

    if (isStandalone || !isVisible) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 100, opacity: 0 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="fixed bottom-20 left-4 right-4 md:left-auto md:right-4 md:max-w-sm z-50"
            >
                <div className="bg-gradient-to-r from-cyan-600 to-teal-600 rounded-2xl shadow-2xl p-4 text-white">
                    <div className="flex items-start gap-3">
                        {/* Icon */}
                        <div className="flex-shrink-0 w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                            <Smartphone className="w-6 h-6" />
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                            <h3 className="font-bold text-lg mb-1">
                                {isArabic ? 'أضف التطبيق للشاشة الرئيسية' : 'Add to Home Screen'}
                            </h3>
                            <p className="text-sm text-white/80 leading-snug">
                                {isIOS
                                    ? (isArabic
                                        ? 'اضغط على زر المشاركة ثم "إضافة للشاشة الرئيسية"'
                                        : 'Tap Share then "Add to Home Screen"')
                                    : (isArabic
                                        ? 'تصفح بشكل أسرع واطلب في أي وقت!'
                                        : 'Browse faster and order anytime!')
                                }
                            </p>
                        </div>

                        {/* Close button */}
                        <button
                            onClick={handleDismiss}
                            className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/20 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Actions */}
                    {!isIOS && deferredPrompt && (
                        <div className="mt-3 flex gap-2">
                            <button
                                onClick={handleInstall}
                                className="flex-1 bg-white text-cyan-700 font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 hover:bg-white/90 transition-colors"
                            >
                                <Download className="w-5 h-5" />
                                {isArabic ? 'تثبيت الآن' : 'Install Now'}
                            </button>
                        </div>
                    )}

                    {isIOS && (
                        <div className="mt-3 flex items-center justify-center gap-2 text-sm text-white/70">
                            <span>📤</span>
                            <span>{isArabic ? 'ثم' : 'then'}</span>
                            <span>➕</span>
                        </div>
                    )}
                </div>
            </motion.div>
        </AnimatePresence>
    );
}
