import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Package, ShoppingCart, DollarSign, Clock, TrendingUp, RefreshCw, Bell } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';

interface Analytics {
    today_sales: number;
    today_orders: number;
    avg_order_value: number;
    pending_orders: number;
    orders_by_status: { status: string; count: number }[];
}

interface Order {
    id: number;
    tracking_number: string;
    customer_name: string;
    customer_phone: string;
    total: number;
    status: string;
    created_at: string;
}

interface TopProduct {
    product_name: string;
    total_quantity: number;
    total_sales: number;
}

const statusLabels: Record<string, string> = {
    pending: 'جديد',
    confirmed: 'مؤكد',
    preparing: 'جاري التحضير',
    shipping: 'في الطريق',
    delivered: 'تم التوصيل',
    cancelled: 'ملغي',
};

const statusColors: Record<string, string> = {
    pending: 'bg-blue-100 text-blue-800',
    confirmed: 'bg-indigo-100 text-indigo-800',
    preparing: 'bg-yellow-100 text-yellow-800',
    shipping: 'bg-orange-100 text-orange-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
};

export default function AdminDashboard() {
    const [analytics, setAnalytics] = useState<Analytics | null>(null);
    const [recentOrders, setRecentOrders] = useState<Order[]>([]);
    const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [newOrderAlert, setNewOrderAlert] = useState(false);

    // Fetch analytics
    const fetchData = async () => {
        try {
            const [analyticsRes, ordersRes, topRes] = await Promise.all([
                fetch('/api/admin/analytics/today'),
                fetch('/api/admin/orders?limit=10'),
                fetch('/api/admin/analytics/top-products'),
            ]);

            if (analyticsRes.ok) {
                setAnalytics(await analyticsRes.json());
            }
            if (ordersRes.ok) {
                setRecentOrders(await ordersRes.json());
            }
            if (topRes.ok) {
                setTopProducts(await topRes.json());
            }
        } catch (error) {
            console.error('Failed to fetch data:', error);
        } finally {
            setLoading(false);
        }
    };

    // Initial fetch
    useEffect(() => {
        fetchData();
    }, []);

    // Real-time updates via SSE
    useEffect(() => {
        const eventSource = new EventSource('/api/admin/orders/stream');

        eventSource.addEventListener('new-order', () => {
            setNewOrderAlert(true);
            // Play notification sound
            const audio = new Audio('/sounds/notification.mp3');
            audio.play().catch(() => { });
            // Refresh data
            fetchData();
            // Clear alert after 5 seconds
            setTimeout(() => setNewOrderAlert(false), 5000);
        });

        eventSource.addEventListener('order-update', () => {
            fetchData();
        });

        return () => eventSource.close();
    }, []);

    const stats = [
        {
            label: 'مبيعات اليوم',
            value: analytics ? `${analytics.today_sales.toLocaleString()} جنيه` : '...',
            icon: DollarSign,
            color: 'bg-green-500',
        },
        {
            label: 'طلبات اليوم',
            value: analytics?.today_orders?.toString() || '0',
            icon: ShoppingCart,
            color: 'bg-blue-500',
        },
        {
            label: 'متوسط الطلب',
            value: analytics ? `${analytics.avg_order_value} جنيه` : '...',
            icon: TrendingUp,
            color: 'bg-purple-500',
        },
        {
            label: 'طلبات قيد التنفيذ',
            value: analytics?.pending_orders?.toString() || '0',
            icon: Clock,
            color: 'bg-orange-500',
        },
    ];

    return (
        <AdminLayout>
            <div className="p-8">
                {/* New Order Alert */}
                {newOrderAlert && (
                    <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-4 rounded-xl shadow-lg flex items-center gap-3 animate-bounce">
                        <Bell className="w-6 h-6" />
                        <span className="font-bold">طلب جديد وصل! 🎉</span>
                    </div>
                )}

                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">لوحة التحكم</h1>
                        <p className="text-muted-foreground">مرحباً! هنا ملخص نشاط المتجر</p>
                    </div>
                    <button
                        onClick={() => { setLoading(true); fetchData(); }}
                        disabled={loading}
                        className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        تحديث
                    </button>
                </div>

                {/* Stats Grid */}
                <motion.div
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
                    initial="hidden"
                    animate="visible"
                    variants={{
                        hidden: { opacity: 0 },
                        visible: {
                            opacity: 1,
                            transition: {
                                staggerChildren: 0.1,
                            },
                        },
                    }}
                >
                    {stats.map((stat, index) => (
                        <motion.div
                            key={stat.label}
                            variants={{
                                hidden: { opacity: 0, y: 20 },
                                visible: {
                                    opacity: 1,
                                    y: 0,
                                    transition: {
                                        duration: 0.4,
                                        ease: [0.25, 0.1, 0.25, 1] as const,
                                    }
                                },
                            }}
                            whileHover={{ y: -4, transition: { duration: 0.2 } }}
                            className="bg-card rounded-xl p-6 shadow-sm border border-border cursor-pointer"
                        >
                            <div className="flex items-center gap-4">
                                <motion.div
                                    className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}
                                    whileHover={{ scale: 1.1, rotate: 5 }}
                                    transition={{ type: 'spring' as const, stiffness: 300 }}
                                >
                                    <stat.icon className="w-6 h-6 text-white" />
                                </motion.div>
                                <div>
                                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                                    <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Recent Orders */}
                    <div className="lg:col-span-2 bg-card rounded-xl shadow-sm border border-border">
                        <div className="p-6 border-b border-border flex justify-between items-center">
                            <h2 className="text-lg font-bold text-foreground">أحدث الطلبات</h2>
                            <a href="/admin/orders" className="text-primary text-sm hover:underline">عرض الكل</a>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-muted dark:bg-[#283639]">
                                    <tr>
                                        <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">رقم الطلب</th>
                                        <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">العميل</th>
                                        <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">المبلغ</th>
                                        <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">الحالة</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {recentOrders.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">
                                                {loading ? 'جاري التحميل...' : 'لا توجد طلبات بعد'}
                                            </td>
                                        </tr>
                                    ) : (
                                        recentOrders.map((order) => (
                                            <tr key={order.id} className="hover:bg-muted/50 dark:hover:bg-[#283639]/50">
                                                <td className="px-6 py-4 text-sm font-medium text-foreground">{order.tracking_number}</td>
                                                <td className="px-6 py-4 text-sm text-foreground">{order.customer_name}</td>
                                                <td className="px-6 py-4 text-sm text-foreground">{order.total} جنيه</td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${statusColors[order.status] || 'bg-gray-100 text-gray-800'}`}>
                                                        {statusLabels[order.status] || order.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Top Products */}
                    <div className="bg-card rounded-xl shadow-sm border border-border">
                        <div className="p-6 border-b border-border">
                            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                                <Package className="w-5 h-5 text-primary" />
                                الأكثر مبيعاً
                            </h2>
                        </div>
                        <div className="p-6">
                            {topProducts.length === 0 ? (
                                <p className="text-center text-muted-foreground py-4">
                                    {loading ? 'جاري التحميل...' : 'لا توجد بيانات بعد'}
                                </p>
                            ) : (
                                <ul className="space-y-4">
                                    {topProducts.map((product, index) => (
                                        <li key={product.product_name} className="flex items-center gap-3">
                                            <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${index === 0 ? 'bg-yellow-100 text-yellow-800' :
                                                index === 1 ? 'bg-gray-100 text-gray-800' :
                                                    index === 2 ? 'bg-orange-100 text-orange-800' :
                                                        'bg-muted text-muted-foreground'
                                                }`}>
                                                {index + 1}
                                            </span>
                                            <div className="flex-1">
                                                <p className="text-sm font-medium text-foreground">{product.product_name}</p>
                                                <p className="text-xs text-muted-foreground">{product.total_quantity} وحدة</p>
                                            </div>
                                            <span className="text-sm font-bold text-primary">{product.total_sales} جنيه</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
