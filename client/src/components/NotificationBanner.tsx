import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X } from 'lucide-react';
import { useNotifications, useNotificationOptIn } from '@/hooks/useNotifications';

export default function NotificationBanner() {
    const [isVisible, setIsVisible] = useState(false);
    const { permission, isSupported, requestPermission } = useNotifications();
    const { hasOptedIn, optIn, optOut } = useNotificationOptIn();

    // Show banner after 5 seconds if user hasn't opted in and permission is default
    useEffect(() => {
        if (!isSupported || hasOptedIn || permission === 'granted' || permission === 'denied') {
            return;
        }

        const timer = setTimeout(() => {
            setIsVisible(true);
        }, 5000);

        return () => clearTimeout(timer);
    }, [isSupported, hasOptedIn, permission]);

    const handleEnable = async () => {
        const result = await requestPermission();
        if (result === 'granted') {
            optIn();
            // Show a welcome notification
            new Notification('🐟 مرحباً بك في أوشن!', {
                body: 'هنبلغك بكل جديد في طلبك',
                icon: '/images/logo.png',
            });
        }
        setIsVisible(false);
    };

    const handleDismiss = () => {
        optOut();
        setIsVisible(false);
    };

    if (!isSupported) return null;

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0, y: 100 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 100 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                    className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50"
                >
                    <div className="bg-card dark:bg-[#1F3240] rounded-2xl shadow-2xl border border-border overflow-hidden">
                        {/* Header */}
                        <div className="bg-primary/10 px-4 py-3 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                                    <Bell className="w-5 h-5 text-primary-foreground" />
                                </div>
                                <span className="font-bold text-foreground">تفعيل الإشعارات</span>
                            </div>
                            <button
                                onClick={handleDismiss}
                                className="text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-4">
                            <p className="text-muted-foreground text-sm mb-4">
                                فعّل الإشعارات عشان تعرف حالة طلبك لحظة بلحظة!
                                هنبلغك لما الطلب يتأكد، يتحضر، ويوصلك.
                            </p>

                            <div className="flex gap-2">
                                <button
                                    onClick={handleEnable}
                                    className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-medium py-2.5 px-4 rounded-xl transition-colors"
                                >
                                    تفعيل الإشعارات
                                </button>
                                <button
                                    onClick={handleDismiss}
                                    className="px-4 py-2.5 text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    لاحقاً
                                </button>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
