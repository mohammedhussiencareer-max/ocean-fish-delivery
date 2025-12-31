import { useLocation } from 'wouter';
import { motion } from 'framer-motion';
import { CheckCircle, ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';

export default function HeroSection() {
    const [, setLocation] = useLocation();
    const { t, i18n } = useTranslation();
    const isArabic = i18n.language === 'ar' || i18n.language?.startsWith('ar');

    return (
        <header className="relative w-full min-h-[600px] bg-background dark:bg-[#0F1E2A] overflow-hidden flex items-center">
            {/* Background Gradient Overlay - Enhanced for better text readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background/60 dark:from-[#0F1E2A] dark:via-[#0F1E2A]/90 dark:to-[#0F1E2A]/70 z-0"></div>

            <div className="max-w-[1440px] mx-auto px-4 md:px-10 py-12 md:py-20 w-full relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    {/* Left Side - Text Content */}
                    <motion.div
                        className={`flex flex-col items-start gap-6 order-2 lg:order-1 ${isArabic ? 'text-right' : 'text-left'}`}
                        initial="hidden"
                        animate="visible"
                        variants={{
                            hidden: { opacity: 0 },
                            visible: {
                                opacity: 1,
                                transition: {
                                    staggerChildren: 0.15,
                                },
                            },
                        }}
                    >
                        <motion.h1
                            className="text-4xl md:text-5xl lg:text-6xl font-black text-foreground leading-tight"
                            variants={{
                                hidden: { opacity: 0, y: 30 },
                                visible: {
                                    opacity: 1,
                                    y: 0,
                                    transition: { duration: 0.6, ease: [0.25, 0.1, 0.25, 1] as const }
                                },
                            }}
                        >
                            {t('home.hero.title')}
                        </motion.h1>
                        <motion.p
                            className="text-muted-foreground text-lg md:text-xl font-light leading-relaxed max-w-lg"
                            variants={{
                                hidden: { opacity: 0, y: 20 },
                                visible: {
                                    opacity: 1,
                                    y: 0,
                                    transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as const }
                                },
                            }}
                        >
                            {t('home.hero.description')}
                        </motion.p>

                        {/* Price & CTA */}
                        <motion.div
                            className="flex items-center gap-6 mt-4 flex-wrap"
                            variants={{
                                hidden: { opacity: 0, y: 20 },
                                visible: {
                                    opacity: 1,
                                    y: 0,
                                    transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as const }
                                },
                            }}
                        >
                            <motion.span
                                className="text-[#B8860B] text-4xl md:text-5xl font-bold"
                                animate={{ scale: [1, 1.05, 1] }}
                                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                            >
                                80 {t('common.currency')}
                            </motion.span>
                            <motion.div
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                <Button
                                    onClick={() => setLocation('/menu')}
                                    className="bg-primary hover:bg-primary/80 text-white px-8 py-3 rounded-lg font-bold text-lg shadow-lg transition-all flex items-center gap-2"
                                >
                                    {t('home.hero.cta')}
                                    {isArabic ? <ArrowLeft className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
                                </Button>
                            </motion.div>
                        </motion.div>
                    </motion.div>

                    {/* Right Side - Circular Image */}
                    <motion.div
                        className="relative order-1 lg:order-2 flex justify-center lg:justify-end items-center"
                        initial={{ opacity: 0, scale: 0.8, x: 50 }}
                        animate={{ opacity: 1, scale: 1, x: 0 }}
                        transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] as const, delay: 0.3 }}
                    >
                        {/* Glow Effect */}
                        <motion.div
                            className="absolute w-[300px] h-[300px] md:w-[450px] md:h-[450px] bg-gradient-to-tr from-primary to-primary rounded-full blur-2xl opacity-20 -z-10"
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                        ></motion.div>

                        <div className="relative w-full max-w-[400px] md:max-w-[500px] aspect-square">
                            {/* Rotated Background Shape */}
                            <motion.div
                                className="absolute top-10 left-10 right-0 bottom-0 bg-gradient-to-br from-primary to-primary rounded-3xl -z-10 opacity-80 hidden md:block"
                                initial={{ rotate: 0 }}
                                animate={{ rotate: 3 }}
                                transition={{ duration: 1, ease: "easeOut" }}
                            ></motion.div>

                            {/* Main Circular Image */}
                            <motion.div
                                className="w-full h-full rounded-full overflow-hidden border-4 border-muted dark:border-[#1F3240] shadow-2xl relative z-10"
                                whileHover={{ scale: 1.02 }}
                                transition={{ type: 'spring' as const, stiffness: 200 }}
                            >
                                <img
                                    src="/images/hero-grilled-fish.png"
                                    alt={isArabic ? 'سمك مشوي طازج' : 'Fresh Grilled Fish'}
                                    className="w-full h-full object-cover scale-110"
                                />
                            </motion.div>

                            {/* Verified Badge */}
                            <motion.div
                                className="absolute -top-4 -right-4 bg-muted dark:bg-[#1F3240] border border-border dark:border-[#283639] p-3 rounded-xl shadow-xl z-20"
                                initial={{ scale: 0, rotate: -180 }}
                                animate={{ scale: 1, rotate: 0 }}
                                transition={{ type: 'spring' as const, stiffness: 200, delay: 0.8 }}
                            >
                                <motion.div
                                    animate={{ y: [0, -5, 0] }}
                                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                >
                                    <CheckCircle className="w-8 h-8 text-primary" />
                                </motion.div>
                            </motion.div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </header>
    );
}

