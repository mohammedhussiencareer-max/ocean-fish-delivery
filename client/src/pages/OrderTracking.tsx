import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import {
    Search, Package, Ship, Anchor, Box, CheckCircle, Clock, MapPin, Phone, Bell,
    Loader2, RefreshCw, Copy, Share2, Star, RotateCcw, X, ChefHat, Truck,
    PartyPopper, Timer, ExternalLink, PhoneCall, MessageCircle
} from 'lucide-react';
import { useNotifications } from '@/hooks/useNotifications';
import { toast } from 'sonner';
import LiveTrackingMap from '@/components/LiveTrackingMap';
import { io, Socket } from 'socket.io-client';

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
    updated_at?: string;
    items?: OrderItem[];
    driver_name?: string;
    driver_phone?: string;
    estimated_delivery?: string;
    customer_lat?: number;
    customer_lng?: number;
}

interface StatusHistory {
    status: string;
    timestamp: Date;
    label: string;
}

// Status to steps mapping
const statusSteps: Record<string, number> = {
    pending: 1,
    confirmed: 1,
    preparing: 2,
    shipping: 3,
    delivered: 4,
    cancelled: 0,
};

// Confetti component
function Confetti() {
    const confettiPieces = useMemo(() =>
        Array.from({ length: 50 }).map((_, i) => ({
            id: i,
            left: Math.random() * 100,
            delay: Math.random() * 2,
            duration: 2 + Math.random() * 2,
            color: ['#0891B2', '#F59E0B', '#10B981', '#EF4444', '#8B5CF6'][Math.floor(Math.random() * 5)],
            size: 8 + Math.random() * 8,
        })), []);

    return (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
            {confettiPieces.map((piece) => (
                <motion.div
                    key={piece.id}
                    initial={{ y: -20, x: `${piece.left}vw`, opacity: 1, rotate: 0 }}
                    animate={{
                        y: '100vh',
                        opacity: 0,
                        rotate: 360 * (Math.random() > 0.5 ? 1 : -1),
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
                        borderRadius: Math.random() > 0.5 ? '50%' : '0%',
                    }}
                />
            ))}
        </div>
    );
}

// Animated Fish Icon
function AnimatedFishIcon({ progress }: { progress: number }) {
    return (
        <motion.div
            className="absolute -top-3 z-20"
            style={{ left: `${Math.max(0, Math.min(100, progress))}%` }}
            animate={{
                y: [0, -5, 0],
                rotate: progress === 100 ? 0 : [0, 5, -5, 0],
            }}
            transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: 'easeInOut'
            }}
        >
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center shadow-lg border-2 border-primary-foreground">
                {progress === 100 ? (
                    <PartyPopper className="w-5 h-5 text-primary-foreground" />
                ) : progress >= 75 ? (
                    <Truck className="w-5 h-5 text-primary-foreground" />
                ) : progress >= 50 ? (
                    <ChefHat className="w-5 h-5 text-primary-foreground" />
                ) : (
                    <Ship className="w-5 h-5 text-primary-foreground" />
                )}
            </div>
        </motion.div>
    );
}

// Delivery ETA Component - Fetches real-time ETA from Google Distance Matrix API
function DeliveryETA({
    customerLat,
    customerLng,
    driverLat,
    driverLng,
    isArabic
}: {
    customerLat?: number;
    customerLng?: number;
    driverLat?: number;
    driverLng?: number;
    isArabic: boolean
}) {
    const [eta, setEta] = useState<{
        duration_text: string;
        duration_seconds: number;
        distance_text: string;
        is_estimate: boolean;
    } | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchETA = useCallback(async () => {
        if (!customerLat || !customerLng) {
            setLoading(false);
            return;
        }

        try {
            const params = new URLSearchParams({
                customer_lat: String(customerLat),
                customer_lng: String(customerLng),
            });

            if (driverLat && driverLng) {
                params.append('driver_lat', String(driverLat));
                params.append('driver_lng', String(driverLng));
            }

            const response = await fetch(`/api/eta?${params}`);
            const data = await response.json();
            setEta(data);
        } catch (error) {
            console.error('Failed to fetch ETA:', error);
            setEta({
                duration_text: isArabic ? '30-45 دقيقة' : '30-45 min',
                duration_seconds: 2100,
                distance_text: '',
                is_estimate: true
            });
        } finally {
            setLoading(false);
        }
    }, [customerLat, customerLng, driverLat, driverLng, isArabic]);

    // Fetch ETA on mount and every 60 seconds
    useEffect(() => {
        fetchETA();
        const interval = setInterval(fetchETA, 60000); // Update every minute
        return () => clearInterval(interval);
    }, [fetchETA]);

    if (loading) {
        return (
            <div className="flex items-center gap-2">
                <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <span className="text-sm text-muted-foreground">
                    {isArabic ? 'جاري حساب الوقت...' : 'Calculating...'}
                </span>
            </div>
        );
    }

    if (!eta) {
        return null;
    }

    return (
        <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-2">
                <Timer className="w-5 h-5 text-primary animate-pulse" />
                <span className="font-mono text-xl sm:text-2xl font-black text-primary">
                    {eta.duration_text}
                </span>
            </div>
            {eta.distance_text && (
                <span className="text-xs text-muted-foreground">
                    {eta.distance_text} {eta.is_estimate && (isArabic ? '(تقديري)' : '(estimate)')}
                </span>
            )}
        </div>
    );
}

