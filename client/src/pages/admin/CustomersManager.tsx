import { useState, useEffect } from 'react';
import { Search, Users, Phone, MapPin, Star, Clock, Eye, Plus, Filter, TrendingUp, AlertTriangle } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface Customer {
    id: number;
    name: string;
    phone: string;
    email?: string;
    segment: string;
    zone?: string;
    notes?: string;
    total_orders: number;
    total_spent: number;
    last_order_at?: string;
    order_count?: number;
    lifetime_value?: number;
    created_at: string;
}

interface CustomerStats {
    total: number;
    newThisMonth: number;
    vip: number;
    inactive: number;
}

const segmentLabels: Record<string, string> = {
    vip: 'VIP',
    regular: 'عادي',
    new: 'جديد',
};

const segmentColors: Record<string, string> = {
    vip: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    regular: 'bg-blue-100 text-blue-800 border-blue-300',
    new: 'bg-green-100 text-green-800 border-green-300',
};

export default function CustomersManager() {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [stats, setStats] = useState<CustomerStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [segmentFilter, setSegmentFilter] = useState('all');
    const [showInactive, setShowInactive] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
    const [customerDetails, setCustomerDetails] = useState<any>(null);
    const [zones, setZones] = useState<string[]>([]);

    // Fetch customers
    const fetchCustomers = async () => {
        try {
            setLoading(true);
            let url = '/api/admin/customers?';
            if (searchQuery) url += `search=${encodeURIComponent(searchQuery)}&`;
            if (segmentFilter !== 'all') url += `segment=${segmentFilter}&`;
            if (showInactive) url += 'inactive=true&';

            const res = await fetch(url);
            if (res.ok) {
                setCustomers(await res.json());
            }
        } catch (error) {
            toast.error('فشل في تحميل العملاء');
        } finally {
            setLoading(false);
        }
    };

    // Fetch stats
    const fetchStats = async () => {
        try {
            const res = await fetch('/api/admin/customers/stats/overview');
            if (res.ok) {
                setStats(await res.json());
            }
        } catch (error) {
            console.error('Failed to fetch stats');
        }
    };

    // Fetch zones
    const fetchZones = async () => {
        try {
            const res = await fetch('/api/admin/customers/zones/list');
            if (res.ok) {
                setZones(await res.json());
            }
        } catch (error) {
            console.error('Failed to fetch zones');
        }
    };

    useEffect(() => {
        fetchCustomers();
        fetchStats();
        fetchZones();
    }, [searchQuery, segmentFilter, showInactive]);

    // View customer details
    const viewCustomer = async (customer: Customer) => {
        setSelectedCustomer(customer);
        try {
            const res = await fetch(`/api/admin/customers/${customer.id}`);
            if (res.ok) {
                setCustomerDetails(await res.json());
            }
        } catch (error) {
            toast.error('فشل في تحميل بيانات العميل');
        }
    };

    // Update customer segment
    const updateSegment = async (customerId: number, segment: string) => {
        try {
            await fetch(`/api/admin/customers/${customerId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ segment }),
            });
            fetchCustomers();
            if (customerDetails?.id === customerId) {
                setCustomerDetails({ ...customerDetails, segment });
            }
            toast.success('تم تحديث التصنيف');
        } catch (error) {
            toast.error('فشل في تحديث التصنيف');
        }
    };

    // Update customer notes
    const updateNotes = async (customerId: number, notes: string) => {
        try {
            await fetch(`/api/admin/customers/${customerId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ notes }),
            });
            toast.success('تم حفظ الملاحظات');
        } catch (error) {
            toast.error('فشل في حفظ الملاحظات');
        }
    };

    // Format date
    const formatDate = (dateStr: string) => {
        return new Date(dateStr).toLocaleDateString('ar-EG', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    // Calculate days since last order
    const daysSinceOrder = (lastOrder?: string) => {
        if (!lastOrder) return null;
        const diff = Date.now() - new Date(lastOrder).getTime();
        return Math.floor(diff / (1000 * 60 * 60 * 24));
    };

    return (
        <AdminLayout>
            <div className="p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                            <Users className="w-7 h-7 text-primary" />
                            إدارة العملاء
                        </h1>
                        <p className="text-muted-foreground">{customers.length} عميل</p>
                    </div>
                </div>

                {/* Stats Cards */}
                {stats && (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                        <div className="bg-card p-4 rounded-xl border border-border">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/50 rounded-lg flex items-center justify-center">
                                    <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-foreground">{stats.total}</p>
                                    <p className="text-sm text-muted-foreground">إجمالي العملاء</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-card p-4 rounded-xl border border-border">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-green-100 dark:bg-green-900/50 rounded-lg flex items-center justify-center">
                                    <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-foreground">{stats.newThisMonth}</p>
                                    <p className="text-sm text-muted-foreground">جدد هذا الشهر</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-card p-4 rounded-xl border border-border">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/50 rounded-lg flex items-center justify-center">
                                    <Star className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-foreground">{stats.vip}</p>
                                    <p className="text-sm text-muted-foreground">عملاء VIP</p>
                                </div>
                            </div>
                        </div>
                        <div className="bg-card p-4 rounded-xl border border-border cursor-pointer hover:shadow-md transition-shadow" onClick={() => setShowInactive(!showInactive)}>
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-red-100 dark:bg-red-900/50 rounded-lg flex items-center justify-center">
                                    <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-foreground">{stats.inactive}</p>
                                    <p className="text-sm text-muted-foreground">خاملين (10+ يوم)</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Filters */}
                <div className="flex flex-wrap gap-3 mb-6">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                        <input
                            type="text"
                            placeholder="بحث بالاسم أو التليفون..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full py-2.5 pr-10 pl-4 bg-card border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>
                    <select
                        value={segmentFilter}
                        onChange={(e) => setSegmentFilter(e.target.value)}
                        className="py-2.5 px-4 bg-card border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                        <option value="all">كل التصنيفات</option>
                        <option value="vip">VIP</option>
                        <option value="regular">عادي</option>
                        <option value="new">جديد</option>
                    </select>
                    <Button
                        variant={showInactive ? 'default' : 'outline'}
                        onClick={() => setShowInactive(!showInactive)}
                        className="gap-2"
                    >
                        <AlertTriangle className="w-4 h-4" />
                        الخاملين فقط
                    </Button>
                </div>

                {/* Customers Table */}
                <div className="bg-card rounded-2xl border border-border overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-muted">
                            <tr>
                                <th className="text-right p-4 font-medium text-foreground">العميل</th>
                                <th className="text-right p-4 font-medium text-foreground hidden md:table-cell">التصنيف</th>
                                <th className="text-right p-4 font-medium text-foreground hidden lg:table-cell">الطلبات</th>
                                <th className="text-right p-4 font-medium text-foreground">الإنفاق</th>
                                <th className="text-right p-4 font-medium text-foreground hidden lg:table-cell">آخر طلب</th>
                                <th className="text-center p-4 font-medium text-foreground">إجراءات</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-10 text-muted-foreground">
                                        جاري التحميل...
                                    </td>
                                </tr>
                            ) : customers.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-10 text-muted-foreground">
                                        لا يوجد عملاء
                                    </td>
                                </tr>
                            ) : (
                                customers.map((customer) => {
                                    const days = daysSinceOrder(customer.last_order_at);
                                    return (
                                        <tr key={customer.id} className="hover:bg-muted/30 transition-colors">
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                                        <Users className="w-5 h-5 text-primary" />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-foreground">{customer.name}</p>
                                                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                                                            <Phone className="w-3 h-3" />
                                                            {customer.phone}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4 hidden md:table-cell">
                                                <span className={`px-2 py-1 text-xs rounded-full border ${segmentColors[customer.segment] || segmentColors.regular}`}>
                                                    {segmentLabels[customer.segment] || customer.segment}
                                                </span>
                                            </td>
                                            <td className="p-4 hidden lg:table-cell">
                                                <span className="font-medium">{customer.order_count || customer.total_orders}</span>
                                            </td>
                                            <td className="p-4">
                                                <span className="font-bold text-primary">
                                                    {(customer.lifetime_value || customer.total_spent || 0).toLocaleString()} جنيه
                                                </span>
                                            </td>
                                            <td className="p-4 hidden lg:table-cell">
                                                {customer.last_order_at ? (
                                                    <div>
                                                        <p className="text-sm">{formatDate(customer.last_order_at)}</p>
                                                        {days !== null && days >= 10 && (
                                                            <p className="text-xs text-red-500 flex items-center gap-1">
                                                                <Clock className="w-3 h-3" />
                                                                {days} يوم
                                                            </p>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-muted-foreground">-</span>
                                                )}
                                            </td>
                                            <td className="p-4 text-center">
                                                <Button variant="ghost" size="sm" onClick={() => viewCustomer(customer)}>
                                                    <Eye className="w-4 h-4" />
                                                </Button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Customer Details Modal */}
            {selectedCustomer && customerDetails && (
                <>
                    <div className="fixed inset-0 bg-black/50 z-40" onClick={() => { setSelectedCustomer(null); setCustomerDetails(null); }} />
                    <div className="fixed top-0 left-0 bottom-0 w-full max-w-lg bg-card shadow-xl z-50 overflow-y-auto">
                        <div className="p-6">
                            {/* Header */}
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-foreground">تفاصيل العميل</h2>
                                <button onClick={() => { setSelectedCustomer(null); setCustomerDetails(null); }} className="text-muted-foreground hover:text-foreground">
                                    ✕
                                </button>
                            </div>

                            {/* Customer Info */}
                            <div className="bg-muted/30 rounded-xl p-4 mb-6">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                                        <Users className="w-8 h-8 text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold">{customerDetails.name}</h3>
                                        <p className="text-muted-foreground flex items-center gap-1">
                                            <Phone className="w-4 h-4" />
                                            {customerDetails.phone}
                                        </p>
                                    </div>
                                </div>

                                {/* Segment Selection */}
                                <div className="flex gap-2 mb-4">
                                    {['vip', 'regular', 'new'].map((seg) => (
                                        <button
                                            key={seg}
                                            onClick={() => updateSegment(customerDetails.id, seg)}
                                            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${customerDetails.segment === seg
                                                ? segmentColors[seg]
                                                : 'bg-muted text-muted-foreground hover:bg-muted/80'
                                                }`}
                                        >
                                            {segmentLabels[seg]}
                                        </button>
                                    ))}
                                </div>

                                {/* Stats */}
                                <div className="grid grid-cols-3 gap-4 text-center">
                                    <div>
                                        <p className="text-2xl font-bold text-primary">{customerDetails.order_count}</p>
                                        <p className="text-xs text-muted-foreground">طلب</p>
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold text-primary">{customerDetails.lifetime_value?.toLocaleString()}</p>
                                        <p className="text-xs text-muted-foreground">جنيه</p>
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold text-primary">{daysSinceOrder(customerDetails.last_order_at) || '-'}</p>
                                        <p className="text-xs text-muted-foreground">يوم</p>
                                    </div>
                                </div>
                            </div>

                            {/* Notes */}
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-foreground mb-2">ملاحظات</label>
                                <textarea
                                    defaultValue={customerDetails.notes || ''}
                                    onBlur={(e) => updateNotes(customerDetails.id, e.target.value)}
                                    placeholder="أضف ملاحظات عن العميل..."
                                    className="w-full p-3 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                                    rows={3}
                                />
                            </div>

                            {/* Favorite Products */}
                            {customerDetails.favorites?.length > 0 && (
                                <div className="mb-6">
                                    <h4 className="font-medium text-foreground mb-3">المنتجات المفضلة</h4>
                                    <div className="space-y-2">
                                        {customerDetails.favorites.map((fav: any, i: number) => (
                                            <div key={i} className="flex items-center justify-between bg-muted/30 p-3 rounded-lg">
                                                <span>{fav.product_name}</span>
                                                <span className="text-sm text-muted-foreground">{fav.count} مرة</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Recent Orders */}
                            {customerDetails.orders?.length > 0 && (
                                <div>
                                    <h4 className="font-medium text-foreground mb-3">آخر الطلبات</h4>
                                    <div className="space-y-2">
                                        {customerDetails.orders.slice(0, 5).map((order: any) => (
                                            <div key={order.id} className="flex items-center justify-between bg-muted/30 p-3 rounded-lg">
                                                <div>
                                                    <p className="font-mono text-sm">{order.tracking_number}</p>
                                                    <p className="text-xs text-muted-foreground">{formatDate(order.created_at)}</p>
                                                </div>
                                                <div className="text-left">
                                                    <p className="font-bold">{order.total} جنيه</p>
                                                    <p className="text-xs text-muted-foreground">{order.status}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </AdminLayout>
    );
}
