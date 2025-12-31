import { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Users, ShoppingCart, DollarSign, Package, Star, Clock } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { toast } from 'sonner';

interface Stats {
    totalCustomers: number;
    newCustomersThisMonth: number;
    totalOrders: number;
    ordersThisMonth: number;
    totalRevenue: number;
    revenueThisMonth: number;
    avgOrderValue: number;
}

interface TopCustomer {
    id: number;
    name: string;
    phone: string;
    order_count: number;
    total_spent: number;
}

interface TopProduct {
    product_name: string;
    count: number;
    total: number;
}

interface DailySales {
    date: string;
    orders: number;
    revenue: number;
}

export default function Analytics() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [topCustomers, setTopCustomers] = useState<TopCustomer[]>([]);
    const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
    const [dailySales, setDailySales] = useState<DailySales[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch all data in parallel
            const [statsRes, topCustomersRes, topProductsRes, dailySalesRes] = await Promise.all([
                fetch('/api/admin/analytics/stats'),
                fetch('/api/admin/customers/top/spend?limit=10'),
                fetch('/api/admin/analytics/top-products'),
                fetch('/api/admin/analytics/daily-sales'),
            ]);

            if (statsRes.ok) setStats(await statsRes.json());
            if (topCustomersRes.ok) setTopCustomers(await topCustomersRes.json());
            if (topProductsRes.ok) setTopProducts(await topProductsRes.json());
            if (dailySalesRes.ok) setDailySales(await dailySalesRes.json());
        } catch (error) {
            toast.error('فشل في تحميل البيانات');
        } finally {
            setLoading(false);
        }
    };

    // Simple bar chart renderer
    const renderBar = (value: number, max: number, color: string) => {
        const percentage = max > 0 ? (value / max) * 100 : 0;
        return (
            <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                    className={`h-full ${color} rounded-full transition-all duration-500`}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        );
    };

    if (loading) {
        return (
            <AdminLayout>
                <div className="p-8 text-center text-muted-foreground">جاري التحميل...</div>
            </AdminLayout>
        );
    }

    const maxRevenue = dailySales.length > 0 ? Math.max(...dailySales.map(d => d.revenue)) : 0;

    return (
        <AdminLayout>
            <div className="p-6 lg:p-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                        <BarChart3 className="w-7 h-7 text-primary" />
                        التحليلات والإحصائيات
                    </h1>
                    <p className="text-muted-foreground">نظرة شاملة على أداء المتجر</p>
                </div>

                {/* Stats Grid */}
                {stats && (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                        <div className="bg-card p-5 rounded-xl border border-border">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/50 rounded-lg flex items-center justify-center">
                                    <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                </div>
                                <span className="text-sm text-muted-foreground">العملاء</span>
                            </div>
                            <p className="text-3xl font-bold text-foreground">{stats.totalCustomers}</p>
                            <p className="text-sm text-green-600 flex items-center gap-1 mt-1">
                                <TrendingUp className="w-4 h-4" />
                                +{stats.newCustomersThisMonth} هذا الشهر
                            </p>
                        </div>

                        <div className="bg-card p-5 rounded-xl border border-border">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 bg-green-100 dark:bg-green-900/50 rounded-lg flex items-center justify-center">
                                    <ShoppingCart className="w-5 h-5 text-green-600 dark:text-green-400" />
                                </div>
                                <span className="text-sm text-muted-foreground">الطلبات</span>
                            </div>
                            <p className="text-3xl font-bold text-foreground">{stats.totalOrders}</p>
                            <p className="text-sm text-green-600 flex items-center gap-1 mt-1">
                                <TrendingUp className="w-4 h-4" />
                                +{stats.ordersThisMonth} هذا الشهر
                            </p>
                        </div>

                        <div className="bg-card p-5 rounded-xl border border-border">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/50 rounded-lg flex items-center justify-center">
                                    <DollarSign className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                                </div>
                                <span className="text-sm text-muted-foreground">الإيرادات</span>
                            </div>
                            <p className="text-3xl font-bold text-foreground">{stats.totalRevenue.toLocaleString()}</p>
                            <p className="text-sm text-green-600 flex items-center gap-1 mt-1">
                                <TrendingUp className="w-4 h-4" />
                                +{stats.revenueThisMonth.toLocaleString()} جنيه
                            </p>
                        </div>

                        <div className="bg-card p-5 rounded-xl border border-border">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/50 rounded-lg flex items-center justify-center">
                                    <Package className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                                </div>
                                <span className="text-sm text-muted-foreground">متوسط الطلب</span>
                            </div>
                            <p className="text-3xl font-bold text-foreground">{stats.avgOrderValue.toFixed(0)}</p>
                            <p className="text-sm text-muted-foreground mt-1">جنيه/طلب</p>
                        </div>
                    </div>
                )}

                {/* Charts Row */}
                <div className="grid lg:grid-cols-2 gap-6 mb-8">
                    {/* Top Customers */}
                    <div className="bg-card rounded-2xl border border-border p-6">
                        <h3 className="text-lg font-bold text-foreground flex items-center gap-2 mb-4">
                            <Star className="w-5 h-5 text-yellow-500" />
                            أفضل 10 عملاء
                        </h3>
                        <div className="space-y-4">
                            {topCustomers.map((customer, i) => (
                                <div key={customer.id} className="flex items-center gap-3">
                                    <span className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-xs font-bold text-primary">
                                        {i + 1}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium text-foreground truncate">{customer.name}</p>
                                        <p className="text-xs text-muted-foreground">{customer.order_count} طلب</p>
                                    </div>
                                    <span className="font-bold text-primary">{customer.total_spent.toLocaleString()} ج</span>
                                </div>
                            ))}
                            {topCustomers.length === 0 && (
                                <p className="text-muted-foreground text-center py-4">لا توجد بيانات</p>
                            )}
                        </div>
                    </div>

                    {/* Top Products */}
                    <div className="bg-card rounded-2xl border border-border p-6">
                        <h3 className="text-lg font-bold text-foreground flex items-center gap-2 mb-4">
                            <Package className="w-5 h-5 text-green-500" />
                            الأكثر طلباً
                        </h3>
                        <div className="space-y-4">
                            {topProducts.map((product, i) => {
                                const maxCount = topProducts[0]?.count || 1;
                                return (
                                    <div key={i}>
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="font-medium text-foreground">{product.product_name}</span>
                                            <span className="text-sm text-muted-foreground">{product.count} مرة</span>
                                        </div>
                                        {renderBar(product.count, maxCount, 'bg-green-500')}
                                    </div>
                                );
                            })}
                            {topProducts.length === 0 && (
                                <p className="text-muted-foreground text-center py-4">لا توجد بيانات</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Daily Sales Chart */}
                <div className="bg-card rounded-2xl border border-border p-6">
                    <h3 className="text-lg font-bold text-foreground flex items-center gap-2 mb-4">
                        <Clock className="w-5 h-5 text-blue-500" />
                        المبيعات اليومية (آخر 7 أيام)
                    </h3>
                    <div className="flex items-end gap-2 h-40">
                        {dailySales.map((day, i) => {
                            const height = maxRevenue > 0 ? (day.revenue / maxRevenue) * 100 : 0;
                            const date = new Date(day.date);
                            const dayName = date.toLocaleDateString('ar-EG', { weekday: 'short' });

                            return (
                                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                                    <span className="text-xs text-muted-foreground">{day.revenue.toLocaleString()}</span>
                                    <div className="w-full bg-muted rounded-t-lg flex-1 relative" style={{ minHeight: '20px' }}>
                                        <div
                                            className="absolute bottom-0 w-full bg-primary rounded-t-lg transition-all duration-500"
                                            style={{ height: `${height}%` }}
                                        />
                                    </div>
                                    <span className="text-xs font-medium text-foreground">{dayName}</span>
                                </div>
                            );
                        })}
                        {dailySales.length === 0 && (
                            <p className="text-muted-foreground text-center py-4 w-full">لا توجد بيانات</p>
                        )}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