// Legacy Countdown Timer - kept for backwards compatibility
function CountdownTimer({ targetMinutes, isArabic }: { targetMinutes: number; isArabic: boolean }) {
    const [timeLeft, setTimeLeft] = useState(targetMinutes * 60);

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft((prev) => Math.max(0, prev - 1));
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    return (
        <div className="flex items-center gap-2">
            <Timer className="w-5 h-5 text-primary animate-pulse" />
            <span className="font-mono text-2xl font-black text-primary">
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
            <span className="text-sm text-muted-foreground">
                {isArabic ? 'متبقي' : 'remaining'}
            </span>
        </div>
    );
}

// Star Rating Component
function StarRating({ rating, onRate, isArabic }: { rating: number; onRate: (r: number) => void; isArabic: boolean }) {
    const [hover, setHover] = useState(0);

    return (
        <div className="flex flex-col items-center gap-3">
            <p className="text-foreground font-medium">{isArabic ? 'قيّم تجربتك' : 'Rate your experience'}</p>
            <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                    <button
                        key={star}
                        onClick={() => onRate(star)}
                        onMouseEnter={() => setHover(star)}
                        onMouseLeave={() => setHover(0)}
                        className="transition-transform hover:scale-110"
                    >
                        <Star
                            className={`w-8 h-8 ${star <= (hover || rating)
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-muted-foreground'
                                }`}
                        />
                    </button>
                ))}
            </div>
        </div>
    );
}

