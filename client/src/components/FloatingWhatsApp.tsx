import { motion } from 'framer-motion';
import { useState } from 'react';
import { X, MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function FloatingWhatsApp() {
    const [isExpanded, setIsExpanded] = useState(false);
    const { i18n } = useTranslation();
    const isArabic = i18n.language === 'ar';

    const whatsappNumber = '201234567890'; // Replace with actual number
    const defaultMessage = isArabic
        ? 'مرحباً! محتاج مساعدة في طلب الأسماك من أوشن 🐟'
        : 'Hello! I need help with ordering fish from Ocean 🐟';

    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(defaultMessage)}`;

    return (
        <div className="fixed bottom-6 right-4 z-30 flex flex-col items-end gap-3">
            {/* Tooltip / Chat Bubble */}
            {isExpanded && (
                <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.9 }}
                    className="bg-card dark:bg-[#1F3240] rounded-2xl shadow-2xl border border-border p-4 max-w-[280px]"
                >
                    {/* Close Button */}
                    <button
                        onClick={() => setIsExpanded(false)}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-muted-foreground/20 rounded-full flex items-center justify-center hover:bg-muted-foreground/40 transition-colors"
                    >
                        <X className="w-3 h-3 text-foreground" />
                    </button>

                    {/* Header */}
                    <div className="flex items-center gap-3 mb-3 pb-3 border-b border-border">
                        <div className="w-10 h-10 rounded-full bg-[#25D366] flex items-center justify-center">
                            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                            </svg>
                        </div>
                        <div>
                            <div className="font-bold text-foreground text-sm">
                                {isArabic ? 'خدمة العملاء' : 'Customer Support'}
                            </div>
                            <div className="text-xs text-green-500 flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                {isArabic ? 'متاحين الآن' : 'Online now'}
                            </div>
                        </div>
                    </div>

                    {/* Message */}
                    <p className="text-sm text-muted-foreground mb-4">
                        {isArabic
                            ? 'أهلاً! 👋 محتاج مساعدة؟ تواصل معانا على واتساب وهنرد عليك فوراً.'
                            : 'Hi! 👋 Need help? Contact us on WhatsApp and we\'ll respond instantly.'}
                    </p>

                    {/* CTA Button */}
                    <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 w-full py-3 bg-[#25D366] hover:bg-[#20BD5A] text-white rounded-xl font-bold transition-all shadow-lg"
                    >
                        <MessageCircle className="w-5 h-5" />
                        {isArabic ? 'ابدأ المحادثة' : 'Start Chat'}
                    </a>
                </motion.div>
            )}

            {/* Main Button */}
            <motion.button
                onClick={() => setIsExpanded(!isExpanded)}
                className="w-14 h-14 rounded-full bg-[#25D366] hover:bg-[#20BD5A] text-white shadow-lg flex items-center justify-center transition-all hover:scale-110"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                animate={{
                    boxShadow: isExpanded
                        ? '0 4px 20px rgba(37, 211, 102, 0.4)'
                        : '0 4px 15px rgba(37, 211, 102, 0.3)'
                }}
            >
                <motion.div
                    animate={{ rotate: isExpanded ? 90 : 0 }}
                    transition={{ duration: 0.2 }}
                >
                    {isExpanded ? (
                        <X className="w-6 h-6" />
                    ) : (
                        <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                        </svg>
                    )}
                </motion.div>
            </motion.button>

            {/* Pulse Effect */}
            {!isExpanded && (
                <motion.div
                    className="absolute bottom-0 right-0 w-14 h-14 rounded-full bg-[#25D366]/30"
                    animate={{ scale: [1, 1.4, 1.4], opacity: [0.7, 0, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                />
            )}
        </div>
    );
}
