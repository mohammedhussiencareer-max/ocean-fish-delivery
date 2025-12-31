import { useState, useMemo, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShoppingBag,
    CheckCircle,
    ArrowRight,
    ArrowLeft,
    MapPin,
    Clock,
    CreditCard,
    Wallet,
    Banknote,
    Calendar,
    Truck,
    Tag,
    Loader2,
    Sparkles,
    X,
    User,
    Phone,
    Mail,
    FileText,
    Shield,
    Lock,
    Star,
    Gift,
    PartyPopper,
    Copy,
    ExternalLink,
    ChevronRight,
    ChevronLeft,
    Navigation,
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import OrderSummary from '@/components/OrderSummary';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';
import { saveCustomerAfterOrder } from '@/hooks/useCustomerData';
import LocationPickerMap from '@/components/LocationPickerMap';

// Bilingual delivery time options
const deliveryTimeOptionsData = [
    { id: 'now', labelAr: 'التوصيل الآن', labelEn: 'Deliver Now', sublabelAr: '30-45 دقيقة', sublabelEn: '30-45 mins', icon: Truck },
    { id: 'schedule', labelAr: 'جدولة الطلب', labelEn: 'Schedule Order', sublabelAr: 'اختر الوقت', sublabelEn: 'Choose time', icon: Calendar },
];

// Bilingual payment method options
const paymentMethodsData = [
    { id: 'cash', labelAr: 'كاش عند الاستلام', labelEn: 'Cash on Delivery', icon: Banknote },
    { id: 'card', labelAr: 'بطاقة ائتمان', labelEn: 'Credit Card', icon: CreditCard },
    { id: 'wallet', labelAr: 'محفظة إلكترونية', labelEn: 'E-Wallet', icon: Wallet },
];

// Bilingual scheduled time slots
const timeSlotsData = [
    { ar: '12:00 م - 1:00 م', en: '12:00 PM - 1:00 PM' },
    { ar: '1:00 م - 2:00 م', en: '1:00 PM - 2:00 PM' },
    { ar: '2:00 م - 3:00 م', en: '2:00 PM - 3:00 PM' },
    { ar: '3:00 م - 4:00 م', en: '3:00 PM - 4:00 PM' },
    { ar: '5:00 م - 6:00 م', en: '5:00 PM - 6:00 PM' },
    { ar: '6:00 م - 7:00 م', en: '6:00 PM - 7:00 PM' },
    { ar: '7:00 م - 8:00 م', en: '7:00 PM - 8:00 PM' },
    { ar: '8:00 م - 9:00 م', en: '8:00 PM - 9:00 PM' },
];

// Confetti component
function Confetti() {
    const confettiPieces = useMemo(() =>
        Array.from({ length: 60 }).map((_, i) => ({
            id: i,
            left: Math.random() * 100,
            delay: Math.random() * 1.5,
            duration: 2 + Math.random() * 2,
            color: ['#0891B2', '#F59E0B', '#10B981', '#EF4444', '#8B5CF6', '#EC4899'][Math.floor(Math.random() * 6)],
            size: 6 + Math.random() * 10,
            shape: Math.random() > 0.5 ? 'circle' : 'square',
        })), []);

    return (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
            {confettiPieces.map((piece) => (
                <motion.div
                    key={piece.id}
                    initial={{ y: -20, x: `${piece.left}vw`, opacity: 1, rotate: 0 }}
                    animate={{
                        y: '110vh',
                        opacity: 0,
                        rotate: 720 * (Math.random() > 0.5 ? 1 : -1),
                    }}
                    transition={{
                        duration: piece.duration,
                        delay: piece.delay,
                        ease: 'linear'
                    }}
                    className="absolute"
                    style={{
                        width: piece.size,
                        height: piece.size,
                        backgroundColor: piece.color,
                        borderRadius: piece.shape === 'circle' ? '50%' : '2px',
                    }}
                />
            ))}
        </div>
    );
}

// Step Progress Component
function StepProgress({ currentStep, steps, isArabic }: { currentStep: number; steps: { label: string; icon: any }[]; isArabic: boolean }) {
    return (
        <div className="flex items-center justify-center w-full max-w-md mx-auto mb-8 px-4">
            {steps.map((step, index) => {
                const Icon = step.icon;
                const isCompleted = index < currentStep;
                const isCurrent = index === currentStep;
                const isLast = index === steps.length - 1;

                return (
                    <div key={index} className="flex items-center">
                        <div className="flex flex-col items-center relative z-10">
                            <motion.div
                                initial={{ scale: 0.8 }}
                                animate={{ scale: isCurrent ? 1.1 : 1 }}
                                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all ${isCompleted
                                    ? 'bg-green-500 text-white shadow-lg shadow-green-500/30'
                                    : isCurrent
                                        ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30 ring-4 ring-primary/20'
                                        : 'bg-muted text-muted-foreground'
                                    }`}
                            >
                                {isCompleted ? <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6" /> : <Icon className="w-4 h-4 sm:w-5 sm:h-5" />}
                            </motion.div>
                            <span className={`mt-2 text-[10px] sm:text-xs font-medium text-center whitespace-nowrap ${isCurrent ? 'text-primary' : isCompleted ? 'text-green-500' : 'text-muted-foreground'
                                }`}>
                                {step.label}
                            </span>
                        </div>
                        {!isLast && (
                            <div className="w-12 sm:w-20 h-1 mx-2 sm:mx-3 rounded-full bg-muted overflow-hidden">
                                <motion.div
                                    className="h-full bg-gradient-to-r from-green-500 to-primary"
                                    initial={{ width: '0%' }}
                                    animate={{ width: isCompleted ? '100%' : '0%' }}
                                    transition={{ duration: 0.5 }}
                                />
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
}

// Trust Badges
function TrustBadges({ isArabic }: { isArabic: boolean }) {
    const badges = [
        { icon: Shield, labelAr: 'دفع آمن', labelEn: 'Secure Payment' },
        { icon: Truck, labelAr: 'توصيل سريع', labelEn: 'Fast Delivery' },
        { icon: Star, labelAr: 'طازج 100%', labelEn: '100% Fresh' },
    ];

    return (
        <div className="flex justify-center gap-6 py-4">
            {badges.map((badge, i) => {
                const Icon = badge.icon;
                return (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="flex items-center gap-2 text-muted-foreground"
                    >
                        <Icon className="w-4 h-4 text-primary" />
                        <span className="text-xs">{isArabic ? badge.labelAr : badge.labelEn}</span>
                    </motion.div>
                );
            })}
        </div>
    );
}

export default function Checkout() {
    const { items, totalPrice, clearCart } = useCart();
    const [, setLocation] = useLocation();
    const { i18n } = useTranslation();
    const isArabic = i18n.language === 'ar';
    const [isLoading, setIsLoading] = useState(false);
    const [orderComplete, setOrderComplete] = useState(false);
    const [orderNumber, setOrderNumber] = useState('');
    const [showConfetti, setShowConfetti] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [locationCoords, setLocationCoords] = useState<{ lat: number; lng: number } | null>(null);
    const [isGettingLocation, setIsGettingLocation] = useState(false);

    // Step definitions
    const steps = useMemo(() => [
        { label: isArabic ? 'المعلومات' : 'Info', icon: User },
        { label: isArabic ? 'التوصيل' : 'Delivery', icon: Truck },
        { label: isArabic ? 'الدفع' : 'Payment', icon: CreditCard },
    ], [isArabic]);

    // Derive bilingual options
    const deliveryTimeOptions = useMemo(() =>
        deliveryTimeOptionsData.map(d => ({
            ...d,
            label: isArabic ? d.labelAr : d.labelEn,
            sublabel: isArabic ? d.sublabelAr : d.sublabelEn,
        })), [isArabic]);
    const paymentMethods = useMemo(() =>
        paymentMethodsData.map(p => ({ ...p, label: isArabic ? p.labelAr : p.labelEn })), [isArabic]);
    const timeSlots = useMemo(() =>
        timeSlotsData.map(t => isArabic ? t.ar : t.en), [isArabic]);

    // Form state
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [address, setAddress] = useState('');
    const [notes, setNotes] = useState('');
    const [deliveryTime, setDeliveryTime] = useState('now');
    const [scheduledSlot, setScheduledSlot] = useState('');
    const [paymentMethod, setPaymentMethod] = useState('cash');

    // Coupon state
    const [couponCode, setCouponCode] = useState('');
    const [couponLoading, setCouponLoading] = useState(false);
    const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);

    const deliveryFee = 25;
    const discount = appliedCoupon?.discount || 0;
    const grandTotal = totalPrice + deliveryFee - discount;

    // Welcome back state
    const [showWelcome, setShowWelcome] = useState(false);

    // Auto-fill from localStorage on mount
    useEffect(() => {
        try {
            const stored = localStorage.getItem('ocean_customer');
            if (stored) {
                const data = JSON.parse(stored);
                if (data.name) setName(data.name);
                if (data.phone) setPhone(data.phone);
                if (data.addresses && data.addresses.length > 0) {
                    const defaultAddr = data.addresses.find((a: any) => a.is_default) || data.addresses[0];
                    setAddress(defaultAddr.address_text);
                }
                setShowWelcome(true);
            }
        } catch (e) {
            console.error('Error loading customer data:', e);
        }
    }, []);

    const handleClearSavedData = () => {
        localStorage.removeItem('ocean_customer');
        setName('');
        setPhone('');
        setAddress('');
        setShowWelcome(false);
    };

    // Get current location handler
    const handleGetCurrentLocation = () => {
        setIsGettingLocation(true);
        if ('geolocation' in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    setLocationCoords({ lat: latitude, lng: longitude });
                    toast.success(isArabic ? 'تم تحديد موقعك بنجاح! 📍' : 'Location detected successfully! 📍');
                    setIsGettingLocation(false);
                },
                (error) => {
                    console.error('Location error:', error);
                    let errorMsg = isArabic ? 'فشل في تحديد الموقع' : 'Failed to get location';
                    if (error.code === 1) {
                        errorMsg = isArabic ? 'يرجى السماح بالوصول للموقع من إعدادات المتصفح' : 'Please allow location access in browser settings';
                    }
                    toast.error(errorMsg);
                    setIsGettingLocation(false);
                },
                { enableHighAccuracy: true, timeout: 15000 }
            );
        } else {
            toast.error(isArabic ? 'المتصفح لا يدعم خاصية الموقع' : 'Browser does not support geolocation');
            setIsGettingLocation(false);
        }
    };

    // Auto-request location when checkout page loads (silent, no toast on error)
    useEffect(() => {
        if ('geolocation' in navigator && !locationCoords) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    setLocationCoords({ lat: latitude, lng: longitude });
                },
                (error) => {
                    // Silent fail - user can click button manually
                    console.log('Auto location detection failed:', error.message);
                },
                { enableHighAccuracy: true, timeout: 10000 }
            );
        }
    }, []);

    // Validate coupon
    const validateCoupon = async () => {
        if (!couponCode.trim()) return;

        setCouponLoading(true);
        try {
            const res = await fetch('/api/coupons/validate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code: couponCode, order_total: totalPrice }),
            });

            const data = await res.json();

            if (data.valid) {
                setAppliedCoupon({ code: couponCode.toUpperCase(), discount: data.discount });
                toast.success(isArabic ? `تم تطبيق الكوبون! خصم ${data.discount} جنيه` : `Coupon applied! ${data.discount} EGP discount`);
            } else {
                toast.error(data.error || (isArabic ? 'كود الخصم غير صالح' : 'Invalid coupon code'));
            }
        } catch (error) {
            toast.error(isArabic ? 'حدث خطأ في التحقق من الكوبون' : 'Error validating coupon');
        } finally {
            setCouponLoading(false);
        }
    };

    // Step validation
    const canProceedToStep = (step: number) => {
        if (step === 1) return name.trim() && phone.trim() && address.trim();
        if (step === 2) return deliveryTime === 'now' || (deliveryTime === 'schedule' && scheduledSlot);
        return true;
    };

    const nextStep = () => {
        if (currentStep < steps.length - 1 && canProceedToStep(currentStep + 1)) {
            setCurrentStep(currentStep + 1);
        } else if (!canProceedToStep(currentStep + 1)) {
            toast.error(isArabic ? 'يرجى ملء جميع البيانات المطلوبة' : 'Please fill in all required fields');
        }
    };

    const prevStep = () => {
        if (currentStep > 0) setCurrentStep(currentStep - 1);
    };

    const handleSubmit = async (e?: React.FormEvent) => {
        e?.preventDefault();

        if (isLoading) return;

        if (!name || !phone || !address) {
            toast.error(isArabic ? 'يرجى ملء جميع البيانات المطلوبة' : 'Please fill in all required fields');
            return;
        }

        setIsLoading(true);

        try {
            const orderItems = items.map(item => ({
                product_id: item.id,
                product_name: item.name,
                quantity: item.quantity,
                weight: null,
                unit_price: item.price,
                selected_cleaning: null,
                selected_cooking: null,
                selected_extras: [],
                special_instructions: null,
                item_total: item.price * item.quantity,
            }));

            const res = await fetch('/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    customer_name: name,
                    customer_phone: phone,
                    customer_email: email || null,
                    address_text: address,
                    items: orderItems,
                    subtotal: totalPrice,
                    delivery_fee: deliveryFee,
                    discount: discount,
                    coupon_code: appliedCoupon?.code,
                    total: grandTotal,
                    payment_method: paymentMethod,
                    customer_lat: locationCoords?.lat,
                    customer_lng: locationCoords?.lng,
                    notes: notes || (deliveryTime === 'schedule' ? `موعد التوصيل: ${scheduledSlot}` : ''),
                }),
            });

            const data = await res.json();

            if (res.ok && data.success) {
                try {
                    saveCustomerAfterOrder({ name, phone, email: email || undefined, address });
                } catch (saveErr) { }

                setOrderNumber(data.tracking_number);
                clearCart();
                setShowConfetti(true);
                setTimeout(() => setShowConfetti(false), 5000);
                setOrderComplete(true);
                // Scroll to top to show order confirmation
                window.scrollTo({ top: 0, behavior: 'smooth' });
                toast.success(isArabic ? 'تم استلام طلبك بنجاح! 🎉' : 'Order received successfully! 🎉');
            } else {
                toast.error(data.error || (isArabic ? 'حدث خطأ في إرسال الطلب' : 'Error submitting order'));
            }
        } catch (error) {
            toast.error(isArabic ? 'حدث خطأ في الاتصال بالخادم' : 'Connection error');
        } finally {
            setIsLoading(false);
        }
    };

    // Copy order number
    const copyOrderNumber = () => {
        navigator.clipboard.writeText(orderNumber);
        toast.success(isArabic ? 'تم نسخ رقم الطلب!' : 'Order number copied!');
    };

    // Empty cart state
    if (items.length === 0 && !orderComplete) {
        return (
            <div className="min-h-screen flex flex-col bg-background">
                <Header />
                <main className="flex-1 flex items-center justify-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center px-4"
                    >
                        <motion.div
                            animate={{ y: [0, -10, 0] }}
                            transition={{ duration: 2, repeat: Infinity }}
                        >
                            <ShoppingBag className="w-24 h-24 text-muted-foreground mx-auto mb-6" />
                        </motion.div>
                        <h1 className="text-3xl font-bold text-foreground mb-3">
                            {isArabic ? 'الصندوق فاضي 🛒' : 'Cart is Empty 🛒'}
                        </h1>
                        <p className="text-muted-foreground mb-8 text-lg">
                            {isArabic ? 'أضف منتجات للصندوق عشان تكمل الطلب' : 'Add products to proceed with checkout'}
                        </p>
                        <Button
                            onClick={() => setLocation('/menu')}
                            className="bg-primary text-primary-foreground px-8 py-6 text-lg rounded-xl"
                        >
                            {isArabic ? '🐟 تصفح المنتجات' : '🐟 Browse Products'}
                        </Button>
                    </motion.div>
                </main>
                <Footer />
            </div>
        );
    }

    // Order complete state - SUPER AWESOME SUCCESS PAGE
    if (orderComplete) {
        return (
            <div className="min-h-screen flex flex-col bg-background">
                <Header />
                <AnimatePresence>{showConfetti && <Confetti />}</AnimatePresence>

                <main className="flex-1 flex items-center justify-center py-12">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 200 }}
                        className="text-center px-4 max-w-lg"
                    >
                        {/* Animated Success Icon */}
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', delay: 0.2, stiffness: 300 }}
                            className="relative mx-auto mb-8"
                        >
                            <motion.div
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="w-32 h-32 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-2xl shadow-green-500/40"
                            >
                                <CheckCircle className="w-16 h-16 text-white" />
                            </motion.div>
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.5 }}
                                className="absolute -top-2 -right-2 w-12 h-12 bg-yellow-400 rounded-full flex items-center justify-center shadow-lg"
                            >
                                <PartyPopper className="w-6 h-6 text-yellow-800" />
                            </motion.div>
                        </motion.div>

                        {/* Success Message */}
                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="text-3xl md:text-4xl font-black text-foreground mb-4"
                        >
                            {isArabic ? '🎉 تم استلام طلبك بنجاح!' : '🎉 Order Confirmed!'}
                        </motion.h1>

                        {/* Order Number Card */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.4 }}
                            className="bg-card/80 dark:bg-[#1F3240]/80 backdrop-blur-xl rounded-2xl p-4 sm:p-6 border border-border/50 shadow-xl mb-6"
                        >
                            <p className="text-muted-foreground text-sm mb-2">{isArabic ? 'رقم الطلب' : 'Order Number'}</p>
                            <div className="flex items-center justify-center gap-3">
                                <span className="text-2xl font-black text-primary">{orderNumber}</span>
                                <button
                                    onClick={copyOrderNumber}
                                    className="p-2 bg-muted hover:bg-primary/20 rounded-lg transition-all"
                                >
                                    <Copy className="w-5 h-5 text-primary" />
                                </button>
                            </div>
                        </motion.div>

                        {/* Info Card */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5 }}
                            className="bg-primary/10 rounded-xl p-4 mb-8 border border-primary/20"
                        >
                            <p className="text-foreground text-sm">
                                {isArabic
                                    ? '📞 هنتواصل معاك قريباً لتأكيد الطلب والموعد'
                                    : "📞 We'll contact you soon to confirm delivery"}
                            </p>
                        </motion.div>

                        {/* Action Buttons */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.6 }}
                            className="space-y-3"
                        >
                            <Button
                                onClick={() => setLocation(`/track/${orderNumber}`)}
                                className="w-full bg-gradient-to-r from-primary to-cyan-500 text-white font-bold text-lg py-6 rounded-xl shadow-lg hover:shadow-xl transition-all"
                            >
                                <Truck className="w-5 h-5 mr-2" />
                                {isArabic ? 'تتبع الطلب' : 'Track Order'}
                            </Button>
                            <Button
                                onClick={() => setLocation('/menu')}
                                variant="outline"
                                className="w-full py-6 text-lg rounded-xl"
                            >
                                {isArabic ? '🐟 تصفح منتجات تانية' : '🐟 Browse More Products'}
                            </Button>
                        </motion.div>

                        {/* Trust badges */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.8 }}
                        >
                            <TrustBadges isArabic={isArabic} />
                        </motion.div>
                    </motion.div>
                </main>
                <Footer />
            </div>
        );
    }

    // Main Checkout Form - SUPER AWESOME MULTI-STEP
    return (
        <div className="min-h-screen flex flex-col bg-background overflow-x-hidden">
            <Header />

            <main className="flex-1">
                {/* Hero with gradient */}
                <section className="bg-gradient-to-r from-[#003D5C] via-primary to-[#003D5C] py-8 md:py-10 relative overflow-hidden">
                    {/* Animated background bubbles */}
                    <div className="hidden md:block absolute inset-0 opacity-10">
                        {[...Array(6)].map((_, i) => (
                            <motion.div
                                key={i}
                                className="absolute w-32 h-32 bg-white rounded-full"
                                style={{ left: `${i * 20}%`, top: `${(i % 2) * 50}%` }}
                                animate={{ y: [0, -20, 0], x: [0, 10, 0] }}
                                transition={{ duration: 4 + i, repeat: Infinity, delay: i * 0.5 }}
                            />
                        ))}
                    </div>

                    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        <button
                            onClick={() => currentStep > 0 ? prevStep() : setLocation('/menu')}
                            className="flex items-center gap-2 text-blue-100 hover:text-white transition-colors mb-4"
                        >
                            {isArabic ? <ArrowRight className="w-5 h-5" /> : <ArrowLeft className="w-5 h-5" />}
                            <span>{currentStep > 0 ? (isArabic ? 'الخطوة السابقة' : 'Previous Step') : (isArabic ? 'الرجوع للقائمة' : 'Back to Menu')}</span>
                        </button>
                        <h1 className="text-3xl md:text-4xl font-black text-white flex items-center gap-3">
                            <ShoppingBag className="w-8 h-8" />
                            {isArabic ? 'إتمام الطلب' : 'Checkout'}
                        </h1>
                    </div>
                </section>

                {/* Step Progress */}
                <section className="py-6 bg-card/50 dark:bg-[#1F3240]/50 backdrop-blur-md border-b border-border/50">
                    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
                        <StepProgress currentStep={currentStep} steps={steps} isArabic={isArabic} />
                    </div>
                </section>

                {/* Content */}
                <section className="py-8 md:py-12 overflow-hidden">
                    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid lg:grid-cols-5 gap-8">
                            {/* Form - 3 columns */}
                            <div className="lg:col-span-3 overflow-hidden">
                                <AnimatePresence mode="wait">
                                    {/* Step 1: Customer Info */}
                                    {currentStep === 0 && (
                                        <motion.div
                                            key="step-0"
                                            initial={{ opacity: 0, x: isArabic ? -50 : 50 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: isArabic ? 50 : -50 }}
                                            transition={{ duration: 0.3 }}
                                            className="space-y-6"
                                        >
                                            {/* Welcome Back Banner */}
                                            {showWelcome && name && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: -10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    className="bg-gradient-to-l from-primary/10 to-primary/5 border border-primary/20 rounded-2xl p-4 flex items-center justify-between"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                                                            <Sparkles className="w-6 h-6 text-primary" />
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-primary text-lg">
                                                                {isArabic ? `أهلاً بيك تاني يا ${name.split(' ')[0]}! 👋` : `Welcome back, ${name.split(' ')[0]}! 👋`}
                                                            </p>
                                                            <p className="text-sm text-muted-foreground">
                                                                {isArabic ? 'بياناتك محفوظة من الطلب السابق' : 'Your data is saved from your last order'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={handleClearSavedData}
                                                        className="text-muted-foreground hover:text-foreground p-2"
                                                    >
                                                        <X className="w-5 h-5" />
                                                    </button>
                                                </motion.div>
                                            )}

                                            {/* Contact Info Card */}
                                            <div className="bg-card/80 dark:bg-[#1F3240]/80 backdrop-blur-xl rounded-2xl p-4 sm:p-6 border border-border/50 shadow-xl">
                                                <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                                        <User className="w-5 h-5 text-primary" />
                                                    </div>
                                                    {isArabic ? 'بياناتك الشخصية' : 'Personal Information'}
                                                </h2>
                                                <div className="space-y-5">
                                                    <div>
                                                        <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                                                            <User className="w-4 h-4 text-primary" />
                                                            {isArabic ? 'الاسم بالكامل' : 'Full Name'}
                                                            <span className="text-red-500">*</span>
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={name}
                                                            onChange={(e) => setName(e.target.value)}
                                                            placeholder={isArabic ? 'أحمد محمد' : 'John Doe'}
                                                            required
                                                            className="w-full h-14 px-5 bg-muted/50 dark:bg-[#283639]/50 border border-border/50 rounded-xl text-foreground text-lg placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-primary focus:outline-none transition-all"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                                                            <Phone className="w-4 h-4 text-primary" />
                                                            {isArabic ? 'رقم الموبايل' : 'Phone Number'}
                                                            <span className="text-red-500">*</span>
                                                        </label>
                                                        <input
                                                            type="tel"
                                                            value={phone}
                                                            onChange={(e) => setPhone(e.target.value)}
                                                            placeholder="01012345678"
                                                            required
                                                            dir="ltr"
                                                            className="w-full h-14 px-5 bg-muted/50 dark:bg-[#283639]/50 border border-border/50 rounded-xl text-foreground text-lg placeholder:text-muted-foreground text-right focus:ring-2 focus:ring-primary focus:border-primary focus:outline-none transition-all"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="flex items-center gap-2 text-sm font-medium text-foreground mb-2">
                                                            <Mail className="w-4 h-4 text-primary" />
                                                            {isArabic ? 'الإيميل' : 'Email'}
                                                            <span className="text-muted-foreground text-xs">({isArabic ? 'اختياري' : 'Optional'})</span>
                                                        </label>
                                                        <input
                                                            type="email"
                                                            value={email}
                                                            onChange={(e) => setEmail(e.target.value)}
                                                            placeholder="email@example.com"
                                                            dir="ltr"
                                                            className="w-full h-14 px-5 bg-muted/50 dark:bg-[#283639]/50 border border-border/50 rounded-xl text-foreground text-lg placeholder:text-muted-foreground text-right focus:ring-2 focus:ring-primary focus:border-primary focus:outline-none transition-all"
                                                        />
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Address Card */}
                                            <div className="bg-card/80 dark:bg-[#1F3240]/80 backdrop-blur-xl rounded-2xl p-4 sm:p-6 border border-border/50 shadow-xl">
                                                <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                                        <MapPin className="w-5 h-5 text-primary" />
                                                    </div>
                                                    {isArabic ? 'عنوان التوصيل' : 'Delivery Address'}
                                                </h2>
                                                <textarea
                                                    value={address}
                                                    onChange={(e) => setAddress(e.target.value)}
                                                    placeholder={isArabic ? 'العنوان بالتفصيل (الشارع، المنطقة، علامة مميزة)' : 'Full address (street, area, landmark)'}
                                                    required
                                                    rows={4}
                                                    className="w-full p-5 bg-muted/50 dark:bg-[#283639]/50 border border-border/50 rounded-xl text-foreground text-lg placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-primary focus:outline-none resize-none transition-all"
                                                />

                                                {/* Location Picker Map */}
                                                <div className="mt-6 space-y-4">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <MapPin className="w-5 h-5 text-primary" />
                                                        <h3 className="font-bold text-lg">{isArabic ? 'تحديد الموقع على الخريطة' : 'Pin Location on Map'}</h3>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground mb-3">
                                                        {isArabic
                                                            ? 'لضمان وصول المندوب إليك بدقة، يرجى تحديد موقعك على الخريطة.'
                                                            : 'To ensure accurate delivery, please pin your exact location on the map.'}
                                                    </p>

                                                    {/* Get My Location Button */}
                                                    <Button
                                                        type="button"
                                                        onClick={handleGetCurrentLocation}
                                                        disabled={isGettingLocation}
                                                        className="w-full mb-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg flex items-center justify-center gap-3"
                                                    >
                                                        {isGettingLocation ? (
                                                            <>
                                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                                {isArabic ? 'جاري تحديد الموقع...' : 'Getting location...'}
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Navigation className="w-5 h-5" />
                                                                {isArabic ? '📍 تحديد موقعي الحالي' : '📍 Get My Current Location'}
                                                            </>
                                                        )}
                                                    </Button>

                                                    {locationCoords && (
                                                        <div className="mb-3 p-2 bg-green-500/10 border border-green-500/20 rounded-lg text-center">
                                                            <span className="text-green-600 dark:text-green-400 text-sm font-medium">
                                                                ✅ {isArabic ? 'تم تحديد موقعك' : 'Location detected'}
                                                            </span>
                                                        </div>
                                                    )}
                                                    <LocationPickerMap
                                                        onLocationSelect={(lat, lng) => setLocationCoords({ lat, lng })}
                                                        isArabic={isArabic}
                                                        initialLat={locationCoords?.lat}
                                                        initialLng={locationCoords?.lng}
                                                    />
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}

                                    {/* Step 2: Delivery Options */}
                                    {currentStep === 1 && (
                                        <motion.div
                                            key="step-1"
                                            initial={{ opacity: 0, x: isArabic ? -50 : 50 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: isArabic ? 50 : -50 }}
                                            transition={{ duration: 0.3 }}
                                            className="space-y-6"
                                        >
                                            {/* Delivery Time Card */}
                                            <div className="bg-card/80 dark:bg-[#1F3240]/80 backdrop-blur-xl rounded-2xl p-4 sm:p-6 border border-border/50 shadow-xl">
                                                <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                                        <Clock className="w-5 h-5 text-primary" />
                                                    </div>
                                                    {isArabic ? 'وقت التوصيل' : 'Delivery Time'}
                                                </h2>
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                                                    {deliveryTimeOptions.map((option) => {
                                                        const Icon = option.icon;
                                                        const isSelected = deliveryTime === option.id;
                                                        return (
                                                            <motion.button
                                                                key={option.id}
                                                                type="button"
                                                                whileHover={{ scale: 1.02 }}
                                                                whileTap={{ scale: 0.98 }}
                                                                onClick={() => setDeliveryTime(option.id)}
                                                                className={`p-3 sm:p-5 rounded-xl flex flex-col items-center gap-2 sm:gap-3 transition-all border-2 ${isSelected
                                                                    ? 'bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20'
                                                                    : 'bg-muted/50 dark:bg-[#283639]/50 text-foreground border-transparent hover:border-primary/30'
                                                                    }`}
                                                            >
                                                                <Icon className="w-6 h-6 sm:w-8 sm:h-8" />
                                                                <span className="font-bold text-base sm:text-lg">{option.label}</span>
                                                                <span className={`text-xs sm:text-sm ${isSelected ? 'opacity-80' : 'text-muted-foreground'}`}>
                                                                    {option.sublabel}
                                                                </span>
                                                            </motion.button>
                                                        );
                                                    })}
                                                </div>

                                                {/* Scheduled Time Slots */}
                                                <AnimatePresence>
                                                    {deliveryTime === 'schedule' && (
                                                        <motion.div
                                                            initial={{ opacity: 0, height: 0 }}
                                                            animate={{ opacity: 1, height: 'auto' }}
                                                            exit={{ opacity: 0, height: 0 }}
                                                            className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 overflow-hidden"
                                                        >
                                                            {timeSlots.map((slot) => (
                                                                <button
                                                                    key={slot}
                                                                    type="button"
                                                                    onClick={() => setScheduledSlot(slot)}
                                                                    className={`py-3 px-3 rounded-xl text-sm font-medium transition-all ${scheduledSlot === slot
                                                                        ? 'bg-primary text-primary-foreground shadow-md'
                                                                        : 'bg-muted/50 dark:bg-[#283639]/50 text-foreground hover:bg-primary/20'
                                                                        }`}
                                                                >
                                                                    {slot}
                                                                </button>
                                                            ))}
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>

                                            {/* Notes Card */}
                                            <div className="bg-card/80 dark:bg-[#1F3240]/80 backdrop-blur-xl rounded-2xl p-4 sm:p-6 border border-border/50 shadow-xl">
                                                <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                                        <FileText className="w-5 h-5 text-primary" />
                                                    </div>
                                                    {isArabic ? 'ملاحظات إضافية' : 'Additional Notes'}
                                                </h2>
                                                <textarea
                                                    value={notes}
                                                    onChange={(e) => setNotes(e.target.value)}
                                                    placeholder={isArabic ? 'أي ملاحظات على الطلب...' : 'Any notes for the order...'}
                                                    rows={3}
                                                    className="w-full p-5 bg-muted/50 dark:bg-[#283639]/50 border border-border/50 rounded-xl text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-primary focus:outline-none resize-none transition-all"
                                                />
                                            </div>
                                        </motion.div>
                                    )}

                                    {/* Step 3: Payment */}
                                    {currentStep === 2 && (
                                        <motion.div
                                            key="step-2"
                                            initial={{ opacity: 0, x: isArabic ? -50 : 50 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: isArabic ? 50 : -50 }}
                                            transition={{ duration: 0.3 }}
                                            className="space-y-6"
                                        >
                                            {/* Payment Method Card */}
                                            <div className="bg-card/80 dark:bg-[#1F3240]/80 backdrop-blur-xl rounded-2xl p-4 sm:p-6 border border-border/50 shadow-xl">
                                                <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                                        <CreditCard className="w-5 h-5 text-primary" />
                                                    </div>
                                                    {isArabic ? 'طريقة الدفع' : 'Payment Method'}
                                                </h2>
                                                <div className="space-y-3">
                                                    {paymentMethods.map((method) => {
                                                        const Icon = method.icon;
                                                        const isSelected = paymentMethod === method.id;
                                                        return (
                                                            <motion.button
                                                                key={method.id}
                                                                type="button"
                                                                whileHover={{ scale: 1.01 }}
                                                                whileTap={{ scale: 0.99 }}
                                                                onClick={() => setPaymentMethod(method.id)}
                                                                className={`w-full p-3 sm:p-4 rounded-xl flex items-center gap-3 transition-all border-2 ${isSelected
                                                                    ? 'bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20'
                                                                    : 'bg-muted/50 dark:bg-[#283639]/50 text-foreground border-transparent hover:border-primary/30'
                                                                    }`}
                                                            >
                                                                <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center shrink-0 ${isSelected ? 'bg-white/20' : 'bg-primary/10'}`}>
                                                                    <Icon className={`w-5 h-5 sm:w-6 sm:h-6 ${isSelected ? '' : 'text-primary'}`} />
                                                                </div>
                                                                <span className="font-bold text-base sm:text-lg min-w-0">{method.label}</span>
                                                                {isSelected && <CheckCircle className={`w-5 h-5 sm:w-6 sm:h-6 shrink-0 ${isArabic ? 'mr-auto' : 'ml-auto'}`} />}
                                                            </motion.button>
                                                        );
                                                    })}
                                                </div>

                                                {/* Security Badge */}
                                                <div className="flex items-center justify-center gap-2 mt-6 text-muted-foreground">
                                                    <Lock className="w-4 h-4 text-green-500" />
                                                    <span className="text-sm">{isArabic ? 'معاملات آمنة ومشفرة' : 'Secure & Encrypted'}</span>
                                                </div>
                                            </div>

                                            {/* Coupon Code Card */}
                                            <div className="bg-card/80 dark:bg-[#1F3240]/80 backdrop-blur-xl rounded-2xl p-4 sm:p-6 border border-border/50 shadow-xl">
                                                <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-yellow-500/10 rounded-full flex items-center justify-center">
                                                        <Gift className="w-5 h-5 text-yellow-500" />
                                                    </div>
                                                    {isArabic ? 'كود الخصم' : 'Discount Code'}
                                                </h2>
                                                {appliedCoupon ? (
                                                    <motion.div
                                                        initial={{ scale: 0.95 }}
                                                        animate={{ scale: 1 }}
                                                        className="flex items-center justify-between bg-green-50 dark:bg-green-900/20 p-4 rounded-xl border border-green-200 dark:border-green-800"
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <CheckCircle className="w-6 h-6 text-green-500" />
                                                            <div>
                                                                <p className="font-bold text-green-700 dark:text-green-400">{appliedCoupon.code}</p>
                                                                <p className="text-sm text-green-600 dark:text-green-500">
                                                                    {isArabic ? `خصم ${appliedCoupon.discount} جنيه` : `${appliedCoupon.discount} EGP off`}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => setAppliedCoupon(null)}
                                                            className="text-red-500 hover:text-red-700 p-2"
                                                        >
                                                            <X className="w-5 h-5" />
                                                        </button>
                                                    </motion.div>
                                                ) : (
                                                    <div className="flex gap-2 sm:gap-3">
                                                        <input
                                                            type="text"
                                                            value={couponCode}
                                                            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                                            placeholder={isArabic ? 'أدخل كود الخصم' : 'Enter discount code'}
                                                            className="flex-1 min-w-0 h-12 sm:h-14 px-4 sm:px-5 bg-muted/50 dark:bg-[#283639]/50 border border-border/50 rounded-xl text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:border-primary focus:outline-none transition-all text-sm sm:text-base"
                                                        />
                                                        <Button
                                                            type="button"
                                                            onClick={validateCoupon}
                                                            disabled={couponLoading || !couponCode.trim()}
                                                            className="shrink-0 h-12 sm:h-14 px-4 sm:px-6 rounded-xl text-sm sm:text-base"
                                                        >
                                                            {couponLoading ? <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" /> : (isArabic ? 'تطبيق' : 'Apply')}
                                                        </Button>
                                                    </div>
                                                )}
                                                <p className="text-xs text-muted-foreground mt-3 flex items-center gap-2">
                                                    <Tag className="w-3 h-3" />
                                                    {isArabic ? 'جرب: OCEAN20 أو FIRST50' : 'Try: OCEAN20 or FIRST50'}
                                                </p>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Navigation Buttons */}
                                <div className={`grid ${currentStep > 0 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'} gap-4 mt-8`}>
                                    {currentStep > 0 && (
                                        <Button
                                            type="button"
                                            onClick={prevStep}
                                            variant="outline"
                                            className="py-5 sm:py-6 text-base sm:text-lg rounded-xl"
                                        >
                                            {isArabic ? <ChevronRight className="w-5 h-5 ml-2" /> : <ChevronLeft className="w-5 h-5 mr-2" />}
                                            {isArabic ? 'السابق' : 'Previous'}
                                        </Button>
                                    )}
                                    {currentStep < steps.length - 1 ? (
                                        <Button
                                            type="button"
                                            onClick={nextStep}
                                            className="bg-primary text-primary-foreground py-5 sm:py-6 text-base sm:text-lg rounded-xl"
                                        >
                                            {isArabic ? 'التالي' : 'Next'}
                                            {isArabic ? <ChevronLeft className="w-5 h-5 mr-2" /> : <ChevronRight className="w-5 h-5 ml-2" />}
                                        </Button>
                                    ) : (
                                        <Button
                                            type="button"
                                            onClick={handleSubmit}
                                            disabled={isLoading}
                                            className="bg-gradient-to-r from-primary to-cyan-500 text-white font-bold py-5 sm:py-6 text-base sm:text-lg rounded-xl shadow-lg hover:shadow-xl transition-all"
                                        >
                                            {isLoading ? (
                                                <>
                                                    <Loader2 className="w-5 h-5 animate-spin mr-2" />
                                                    {isArabic ? 'جاري التأكيد...' : 'Processing...'}
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle className="w-5 h-5 mr-2" />
                                                    {isArabic ? `تأكيد الطلب - ${grandTotal} جنيه` : `Confirm - ${grandTotal} EGP`}
                                                </>
                                            )}
                                        </Button>
                                    )}
                                </div>
                            </div>

                            {/* Summary Sidebar - 2 columns */}
                            <div className="lg:col-span-2">
                                <div className="lg:sticky lg:top-28 space-y-6">
                                    <OrderSummary discount={discount} couponCode={appliedCoupon?.code} />
                                    <TrustBadges isArabic={isArabic} />
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
