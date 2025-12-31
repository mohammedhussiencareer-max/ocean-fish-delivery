import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'wouter';
import {
    Package,
    Clock,
    MapPin,
    ChevronLeft,
    ChevronRight,
    Mail,
    Phone,
    Loader2,
    CheckCircle,
    Truck,
    ChefHat,
    AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCustomerData, getStoredCustomerPhone } from '@/hooks/useCustomerData';

interface Order {
    id: number;
    tracking_number: string;
    status: string;
    total: number;
    created_at: string;
    address_text: string;
    items_count: number;
}

const statusConfig: Record<string, { icon: any; color: string; labelAr: string; labelEn: string }> = {
    pending: { icon: Clock, color: 'text-yellow-500', labelAr: 'قيد الانتظار', labelEn: 'Pending' },
    confirmed: { icon: CheckCircle, color: 'text-blue-500', labelAr: 'تم التأكيد', labelEn: 'Confirmed' },
    preparing: { icon: ChefHat, color: 'text-orange-500', labelAr: 'قيد التحضير', labelEn: 'Preparing' },
    shipping: { icon: Truck, color: 'text-purple-500', labelAr: 'في الطريق', labelEn: 'Shipping' },
    delivered: { icon: CheckCircle, color: 'text-green-500', labelAr: 'تم التوصيل', labelEn: 'Delivered' },
    cancelled: { icon: AlertCircle, color: 'text-red-500', labelAr: 'ملغي', labelEn: 'Cancelled' }
};

