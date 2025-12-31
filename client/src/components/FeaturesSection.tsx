import { Ship, Anchor, Diamond, ArrowLeft, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';

export default function FeaturesSection() {
  const { i18n } = useTranslation();
  const isArabic = i18n.language === 'ar' || i18n.language?.startsWith('ar');

  const features = [
    {
      icon: Ship,
      titleAr: 'اختر سفينتك',
      titleEn: 'Choose Your Ship',
      descriptionAr: 'تصفح قائمتنا المتنوعة واختر الصندوق الذي يناسب احتياجاتك من الأسماك الطازة.',
      descriptionEn: 'Browse our diverse menu and choose the box that fits your fresh fish needs.',
    },
    {
      icon: Anchor,
      titleAr: 'نحن نبحر',
      titleEn: 'We Set Sail',
      descriptionAr: 'يقوم صيادونا المحترفون بتجهيز طلبك من أفضل المصيد اليومي بعناية فائقة.',
      descriptionEn: 'Our professional fishermen prepare your order from the best daily catch with great care.',
    },
    {
      icon: Diamond,
      titleAr: 'احصل على الكنز',
      titleEn: 'Get the Treasure',
      descriptionAr: 'توصيل سريع ومبرد لباب منزلك، لضمان وصول "الكنز" بأعلى جودة ممكنة.',
      descriptionEn: 'Fast, refrigerated delivery to your door, ensuring the "treasure" arrives in top quality.',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as const },
    },
  };

  return (
    <section className="py-20 px-4 md:px-10 max-w-[1200px] mx-auto">
      <div className="flex flex-col md:flex-row gap-12 items-start">
        {/* Sticky Sidebar with reveal animation */}
        <motion.div
          className="flex-1 flex flex-col gap-4 md:sticky md:top-24"
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <h2 className="text-3xl md:text-4xl font-black text-foreground">
            {isArabic ? 'كيف تبدأ الرحلة؟' : 'How It Works'}
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed">
            {isArabic
              ? 'رحلة بسيطة للحصول على أفضل صيد. نحن نضمن لك الجودة من لحظة الصيد وحتى وصول الطلب لباب منزلك.'
              : 'A simple journey to get the best catch. We guarantee quality from the moment of fishing until delivery.'}
          </p>
          <button className="self-start mt-4 text-primary font-bold hover:underline flex items-center gap-2 group">
            {isArabic ? 'اقرأ المزيد عن معاييرنا' : 'Read more about our standards'}
            {isArabic ? (
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            ) : (
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            )}
          </button>
        </motion.div>

        {/* Feature Cards Grid with stagger animation */}
        <motion.div
          className="flex-[2] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
        >
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                variants={itemVariants}
                whileHover={{ y: -8, transition: { duration: 0.2 } }}
                className="bg-muted dark:bg-[#1F3240] border border-border dark:border-[#1F3240] rounded-2xl p-6 flex flex-col gap-4 hover:border-primary/50 hover:shadow-xl transition-all group cursor-pointer"
              >
                {/* Icon */}
                <div className="w-12 h-12 rounded-full bg-background dark:bg-[#0F1E2A] group-hover:bg-primary/20 group-hover:scale-110 flex items-center justify-center text-primary transition-all">
                  <Icon className="w-6 h-6" />
                </div>

                {/* Content */}
                <div>
                  <h3 className="text-foreground text-xl font-bold mb-2">
                    {isArabic ? feature.titleAr : feature.titleEn}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {isArabic ? feature.descriptionAr : feature.descriptionEn}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
