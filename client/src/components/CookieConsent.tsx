import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cookie, X, Check, Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const COOKIE_CONSENT_KEY = 'ocean_cookie_consent';

export default function CookieConsent() {
    const [isVisible, setIsVisible] = useState(false);
    const { i18n } = useTranslation();
    const isArabic = i18n.language === 'ar' || i18n.language?.startsWith('ar');

    useEffect(() => {
        // Check if user has already accepted/declined cookies
        const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
        if (!consent) {
            // Delay showing the banner for better UX
            const timer = setTimeout(() => {
                setIsVisible(true);
            }, 2000);
            return () => clearTimeout(timer);
        }
    }, []);

    const handleAccept = () => {
        localStorage.setItem(COOKIE_CONSENT_KEY, 'accepted');
        setIsVisible(false);
    };

    const handleDecline = () => {
        localStorage.setItem(COOKIE_CONSENT_KEY, 'declined');
        setIsVisible(false);
    };

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6"
                >
                    <div className="max-w-4xl mx-auto bg-card dark:bg-[#1F3240] rounded-2xl shadow-2xl border border-border p-6 backdrop-blur-sm">
                        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
                            {/* Icon */}
                            <div className="flex-shrink-0 w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                                <Cookie className="w-6 h-6 text-primary" />
                            </div>

                            {/* Content */}
                            <div className="flex-1">
                                <h3 className="font-bold text-foreground text-lg mb-1">
                                    {isArabic ? '🍪 نستخدم ملفات تعريف الارتباط' : '🍪 We Use Cookies'}
                                </h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                    {isArabic
                                        ? 'نستخدم ملفات تعريف الارتباط لتحسين تجربتك. تساعدنا هذه الملفات على فهم كيفية استخدامك للموقع وتقديم محتوى مخصص لك.'
                                        : 'We use cookies to enhance your experience. These help us understand how you use our site and deliver personalized content.'}
                                </p>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-wrap gap-2 w-full md:w-auto">
                                <button
                                    onClick={handleAccept}
                                    className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-primary text-primary-foreground font-medium py-2.5 px-4 rounded-lg hover:bg-primary/90 transition-colors"
                                >
                                    <Check className="w-4 h-4" />
                                    {isArabic ? 'موافق' : 'Accept'}
                                </button>
                                <button
                                    onClick={handleDecline}
                                    className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-muted dark:bg-[#283639] text-foreground font-medium py-2.5 px-4 rounded-lg hover:bg-muted/80 transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                    {isArabic ? 'رفض' : 'Decline'}
                                </button>
                            </div>
                        </div>

                        {/* Privacy Link */}
                        <div className="mt-4 pt-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                            <span>
                                {isArabic
                                    ? 'بالضغط على "موافق"، فإنك توافق على سياسة الخصوصية الخاصة بنا.'
                                    : 'By clicking "Accept", you agree to our Privacy Policy.'}
                            </span>
                            <a href="/privacy" className="text-primary hover:underline flex items-center gap-1">
                                <Settings className="w-3 h-3" />
                                {isArabic ? 'إعدادات الخصوصية' : 'Privacy Settings'}
                            </a>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
