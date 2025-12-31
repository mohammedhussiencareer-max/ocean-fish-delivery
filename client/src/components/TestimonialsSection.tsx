import { Quote, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';

export default function TestimonialsSection() {
  const { i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';
  const [currentIndex, setCurrentIndex] = useState(0);

  const testimonials = [
    {
      id: 1,
      nameAr: 'أحمد السالم',
      nameEn: 'Ahmed Al-Salem',
      roleAr: 'عميل مميز',
      roleEn: 'Premium Customer',
      initialAr: 'أ',
      initialEn: 'A',
      rating: 5,
      contentAr: 'أفضل تجربة مأكولات بحرية جربتها في حياتي. التغليف كان ممتازاً والأسماك وصلت طازجة وكأنها اصطيدت للتو. شكراً أوشن!',
      contentEn: 'Best seafood experience I\'ve ever had. The packaging was excellent and the fish arrived fresh as if just caught. Thanks Ocean!',
    },
    {
      id: 2,
      nameAr: 'سارة عبدالله',
      nameEn: 'Sara Abdullah',
      roleAr: 'مشتركة منذ 2023',
      roleEn: 'Subscriber since 2023',
      initialAr: 'س',
      initialEn: 'S',
      rating: 5,
      contentAr: 'خدمة الاشتراكات الشهرية وفرت علي الكثير من الوقت. جودة لا تضاهى وتنوع رائع في الخيارات كل أسبوع.',
      contentEn: 'The monthly subscription service saved me so much time. Unmatched quality and great variety of options every week.',
    },
    {
      id: 3,
      nameAr: 'محمد الشريف',
      nameEn: 'Mohammed Al-Sharif',
      roleAr: 'شيف محترف',
      roleEn: 'Professional Chef',
      initialAr: 'م',
      initialEn: 'M',
      rating: 5,
      contentAr: 'كشيف محترف، أقدر جودة المنتج. أوشن يقدمون أفضل جودة أسماك في السوق. أنصح بهم لكل محبي السي فود.',
      contentEn: 'As a professional chef, I appreciate product quality. Ocean delivers the best fish quality in the market. Highly recommended!',
    },
    {
      id: 4,
      nameAr: 'فاطمة حسن',
      nameEn: 'Fatima Hassan',
      roleAr: 'أم لعائلة من 5 أفراد',
      roleEn: 'Mother of 5',
      initialAr: 'ف',
      initialEn: 'F',
      rating: 5,
      contentAr: 'سهّل علي حياتي جداً! التوصيل سريع والأسماك طازة دايماً. أولادي بيحبوا السمك من أوشن.',
      contentEn: 'Made my life so much easier! Fast delivery and always fresh fish. My kids love fish from Ocean.',
    },
  ];

  // Auto-slide every 5 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [testimonials.length]);

  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const goToPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const currentTestimonial = testimonials[currentIndex];

  return (
    <motion.section
      className="py-20 px-4 md:px-10 max-w-[1000px] mx-auto text-center"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6 }}
    >
      <h2 className="text-3xl font-black text-foreground mb-4">
        {isArabic ? 'ماذا يقول البحارة؟' : 'What Do Our Sailors Say?'}
      </h2>
      <p className="text-muted-foreground mb-12">
        {isArabic ? 'آراء عملائنا الكرام' : 'Reviews from our valued customers'}
      </p>

      {/* Carousel Container */}
      <div className="relative">
        {/* Navigation Arrows */}
        <button
          onClick={goToPrev}
          className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 w-12 h-12 rounded-full bg-background dark:bg-[#1F3240] border border-border shadow-lg flex items-center justify-center text-foreground hover:bg-primary hover:text-primary-foreground transition-all hidden md:flex"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={goToNext}
          className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 w-12 h-12 rounded-full bg-background dark:bg-[#1F3240] border border-border shadow-lg flex items-center justify-center text-foreground hover:bg-primary hover:text-primary-foreground transition-all hidden md:flex"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Testimonial Card */}
        <div className="overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentTestimonial.id}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] as const }}
              className="bg-muted dark:bg-[#1F3240] p-8 md:p-12 rounded-3xl relative border border-border dark:border-[#1F3240] shadow-xl"
            >
              {/* Large Quote Icon */}
              <Quote className="absolute top-6 right-6 w-16 h-16 text-primary/10" />

              {/* Stars */}
              <div className="flex justify-center gap-1 mb-6">
                {[...Array(currentTestimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>

              {/* Testimonial Content */}
              <p className="text-foreground text-xl md:text-2xl font-medium leading-relaxed mb-8 relative z-10 max-w-2xl mx-auto">
                "{isArabic ? currentTestimonial.contentAr : currentTestimonial.contentEn}"
              </p>

              {/* Author Info */}
              <div className="flex items-center gap-4 justify-center">
                {/* Avatar with Initial */}
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-primary-foreground font-bold text-xl shadow-lg">
                  {isArabic ? currentTestimonial.initialAr : currentTestimonial.initialEn}
                </div>
                <div className={isArabic ? "text-right" : "text-left"}>
                  <div className="text-foreground font-bold text-lg">
                    {isArabic ? currentTestimonial.nameAr : currentTestimonial.nameEn}
                  </div>
                  <div className="text-muted-foreground text-sm">
                    {isArabic ? currentTestimonial.roleAr : currentTestimonial.roleEn}
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Dots Navigation */}
        <div className="flex justify-center gap-2 mt-8">
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${index === currentIndex
                  ? 'bg-primary w-8'
                  : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
                }`}
            />
          ))}
        </div>
      </div>
    </motion.section>
  );
}
