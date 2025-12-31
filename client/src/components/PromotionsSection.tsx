import { Button } from '@/components/ui/button';
import { Gift } from 'lucide-react';

export default function PromotionsSection() {
  return (
    <section className="section-padding bg-background">
      <div className="container">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#003D5C] to-primary p-8 md:p-16">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <svg
              className="w-full h-full"
              viewBox="0 0 1200 400"
              preserveAspectRatio="xMidYMid slice"
            >
              <defs>
                <pattern id="wave" x="0" y="0" width="120" height="120" patternUnits="userSpaceOnUse">
                  <path
                    d="M0,60 Q30,30 60,60 T120,60"
                    stroke="white"
                    strokeWidth="2"
                    fill="none"
                  />
                </pattern>
              </defs>
              <rect width="1200" height="400" fill="url(#wave)" />
            </svg>
          </div>

          {/* Content */}
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            {/* Left Side - Text */}
            <div className="flex-1 text-white">
              <div className="flex items-center gap-3 mb-4">
                <Gift className="w-8 h-8" />
                <span className="text-lg font-semibold">عرض خاص محدود</span>
              </div>

              <h2 className="text-3xl md:text-4xl font-bold mb-4 leading-tight">
                خصم 20% على أول طلب
              </h2>

              <p className="text-lg text-blue-100 mb-6 leading-relaxed">
                استمتع بخصم حصري على أول طلب ليك وجرب طعم السمك الإسكندراني الأصلي
              </p>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  className="bg-white text-[#003D5C] hover:bg-gray-100 font-semibold px-8 py-6 text-lg"
                >
                  اطلب الآن
                </Button>
                <Button
                  variant="outline"
                  className="border-white text-white hover:bg-white/10 font-semibold px-8 py-6 text-lg"
                >
                  شروط العرض
                </Button>
              </div>
            </div>

            {/* Right Side - Promo Code */}
            <div className="flex-1 flex justify-center">
              <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-8 text-center">
                <p className="text-white/80 text-sm mb-3">كود الخصم</p>
                <div className="bg-white text-[#003D5C] px-6 py-4 rounded-lg font-bold text-2xl tracking-widest mb-4">
                  OCEAN20
                </div>
                <p className="text-white/80 text-sm">
                  انسخ الكود واستخدمه عند الدفع
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