export default function MyOrders() {
    const { t, i18n } = useTranslation();
    const [, setLocation] = useLocation();
    const isRtl = i18n.language === 'ar';
    const BackIcon = isRtl ? ChevronRight : ChevronLeft;

    const { customerData, isReturningUser } = useCustomerData();
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Magic link flow state
    const [showMagicLinkPrompt, setShowMagicLinkPrompt] = useState(false);
    const [phoneInput, setPhoneInput] = useState('');
    const [magicLinkSent, setMagicLinkSent] = useState(false);
    const [maskedEmail, setMaskedEmail] = useState('');
    const [sendingMagicLink, setSendingMagicLink] = useState(false);

    // Load orders on mount
    useEffect(() => {
        const loadOrders = async () => {
            const phone = getStoredCustomerPhone();

            if (!phone) {
                setShowMagicLinkPrompt(true);
                setIsLoading(false);
                return;
            }

            try {
                const response = await fetch(`/api/customer/${phone}/orders`);
                const data = await response.json();

                if (data.success) {
                    setOrders(data.orders);
                } else {
                    setError(data.error_ar || data.error);
                }
            } catch (err) {
                setError('فشل تحميل الطلبات');
            } finally {
                setIsLoading(false);
            }
        };

        loadOrders();
    }, []);

    // Handle magic link request
    const handleSendMagicLink = async () => {
        if (!phoneInput || phoneInput.length < 11) {
            setError('رقم الموبايل غير صحيح');
            return;
        }

        setSendingMagicLink(true);
        setError(null);

        try {
            // First check if customer exists and has email
            const lookupRes = await fetch('/api/customer/lookup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone: phoneInput })
            });
            const lookupData = await lookupRes.json();

            if (!lookupData.found) {
                setError('لم نجد حساب بهذا الرقم');
                setSendingMagicLink(false);
                return;
            }

            if (!lookupData.hasEmail) {
                setError('لا يوجد إيميل مسجل لهذا الرقم');
                setSendingMagicLink(false);
                return;
            }

            // Send magic link
            const response = await fetch('/api/customer/magic-link', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone: phoneInput })
            });
            const data = await response.json();

            if (data.success) {
                setMagicLinkSent(true);
                setMaskedEmail(data.email);
            } else {
                setError(data.error_ar || data.error);
            }
        } catch (err) {
            setError('فشل إرسال رابط الدخول');
        } finally {
            setSendingMagicLink(false);
        }
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString(isRtl ? 'ar-EG' : 'en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Magic link prompt view
    if (showMagicLinkPrompt && !isReturningUser) {
        return (
            <div className="min-h-screen bg-background" dir={isRtl ? 'rtl' : 'ltr'}>
                {/* Header */}
                <div className="sticky top-0 z-10 bg-primary text-primary-foreground p-4">
                    <div className="flex items-center gap-3">
                        <button onClick={() => setLocation('/')} className="p-2 hover:bg-white/10 rounded-full">
                            <BackIcon className="w-6 h-6" />
                        </button>
                        <h1 className="text-xl font-bold">{isRtl ? 'طلباتي' : 'My Orders'}</h1>
                    </div>
                </div>

                <div className="p-6 max-w-md mx-auto">
                    {magicLinkSent ? (
                        <div className="text-center space-y-4">
                            <div className="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center">
                                <Mail className="w-10 h-10 text-green-600" />
                            </div>
                            <h2 className="text-xl font-bold">{isRtl ? 'تم إرسال الرابط!' : 'Link Sent!'}</h2>
                            <p className="text-muted-foreground">
                                {isRtl
                                    ? `تم إرسال رابط الدخول إلى ${maskedEmail}`
                                    : `Magic link sent to ${maskedEmail}`
                                }
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {isRtl
                                    ? 'افتح الإيميل واضغط على الرابط للدخول'
                                    : 'Open your email and click the link to continue'
                                }
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="text-center">
                                <Package className="w-16 h-16 mx-auto text-primary mb-4" />
                                <h2 className="text-xl font-bold mb-2">
                                    {isRtl ? 'عرض طلباتك السابقة' : 'View Your Orders'}
                                </h2>
                                <p className="text-muted-foreground">
                                    {isRtl
                                        ? 'أدخل رقم موبايلك لعرض طلباتك'
                                        : 'Enter your phone number to view orders'
                                    }
                                </p>
                            </div>

                            <div className="space-y-4">
                                <div className="relative">
                                    <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                    <input
                                        type="tel"
                                        value={phoneInput}
                                        onChange={(e) => setPhoneInput(e.target.value)}
                                        placeholder="01xxxxxxxxx"
                                        className="w-full py-3 pr-10 pl-4 bg-muted border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                                    />
                                </div>

                                {error && (
                                    <p className="text-destructive text-sm text-center">{error}</p>
                                )}

                                <Button
                                    onClick={handleSendMagicLink}
                                    disabled={sendingMagicLink || phoneInput.length < 11}
                                    className="w-full btn-gradient py-6"
                                >
                                    {sendingMagicLink ? (
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <>
                                            <Mail className="w-5 h-5 ml-2" />
                                            {isRtl ? 'إرسال رابط الدخول' : 'Send Magic Link'}
                                        </>
                                    )}
                                </Button>

                                <p className="text-xs text-center text-muted-foreground">
                                    {isRtl
                                        ? 'سنرسل لك رابط آمن على الإيميل المسجل'
                                        : "We'll send a secure link to your registered email"
                                    }
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // Loading state
    if (isLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <Loader2 className="w-10 h-10 animate-spin text-primary" />
            </div>
        );
    }

    // Orders list view
    return (
        <div className="min-h-screen bg-background" dir={isRtl ? 'rtl' : 'ltr'}>
            {/* Header */}
            <div className="sticky top-0 z-10 bg-primary text-primary-foreground p-4">
                <div className="flex items-center gap-3">
                    <button onClick={() => setLocation('/')} className="p-2 hover:bg-white/10 rounded-full">
                        <BackIcon className="w-6 h-6" />
                    </button>
                    <div>
                        <h1 className="text-xl font-bold">{isRtl ? 'طلباتي' : 'My Orders'}</h1>
                        {customerData?.name && (
                            <p className="text-sm opacity-80">{customerData.name}</p>
                        )}
                    </div>
                </div>
            </div>

            <div className="p-4 space-y-4">
                {orders.length === 0 ? (
                    <div className="text-center py-12">
                        <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                        <h2 className="text-lg font-medium text-muted-foreground">
                            {isRtl ? 'لا توجد طلبات سابقة' : 'No orders yet'}
                        </h2>
                        <Button
                            onClick={() => setLocation('/menu')}
                            className="mt-4 btn-gradient"
                        >
                            {isRtl ? 'تصفح المنتجات' : 'Browse Menu'}
                        </Button>
                    </div>
                ) : (
                    orders.map((order) => {
                        const status = statusConfig[order.status] || statusConfig.pending;
                        const StatusIcon = status.icon;

                        return (
                            <div
                                key={order.id}
                                onClick={() => setLocation(`/track/${order.tracking_number}`)}
                                className="bg-card rounded-xl border border-border p-4 space-y-3 cursor-pointer hover:shadow-md transition-shadow"
                            >
                                {/* Order header */}
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <Package className="w-5 h-5 text-primary" />
                                        <span className="font-mono font-medium">{order.tracking_number}</span>
                                    </div>
                                    <div className={`flex items-center gap-1 ${status.color}`}>
                                        <StatusIcon className="w-4 h-4" />
                                        <span className="text-sm font-medium">
                                            {isRtl ? status.labelAr : status.labelEn}
                                        </span>
                                    </div>
                                </div>

                                {/* Order details */}
                                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-1">
                                        <Clock className="w-4 h-4" />
                                        <span>{formatDate(order.created_at)}</span>
                                    </div>
                                    <span>•</span>
                                    <span>{order.items_count} {isRtl ? 'منتج' : 'items'}</span>
                                </div>

                                {/* Address */}
                                <div className="flex items-start gap-2 text-sm">
                                    <MapPin className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />
                                    <span className="text-muted-foreground line-clamp-1">{order.address_text}</span>
                                </div>

                                {/* Total */}
                                <div className="flex items-center justify-between pt-2 border-t border-border">
                                    <span className="text-muted-foreground">{isRtl ? 'الإجمالي' : 'Total'}</span>
                                    <span className="text-lg font-bold text-primary">{order.total} {isRtl ? 'جنيه' : 'EGP'}</span>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}
