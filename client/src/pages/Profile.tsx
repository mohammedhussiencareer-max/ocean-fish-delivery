import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'wouter';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';
import {
    User,
    Package,
    Clock,
    RefreshCw,
    Phone,
    LogOut,
    CheckCircle,
    Truck,
    Ship,
    Loader2,
    AlertCircle,
    ShoppingBag,
    Mail,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface OrderItem {
    product_name: string;
    quantity: number;
    item_total: number;
}

interface Order {
    id: number;
    tracking_number: string;
    customer_name: string;
    customer_phone: string;
    address_text: string;
    status: string;
    total: number;
    created_at: string;
    items?: OrderItem[];
}

interface CustomerData {
    name: string;
    phone: string;
    address?: string;
}

export default function Profile() {
    const [, setLocation] = useLocation();
    const { addItem } = useCart();
    const { i18n } = useTranslation();
    const isArabic = i18n.language === 'ar';

    // Customer state from localStorage
    const [customer, setCustomer] = useState<CustomerData | null>(null);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Load customer from localStorage on mount (SECURE: only from previous orders on this device)
    useEffect(() => {
        try {
            const stored = localStorage.getItem('ocean_customer');
            if (stored) {
                const data = JSON.parse(stored);
                if (data.phone && data.name) {
                    setCustomer(data);
                    fetchOrders(data.phone);
                } else {
                    setLoading(false);
                }
            } else {
                setLoading(false);
            }
        } catch (e) {
            setLoading(false);
        }
    }, []);

    // Fetch orders by phone (only called with localStorage phone - secure)
    const fetchOrders = async (phone: string) => {
        try {
            setLoading(true);
            setError('');
            const res = await fetch(`/api/customer/orders?phone=${encodeURIComponent(phone)}`);
            if (res.ok) {
                const data = await res.json();
                setOrders(data.orders || []);
            } else {
                setError(isArabic ? 'فشل في تحميل الطلبات' : 'Failed to load orders');
            }
        } catch (err) {
            setError(isArabic ? 'حدث خطأ في الاتصال' : 'Connection error');
        } finally {
            setLoading(false);
        }
    };

    // Logout - clear localStorage
    const handleLogout = () => {
        localStorage.removeItem('ocean_customer');
        setCustomer(null);
        setOrders([]);
        toast.success(isArabic ? 'تم تسجيل الخروج' : 'Logged out');
    };

    // Reorder - add items to cart
    const handleReorder = (order: Order) => {
        if (order.items && order.items.length > 0) {
            order.items.forEach((item) => {
                addItem({
                    id: Date.now() + Math.random(),
                    name: item.product_name,
                    price: item.item_total / item.quantity,
                    image: '/images/seafood-platter.png',
                });
            });
            toast.success(isArabic ? 'تم إضافة الطلب للصندوق! 🛒' : 'Order added to cart! 🛒');
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'pending':
            case 'confirmed':
                return Clock;
            case 'preparing':
                return Ship;
            case 'shipping':
                return Truck;
            case 'delivered':
                return CheckCircle;
            default:
                return Package;
        }
    };

    const getStatusLabel = (status: string) => {
        const labels: Record<string, { ar: string; en: string }> = {
            pending: { ar: 'في الانتظار', en: 'Pending' },
            confirmed: { ar: 'تم التأكيد', en: 'Confirmed' },
            preparing: { ar: 'جاري التحضير', en: 'Preparing' },
            shipping: { ar: 'في الطريق', en: 'On the Way' },
            delivered: { ar: 'تم التوصيل', en: 'Delivered' },
            cancelled: { ar: 'ملغي', en: 'Cancelled' },
        };
        return labels[status] ? (isArabic ? labels[status].ar : labels[status].en) : status;
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending':
            case 'confirmed':
                return 'text-yellow-500 bg-yellow-500/10';
            case 'preparing':
                return 'text-orange-500 bg-orange-500/10';
            case 'shipping':
                return 'text-blue-500 bg-blue-500/10';
            case 'delivered':
                return 'text-green-500 bg-green-500/10';
            case 'cancelled':
                return 'text-red-500 bg-red-500/10';
            default:
                return 'text-muted-foreground bg-muted';
        }
    };

    // Not logged in - show message to order first
    if (!customer) {
        return (
            <div className="min-h-screen flex flex-col bg-background">
                <Header />
                <main className="flex-1 flex items-center justify-center px-4">
                    <div className="w-full max-w-md">
                        <div className="bg-card dark:bg-[#1F3240] rounded-2xl p-8 border border-border shadow-lg text-center">
                            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-6">
                                <ShoppingBag className="w-10 h-10 text-primary" />
                            </div>
                            <h1 className="text-2xl font-bold text-foreground mb-2">
                                {isArabic ? 'مفيش بيانات محفوظة' : 'No saved data'}
                            </h1>
                            <p className="text-muted-foreground mb-6">
                                {isArabic
                                    ? 'اطلب أي حاجة وهنحفظ بياناتك تلقائياً عشان تشوف طلباتك هنا'
                                    : 'Place an order and your data will be saved automatically so you can track your orders here'}
                            </p>

                            <Button
                                onClick={() => setLocation('/menu')}
                                className="w-full h-12 bg-primary text-primary-foreground font-bold mb-4"
                            >
                                {isArabic ? 'اطلب دلوقتي 🐟' : 'Order Now 🐟'}
                            </Button>

                            <div className="mt-6 pt-6 border-t border-border">
                                <p className="text-sm text-muted-foreground mb-3 flex items-center justify-center gap-2">
                                    <Mail className="w-4 h-4" />
                                    {isArabic ? 'عندك حساب على جهاز تاني؟' : 'Have an account on another device?'}
                                </p>
                                <Button
                                    variant="outline"
                                    onClick={() => setLocation('/my-orders')}
                                    className="w-full"
                                >
                                    {isArabic ? 'ادخل بالإيميل (Magic Link)' : 'Login via Email (Magic Link)'}
                                </Button>
                            </div>
                        </div>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    // Logged in - show profile
    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Header />

            <main className="flex-1 w-full max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* User Header */}
                <div className="bg-card dark:bg-[#1F3240] rounded-2xl p-6 border border-border mb-8">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
                                <User className="w-8 h-8 text-primary" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-foreground">{customer.name}</h1>
                                <p className="text-muted-foreground flex items-center gap-2">
                                    <Phone className="w-4 h-4" />
                                    {customer.phone}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-4 py-2 text-muted-foreground hover:text-red-500 transition-colors"
                        >
                            <LogOut className="w-5 h-5" />
                            <span className="hidden sm:inline">{isArabic ? 'خروج' : 'Logout'}</span>
                        </button>
                    </div>
                </div>

                {/* Orders Section */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                            <Package className="w-6 h-6 text-primary" />
                            {isArabic ? 'طلباتي' : 'My Orders'}
                        </h2>
                        <span className="text-sm text-muted-foreground">
                            {orders.length} {isArabic ? 'طلب' : 'orders'}
                        </span>
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-primary" />
                        </div>
                    ) : error ? (
                        <div className="bg-red-500/10 text-red-500 rounded-xl p-6 text-center">
                            <AlertCircle className="w-8 h-8 mx-auto mb-2" />
                            <p>{error}</p>
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="bg-card dark:bg-[#1F3240] rounded-2xl p-8 border border-border text-center">
                            <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-lg font-bold text-foreground mb-2">
                                {isArabic ? 'مفيش طلبات لسه' : 'No orders yet'}
                            </h3>
                            <p className="text-muted-foreground mb-4">
                                {isArabic ? 'جرب تطلب سمكنا الطازة!' : 'Try ordering our fresh fish!'}
                            </p>
                            <Button onClick={() => setLocation('/menu')}>
                                {isArabic ? 'تصفح المنتجات' : 'Browse Products'}
                            </Button>
                        </div>
                    ) : (
                        orders.map((order) => {
                            const StatusIcon = getStatusIcon(order.status);
                            return (
                                <div
                                    key={order.id}
                                    className="bg-card dark:bg-[#1F3240] rounded-2xl p-6 border border-border"
                                >
                                    {/* Order Header */}
                                    <div className="flex flex-wrap justify-between items-start gap-4 mb-4 pb-4 border-b border-border">
                                        <div>
                                            <p className="text-sm text-muted-foreground mb-1">
                                                {new Date(order.created_at).toLocaleDateString(isArabic ? 'ar-EG' : 'en-US')}
                                            </p>
                                            <p className="text-foreground font-bold text-lg">
                                                {order.tracking_number}
                                            </p>
                                        </div>
                                        <div
                                            className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${getStatusColor(order.status)}`}
                                        >
                                            <StatusIcon className="w-4 h-4" />
                                            <span className="text-sm font-medium">
                                                {getStatusLabel(order.status)}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Order Items */}
                                    {order.items && order.items.length > 0 && (
                                        <div className="space-y-2 mb-4">
                                            {order.items.map((item, index) => (
                                                <div
                                                    key={index}
                                                    className="flex justify-between text-sm"
                                                >
                                                    <span className="text-muted-foreground">
                                                        {item.product_name} x{item.quantity}
                                                    </span>
                                                    <span className="text-foreground font-medium">
                                                        {item.item_total} {isArabic ? 'جنيه' : 'EGP'}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Order Footer */}
                                    <div className="flex flex-wrap justify-between items-center gap-4 pt-4 border-t border-border">
                                        <p className="text-foreground">
                                            {isArabic ? 'الإجمالي:' : 'Total:'}{' '}
                                            <span className="text-primary font-bold text-lg">
                                                {order.total} {isArabic ? 'جنيه' : 'EGP'}
                                            </span>
                                        </p>
                                        <div className="flex gap-2">
                                            {order.status !== 'delivered' && order.status !== 'cancelled' && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setLocation(`/track/${order.tracking_number}`)}
                                                >
                                                    <Clock className="w-4 h-4 mr-2" />
                                                    {isArabic ? 'تتبع' : 'Track'}
                                                </Button>
                                            )}
                                            <Button
                                                size="sm"
                                                onClick={() => handleReorder(order)}
                                            >
                                                <RefreshCw className="w-4 h-4 mr-2" />
                                                {isArabic ? 'اطلب تاني' : 'Reorder'}
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
}