// Skeleton Loading
function OrderSkeleton() {
    return (
        <div className="bg-card dark:bg-[#1F3240] rounded-2xl p-6 border border-border shadow-lg animate-pulse">
            <div className="flex justify-between mb-6 pb-6 border-b border-border">
                <div className="space-y-2">
                    <div className="h-4 w-20 bg-muted rounded"></div>
                    <div className="h-6 w-32 bg-muted rounded"></div>
                </div>
                <div className="space-y-2 text-right">
                    <div className="h-4 w-16 bg-muted rounded ml-auto"></div>
                    <div className="h-6 w-24 bg-muted rounded"></div>
                </div>
            </div>
            <div className="space-y-6">
                <div className="h-4 w-32 bg-muted rounded"></div>
                <div className="flex justify-between">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="flex flex-col items-center gap-2">
                            <div className="w-12 h-12 bg-muted rounded-full"></div>
                            <div className="h-3 w-16 bg-muted rounded"></div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export default function OrderTracking() {
    const params = useParams<{ trackingNumber?: string }>();
    const [, navigate] = useLocation();
    const [searchType, setSearchType] = useState<'order' | 'phone'>('order');
    const [searchValue, setSearchValue] = useState('');
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
    const [showConfetti, setShowConfetti] = useState(false);
    const [userRating, setUserRating] = useState(0);
    const [showRating, setShowRating] = useState(false);
    const [statusHistory, setStatusHistory] = useState<StatusHistory[]>([]);
    const { permission, requestPermission, sendOrderNotification } = useNotifications();
    const { i18n } = useTranslation();
    const isArabic = i18n.language === 'ar';

    // Socket.io for real-time driver tracking
    const socketRef = useRef<Socket | null>(null);
    const [liveLocation, setLiveLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [isLiveTracking, setIsLiveTracking] = useState(false);

    // Connect to Socket.io for live tracking
    useEffect(() => {
        if (!order?.tracking_number) return;

        // Always use the current origin for socket connection
        // This works both in development and production
        const socketUrl = window.location.origin;

        socketRef.current = io(socketUrl, {
            transports: ['websocket', 'polling'],
            reconnection: true,
        });

        socketRef.current.on('connect', () => {
            console.log('🔌 Connected to tracking socket');
            // Join the order room to receive updates
            socketRef.current?.emit('customer_join', order.tracking_number);
        });

        // Listen for order status updates (real-time from admin/driver dashboard)
        socketRef.current.on('order_status_update', (data: { orderId: string; status: string; order: any }) => {
            if (data.orderId === order.tracking_number) {
                console.log('📢 Order status updated:', data.status);
                // Update the order state with new data directly
                setOrder(data.order);
                setLastUpdate(new Date());

                // Show notification toast
                toast.success(
                    isArabic
                        ? `تم تحديث حالة الطلب: ${data.status}`
                        : `Order status updated: ${data.status}`
                );

                // Send browser notification if permission granted
                if (permission === 'granted') {
                    sendOrderNotification(data.orderId, data.status);
                }
            }
        });

        socketRef.current.on('order_location_update', (data: { orderId: string; lat: number; lng: number }) => {
            if (data.orderId === order.tracking_number) {
                setLiveLocation({ lat: data.lat, lng: data.lng });
                setIsLiveTracking(true);
                console.log('📍 Live location update:', data.lat, data.lng);
            }
        });

        socketRef.current.on('driver_status', (data: { orderId: string; status: string }) => {
            if (data.orderId === order.tracking_number && data.status === 'offline') {
                setIsLiveTracking(false);
                toast.info(isArabic ? 'السائق غير متصل حالياً' : 'Driver is currently offline');
            }
        });

        socketRef.current.on('disconnect', () => {
            console.log('🔌 Disconnected from tracking socket');
        });

        return () => {
            socketRef.current?.disconnect();
            socketRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [order?.tracking_number, isArabic, permission, sendOrderNotification]);

    // Generate status history based on current status
    const generateStatusHistory = useCallback((currentStatus: string, createdAt: string) => {
        const history: StatusHistory[] = [];
        const created = new Date(createdAt);
        const statuses = ['pending', 'confirmed', 'preparing', 'shipping', 'delivered'];
        const currentIndex = statuses.indexOf(currentStatus);

        statuses.slice(0, currentIndex + 1).forEach((status, index) => {
            const timestamp = new Date(created.getTime() + index * 15 * 60000); // 15 min intervals
            history.push({
                status,
                timestamp,
                label: {
                    pending: isArabic ? 'تم استلام الطلب' : 'Order received',
                    confirmed: isArabic ? 'تم تأكيد الطلب' : 'Order confirmed',
                    preparing: isArabic ? 'جاري التحضير' : 'Preparing',
                    shipping: isArabic ? 'في الطريق' : 'Out for delivery',
                    delivered: isArabic ? 'تم التوصيل' : 'Delivered',
                }[status] || status,
            });
        });

        return history;
    }, [isArabic]);

    // Auto-search when URL has tracking number
    useEffect(() => {
        if (params.trackingNumber) {
            setSearchValue(params.trackingNumber);
            searchOrder(params.trackingNumber);
        }
    }, [params.trackingNumber]);

    // Show confetti and rating for delivered orders
    useEffect(() => {
        if (order?.status === 'delivered') {
            setShowConfetti(true);
            setTimeout(() => setShowConfetti(false), 4000);
            setTimeout(() => setShowRating(true), 1500);
        }
    }, [order?.status]);

    // Search for an order by tracking number
    const searchOrder = async (trackingNum: string) => {
        if (!trackingNum.trim()) return;

        setError('');
        setLoading(true);

        try {
            const res = await fetch(`/api/orders/track/${trackingNum}`);

            if (res.ok) {
                const data = await res.json();
                setOrder(data);
                setLastUpdate(new Date());
                setStatusHistory(generateStatusHistory(data.status, data.created_at));
            } else {
                setError(isArabic ? 'لم يتم العثور على الطلب. تأكد من الرقم وحاول مرة أخرى.' : 'Order not found. Check the number and try again.');
                setOrder(null);
            }
        } catch (err) {
            setError(isArabic ? 'حدث خطأ في الاتصال. حاول مرة أخرى.' : 'Connection error. Please try again.');
            setOrder(null);
        } finally {
            setLoading(false);
        }
    };

    // Copy tracking number
    const copyTrackingNumber = () => {
        if (order) {
            navigator.clipboard.writeText(order.tracking_number);
            toast.success(isArabic ? 'تم نسخ رقم التتبع!' : 'Tracking number copied!');
        }
    };

    // Share order
    const shareOrder = async () => {
        if (order && navigator.share) {
            try {
                await navigator.share({
                    title: isArabic ? 'تتبع طلبي - أوشن' : 'Track My Order - Ocean',
                    text: isArabic
                        ? `تتبع طلبي رقم ${order.tracking_number}`
                        : `Track my order #${order.tracking_number}`,
                    url: `${window.location.origin}/track/${order.tracking_number}`,
                });
            } catch (err) {
                // User cancelled
            }
        } else if (order) {
            navigator.clipboard.writeText(`${window.location.origin}/track/${order.tracking_number}`);
            toast.success(isArabic ? 'تم نسخ رابط التتبع!' : 'Tracking link copied!');
        }
    };

    // Re-order
    const handleReorder = () => {
        // For now, navigate to menu with a toast
        toast.success(isArabic ? 'إعادة الطلب قريباً!' : 'Re-order coming soon!');
        navigate('/menu');
    };

    // Rate order
    const handleRate = (rating: number) => {
        setUserRating(rating);
        toast.success(isArabic ? `شكراً! تقييمك ${rating} نجوم 🌟` : `Thanks! You rated ${rating} stars 🌟`);
        setShowRating(false);
    };

    // Test notification
    const handleTestNotification = async () => {
        if (permission !== 'granted') {
            const result = await requestPermission();
            if (result !== 'granted') return;
        }
        if (order) {
            sendOrderNotification(order.tracking_number, order.status);
        }
    };

    // Refetch order status
    const refreshOrderStatus = useCallback(async () => {
        if (!order) return;

        try {
            const res = await fetch(`/api/orders/track/${order.tracking_number}`);
            if (res.ok) {
                const data = await res.json();
                if (data.status !== order.status) {
                    if (permission === 'granted') {
                        sendOrderNotification(data.tracking_number, data.status);
                    }
                }
                setOrder(data);
                setLastUpdate(new Date());
                setStatusHistory(generateStatusHistory(data.status, data.created_at));
            }
        } catch (err) {
            console.error('Failed to refresh order status');
        }
    }, [order, permission, sendOrderNotification, generateStatusHistory]);

    // Auto-refresh every 10 seconds
    useEffect(() => {
        if (!order || order.status === 'delivered' || order.status === 'cancelled') {
            return;
        }
        const interval = setInterval(refreshOrderStatus, 10000);
        return () => clearInterval(interval);
    }, [order, refreshOrderStatus]);

    // Handle search
    const handleSearch = async () => {
        if (!searchValue.trim()) return;

        setError('');
        setLoading(true);

        try {
            const url = searchType === 'order'
                ? `/api/orders/track/${searchValue}`
                : `/api/orders/phone/${searchValue}`;

            const res = await fetch(url);

            if (res.ok) {
                const data = await res.json();
                if (searchType === 'phone') {
                    if (data.length > 0) {
                        setOrder(data[0]);
                        setLastUpdate(new Date());
                        setStatusHistory(generateStatusHistory(data[0].status, data[0].created_at));
                    } else {
                        setError(isArabic ? 'لم يتم العثور على طلبات.' : 'No orders found.');
                        setOrder(null);
                    }
                } else {
                    setOrder(data);
                    setLastUpdate(new Date());
                    setStatusHistory(generateStatusHistory(data.status, data.created_at));
                }
            } else {
                setError(isArabic ? 'لم يتم العثور على الطلب.' : 'Order not found.');
                setOrder(null);
            }
        } catch (err) {
            setError(isArabic ? 'حدث خطأ. حاول مرة أخرى.' : 'Error. Please try again.');
            setOrder(null);
        } finally {
            setLoading(false);
        }
    };

    // Get order steps with progress
    const getOrderProgress = (status: string) => {
        const step = statusSteps[status] || 0;
        return (step / 4) * 100;
    };

    const getOrderSteps = (status: string) => {
        const currentStep = statusSteps[status] || 0;
        return [
            { id: 1, label: isArabic ? 'تم الاستلام' : 'Received', icon: Package, completed: currentStep >= 1, current: currentStep === 1 },
            { id: 2, label: isArabic ? 'جاري التحضير' : 'Preparing', icon: ChefHat, completed: currentStep >= 2, current: currentStep === 2 },
            { id: 3, label: isArabic ? 'في الطريق' : 'On the Way', icon: Truck, completed: currentStep >= 3, current: currentStep === 3 },
            { id: 4, label: isArabic ? 'تم التوصيل' : 'Delivered', icon: CheckCircle, completed: currentStep >= 4, current: currentStep === 4 },
        ];
    };

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Header />

            {/* Confetti Effect */}
            <AnimatePresence>
                {showConfetti && <Confetti />}
            </AnimatePresence>

            <main className="flex-1 w-full max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {/* Page Title with Swimming Fish */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-10"
                >
                    <div className="inline-flex items-center gap-3 mb-4">
                        <motion.span
                            animate={{ x: [0, 10, 0] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="text-4xl"
                        >
                            🐟
                        </motion.span>
                        <h1 className="text-3xl md:text-4xl font-black text-foreground">
                            {isArabic ? 'تتبع طلبك' : 'Track Your Order'}
                        </h1>
                        <motion.span
                            animate={{ x: [0, -10, 0] }}
                            transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                            className="text-4xl transform scale-x-[-1]"
                        >
                            🐟
                        </motion.span>
                    </div>
                    <p className="text-muted-foreground text-lg">
                        {isArabic ? 'أدخل رقم الطلب أو رقم الهاتف لمتابعة حالة التوصيل' : 'Enter order number or phone to track delivery status'}
                    </p>
                </motion.div>

                {/* Search Box with Glassmorphism */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-card/80 dark:bg-[#1F3240]/80 backdrop-blur-xl rounded-2xl p-6 border border-border/50 shadow-2xl mb-10"
                >
                    {/* Search Type Toggle */}
                    <div className="flex gap-4 mb-6">
                        <button
                            onClick={() => {
                                setSearchType('order');
                                setSearchValue('');
                                setOrder(null);
                                setError('');
                            }}
                            className={`flex-1 py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${searchType === 'order'
                                ? 'bg-primary text-primary-foreground shadow-lg'
                                : 'bg-muted/50 dark:bg-[#283639]/50 text-foreground hover:bg-primary/20'
                                }`}
                        >
                            <Package className="w-5 h-5" />
                            {isArabic ? 'رقم الطلب' : 'Order Number'}
                        </button>
                        <button
                            onClick={() => {
                                setSearchType('phone');
                                setSearchValue('');
                                setOrder(null);
                                setError('');
                            }}
                            className={`flex-1 py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${searchType === 'phone'
                                ? 'bg-primary text-primary-foreground shadow-lg'
                                : 'bg-muted/50 dark:bg-[#283639]/50 text-foreground hover:bg-primary/20'
                                }`}
                        >
                            <Phone className="w-5 h-5" />
                            {isArabic ? 'رقم الهاتف' : 'Phone Number'}
                        </button>
                    </div>

                    {/* Search Input */}
                    <div className="flex gap-3">
                        <div className="flex-1 relative">
                            <input
                                type="text"
                                value={searchValue}
                                onChange={(e) => setSearchValue(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                                placeholder={
                                    searchType === 'order'
                                        ? (isArabic ? 'مثال: OCN-2024-001' : 'e.g., OCN-2024-001')
                                        : (isArabic ? 'مثال: 01012345678' : 'e.g., 01012345678')
                                }
                                className="w-full h-14 px-5 bg-muted/50 dark:bg-[#283639]/50 border-none rounded-xl text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:outline-none text-lg"
                            />
                        </div>
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleSearch}
                            disabled={loading}
                            className="h-14 px-8 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl transition-all flex items-center gap-2 shadow-lg disabled:opacity-50"
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <Search className="w-5 h-5" />
                            )}
                            {isArabic ? 'بحث' : 'Search'}
                        </motion.button>
                    </div>

                    {/* Error Message */}
                    <AnimatePresence>
                        {error && (
                            <motion.p
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="mt-4 text-red-500 text-center text-sm flex items-center justify-center gap-2"
                            >
                                <X className="w-4 h-4" />
                                {error}
                            </motion.p>
                        )}
                    </AnimatePresence>
                </motion.div>

                {/* Loading Skeleton */}
                {loading && <OrderSkeleton />}

                {/* Order Details */}
                <AnimatePresence mode="wait">
                    {order && !loading && (
                        <motion.div
                            key={order.tracking_number}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="space-y-6"
                        >
                            {/* Main Order Card with Glassmorphism */}
                            <div className="bg-card/80 dark:bg-[#1F3240]/80 backdrop-blur-xl rounded-2xl p-6 border border-border/50 shadow-2xl">
                                {/* Order Header with Actions */}
                                <div className="flex flex-wrap justify-between items-start gap-4 mb-6 pb-6 border-b border-border">
                                    <div>
                                        <p className="text-muted-foreground text-sm mb-1">{isArabic ? 'رقم الطلب' : 'Order Number'}</p>
                                        <div className="flex items-center gap-3">
                                            <p className="text-foreground font-bold text-xl">{order.tracking_number}</p>
                                            <button
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    copyTrackingNumber();
                                                }}
                                                className="p-2 bg-muted hover:bg-primary/20 rounded-lg transition-all cursor-pointer"
                                                title={isArabic ? 'نسخ' : 'Copy'}
                                                type="button"
                                            >
                                                <Copy className="w-5 h-5 text-primary" />
                                            </button>
                                            <button
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    shareOrder();
                                                }}
                                                className="p-2 bg-muted hover:bg-primary/20 rounded-lg transition-all cursor-pointer"
                                                title={isArabic ? 'مشاركة' : 'Share'}
                                                type="button"
                                            >
                                                <Share2 className="w-5 h-5 text-primary" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="text-left">
                                        <p className="text-muted-foreground text-sm mb-1">{isArabic ? 'الإجمالي' : 'Total'}</p>
                                        <p className="text-primary font-bold text-2xl">{order.total} {isArabic ? 'جنيه' : 'EGP'}</p>
                                    </div>
                                </div>

                                {/* Last Update Badge */}
                                {lastUpdate && (
                                    <div className="flex items-center justify-center gap-2 mb-6 text-xs text-muted-foreground">
                                        <RefreshCw className="w-3 h-3" />
                                        {isArabic ? 'آخر تحديث: ' : 'Last updated: '}
                                        {lastUpdate.toLocaleTimeString(isArabic ? 'ar-EG' : 'en-US')}
                                    </div>
                                )}

                                {/* Tracking Map */}
                                {order.status !== 'cancelled' && (
                                    <div className="mb-8">
                                        <LiveTrackingMap
                                            status={order.status}
                                            liveLocation={liveLocation}
                                            customerCoords={order.customer_lat && order.customer_lng ? { lat: order.customer_lat, lng: order.customer_lng } : null}
                                        />
                                        {isLiveTracking && (
                                            <div className="mt-2 flex items-center justify-center gap-2 text-xs text-green-500">
                                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                                                {isArabic ? 'تتبع مباشر' : 'Live tracking active'}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Tracking Timeline */}
                                <div className="mb-8">
                                    <h3 className="text-foreground font-bold mb-8">{isArabic ? 'حالة الطلب' : 'Order Status'}</h3>

                                    <div className="relative">
                                        {/* Steps Container */}
                                        <div className="flex justify-between items-start">
                                            {getOrderSteps(order.status).map((step, index) => {
                                                const Icon = step.icon;
                                                const isLast = index === getOrderSteps(order.status).length - 1;
                                                return (
                                                    <div key={step.id} className="flex-1 relative">
                                                        <div className="flex flex-col items-center">
                                                            {/* Step Icon */}
                                                            <motion.div
                                                                initial={{ scale: 0.8, opacity: 0 }}
                                                                animate={{ scale: 1, opacity: 1 }}
                                                                transition={{ delay: step.id * 0.15 }}
                                                                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all relative z-10 ${step.completed
                                                                    ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30'
                                                                    : 'bg-muted dark:bg-[#283639] text-muted-foreground border-2 border-border'
                                                                    } ${step.current ? 'ring-4 ring-primary/30 scale-110' : ''}`}
                                                            >
                                                                <Icon className="w-6 h-6" />
                                                            </motion.div>
                                                            {/* Step Label */}
                                                            <p className={`mt-3 text-sm text-center font-medium ${step.completed ? 'text-foreground' : 'text-muted-foreground'
                                                                }`}>
                                                                {step.label}
                                                            </p>
                                                        </div>
                                                        {/* Connector Line */}
                                                        {!isLast && (
                                                            <div className={`absolute top-7 w-full h-1 -z-0 ${isArabic ? 'right-1/2' : 'left-1/2'}`}>
                                                                <div className="w-full h-full bg-muted dark:bg-[#283639] rounded-full" />
                                                                <motion.div
                                                                    className={`absolute top-0 h-full rounded-full ${isArabic
                                                                        ? 'right-0 bg-gradient-to-l'
                                                                        : 'left-0 bg-gradient-to-r'
                                                                        } from-primary to-cyan-400`}
                                                                    initial={{ width: '0%' }}
                                                                    animate={{ width: step.completed ? '100%' : '0%' }}
                                                                    transition={{ duration: 0.8, delay: step.id * 0.2 }}
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>

                                {/* Status-specific Cards */}
                                {order.status === 'shipping' && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="p-5 bg-gradient-to-r from-primary/20 to-cyan-500/10 rounded-xl border border-primary/30 mb-6"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <motion.div
                                                    animate={{ scale: [1, 1.1, 1] }}
                                                    transition={{ duration: 1, repeat: Infinity }}
                                                    className="w-14 h-14 bg-primary rounded-full flex items-center justify-center"
                                                >
                                                    <Truck className="w-7 h-7 text-primary-foreground" />
                                                </motion.div>
                                                <div>
                                                    <p className="text-foreground font-bold text-lg">{isArabic ? '🚚 في الطريق إليك!' : '🚚 On the way!'}</p>
                                                    <p className="text-sm text-muted-foreground">{isArabic ? 'المندوب على بعد دقائق قليلة' : 'Driver is minutes away'}</p>
                                                </div>
                                            </div>
                                            <DeliveryETA
                                                customerLat={order.customer_lat}
                                                customerLng={order.customer_lng}
                                                driverLat={liveLocation?.lat}
                                                driverLng={liveLocation?.lng}
                                                isArabic={isArabic}
                                            />
                                        </div>
                                    </motion.div>
                                )}

                                {order.status === 'preparing' && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="p-5 bg-gradient-to-r from-yellow-500/20 to-orange-500/10 rounded-xl border border-yellow-500/30 mb-6"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <motion.div
                                                    animate={{ rotate: [0, 10, -10, 0] }}
                                                    transition={{ duration: 1.5, repeat: Infinity }}
                                                    className="w-14 h-14 bg-yellow-500 rounded-full flex items-center justify-center"
                                                >
                                                    <ChefHat className="w-7 h-7 text-white" />
                                                </motion.div>
                                                <div>
                                                    <p className="text-foreground font-bold text-lg">{isArabic ? '🍳 جاري تحضير طلبك' : '🍳 Preparing your order'}</p>
                                                    <p className="text-sm text-muted-foreground">{isArabic ? 'طلبك في المطبخ الآن' : 'Your order is in the kitchen'}</p>
                                                </div>
                                            </div>
                                            <DeliveryETA
                                                customerLat={order.customer_lat}
                                                customerLng={order.customer_lng}
                                                isArabic={isArabic}
                                            />
                                        </div>
                                    </motion.div>
                                )}

                                {order.status === 'delivered' && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="p-5 bg-gradient-to-r from-green-500/20 to-emerald-500/10 rounded-xl border border-green-500/30 mb-6"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="w-14 h-14 bg-green-500 rounded-full flex items-center justify-center">
                                                    <CheckCircle className="w-7 h-7 text-white" />
                                                </div>
                                                <div>
                                                    <p className="text-foreground font-bold text-lg">{isArabic ? '✅ تم التوصيل بنجاح!' : '✅ Delivered successfully!'}</p>
                                                    <p className="text-sm text-muted-foreground">{isArabic ? 'شكراً لك، بالهنا والشفا 🐟' : 'Thank you! Enjoy your meal 🐟'}</p>
                                                </div>
                                            </div>
                                            <button
                                                onClick={handleReorder}
                                                className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
                                            >
                                                <RotateCcw className="w-4 h-4" />
                                                {isArabic ? 'إعادة الطلب' : 'Reorder'}
                                            </button>
                                        </div>
                                    </motion.div>
                                )}

                                {/* Rating Modal */}
                                <AnimatePresence>
                                    {showRating && order.status === 'delivered' && !userRating && (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.9 }}
                                            className="p-6 bg-muted/50 dark:bg-[#283639]/50 rounded-xl mb-6 text-center"
                                        >
                                            <StarRating rating={userRating} onRate={handleRate} isArabic={isArabic} />
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Order Info Grid */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                                    <div className="p-4 bg-muted/50 dark:bg-[#283639]/50 rounded-xl">
                                        <div className="flex items-center gap-3 mb-2">
                                            <MapPin className="w-5 h-5 text-primary" />
                                            <span className="text-muted-foreground text-sm">{isArabic ? 'عنوان التوصيل' : 'Delivery Address'}</span>
                                        </div>
                                        <p className="text-foreground font-medium">{order.address_text}</p>
                                    </div>
                                    <div className="p-4 bg-muted/50 dark:bg-[#283639]/50 rounded-xl">
                                        <div className="flex items-center gap-3 mb-2">
                                            <Clock className="w-5 h-5 text-primary" />
                                            <span className="text-muted-foreground text-sm">{isArabic ? 'تاريخ الطلب' : 'Order Date'}</span>
                                        </div>
                                        <p className="text-foreground font-medium">{new Date(order.created_at).toLocaleString(isArabic ? 'ar-EG' : 'en-US')}</p>
                                    </div>
                                </div>

                                {/* Driver Contact - if shipping */}
                                {order.status === 'shipping' && (
                                    <div className="flex gap-3 mb-6">
                                        <a
                                            href="tel:+201234567890"
                                            className="flex-1 flex items-center justify-center gap-2 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl font-medium transition-colors"
                                        >
                                            <PhoneCall className="w-5 h-5" />
                                            {isArabic ? 'اتصل بالمندوب' : 'Call Driver'}
                                        </a>
                                        <a
                                            href="https://wa.me/201234567890"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex-1 flex items-center justify-center gap-2 py-3 bg-[#25D366] hover:bg-[#20BD5A] text-white rounded-xl font-medium transition-colors"
                                        >
                                            <MessageCircle className="w-5 h-5" />
                                            {isArabic ? 'واتساب المندوب' : 'WhatsApp Driver'}
                                        </a>
                                    </div>
                                )}

                                {/* Order Items */}
                                <div className="pt-6 border-t border-border">
                                    <h3 className="text-foreground font-bold mb-4">{isArabic ? 'محتويات الطلب' : 'Order Contents'}</h3>
                                    <ul className="space-y-3">
                                        {order.items?.map((item, index) => (
                                            <motion.li
                                                key={index}
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: index * 0.1 }}
                                                className="flex items-center justify-between p-3 bg-muted/30 dark:bg-[#283639]/30 rounded-lg"
                                            >
                                                <span className="flex items-center gap-3">
                                                    <span className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                                                        <Anchor className="w-4 h-4 text-primary" />
                                                    </span>
                                                    <span className="text-foreground">{item.product_name}</span>
                                                    <span className="text-muted-foreground">×{item.quantity}</span>
                                                </span>
                                                <span className="font-medium text-foreground">{item.item_total} {isArabic ? 'جنيه' : 'EGP'}</span>
                                            </motion.li>
                                        ))}
                                    </ul>
                                </div>
                            </div>

                            {/* Status History Timeline */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="bg-card/80 dark:bg-[#1F3240]/80 backdrop-blur-xl rounded-2xl p-6 border border-border/50 shadow-lg"
                            >
                                <h3 className="text-foreground font-bold mb-6 flex items-center gap-2">
                                    <Clock className="w-5 h-5 text-primary" />
                                    {isArabic ? 'سجل التحديثات' : 'Status History'}
                                </h3>
                                <div className="space-y-4">
                                    {statusHistory.map((item, index) => (
                                        <motion.div
                                            key={index}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.1 }}
                                            className="flex items-start gap-4"
                                        >
                                            <div className="flex flex-col items-center">
                                                <div className={`w-3 h-3 rounded-full ${index === statusHistory.length - 1 ? 'bg-primary' : 'bg-muted-foreground'}`} />
                                                {index < statusHistory.length - 1 && (
                                                    <div className="w-0.5 h-8 bg-muted-foreground/30" />
                                                )}
                                            </div>
                                            <div className="flex-1 pb-4">
                                                <p className="text-foreground font-medium">{item.label}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {item.timestamp.toLocaleString(isArabic ? 'ar-EG' : 'en-US')}
                                                </p>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </motion.div>

                            {/* Notification Button */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="bg-card/80 dark:bg-[#1F3240]/80 backdrop-blur-xl rounded-2xl p-6 border border-border/50 shadow-lg"
                            >
                                <button
                                    onClick={handleTestNotification}
                                    className="w-full flex items-center justify-center gap-3 py-4 px-4 bg-gradient-to-r from-primary to-cyan-500 hover:from-primary/90 hover:to-cyan-500/90 text-primary-foreground rounded-xl font-bold text-lg transition-all shadow-lg"
                                >
                                    <Bell className="w-6 h-6" />
                                    {permission === 'granted'
                                        ? (isArabic ? 'اختبار الإشعارات' : 'Test Notifications')
                                        : (isArabic ? '🔔 تفعيل الإشعارات' : '🔔 Enable Notifications')
                                    }
                                </button>
                                <p className="text-xs text-muted-foreground text-center mt-3">
                                    {permission === 'granted'
                                        ? (isArabic ? 'ستصلك إشعارات تلقائية عند تغير حالة الطلب' : 'You will receive automatic notifications on status changes')
                                        : (isArabic ? 'فعّل الإشعارات لتحصل على تنبيهات فورية' : 'Enable notifications for instant alerts')
                                    }
                                </p>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Help Note */}
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="text-center text-muted-foreground text-sm mt-10"
                >
                    {isArabic ? 'محتاج مساعدة؟ تواصل معانا على' : 'Need help? Contact us at'}{' '}
                    <a href="tel:+201234567890" className="text-primary hover:underline font-medium">
                        01234567890
                    </a>
                </motion.p>
            </main>

            <Footer />
        </div>
    );
}
