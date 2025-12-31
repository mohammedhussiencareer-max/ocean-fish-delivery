import { useState, useEffect } from 'react';
import { Search, Eye, Check, Truck, X, RefreshCw, Printer, Phone, MapPin } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface OrderItem {
    id: number;
    product_name: string;
    quantity: number;
    unit_price: number;
    item_total: number;
    selected_cleaning?: string;
    selected_cooking?: string;
    special_instructions?: string;
}

interface Order {
    id: number;
    tracking_number: string;
    customer_name: string;
    customer_phone: string;
    address_text: string;
    total: number;
    subtotal: number;
    delivery_fee: number;
    discount: number;
    status: string;
    payment_method: string;
    notes?: string;
    created_at: string;
    items?: OrderItem[];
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
    pending: 'bg-blue-100 text-blue-800 border-blue-200',
    confirmed: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    preparing: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    shipping: 'bg-orange-100 text-orange-800 border-orange-200',
    delivered: 'bg-green-100 text-green-800 border-green-200',
    cancelled: 'bg-red-100 text-red-800 border-red-200',
};

const nextStatus: Record<string, string> = {
    pending: 'confirmed',
    confirmed: 'preparing',
    preparing: 'shipping',
    shipping: 'delivered',
};

export default function AdminOrders() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [viewMode, setViewMode] = useState<'table' | 'kanban'>(() => {
        const saved = localStorage.getItem('orders-view-mode');
        return (saved === 'kanban' || saved === 'table') ? saved : 'table';
    });

    // Save view mode to localStorage
    useEffect(() => {
        localStorage.setItem('orders-view-mode', viewMode);
    }, [viewMode]);

    // Fetch orders
    const fetchOrders = async () => {
        try {
            const res = await fetch('/api/admin/orders?limit=100');
            if (res.ok) {
                setOrders(await res.json());
            }
        } catch (error) {
            console.error('Failed to fetch orders:', error);
        } finally {
            setLoading(false);
        }
    };

    // Fetch order details
    const fetchOrderDetails = async (orderId: number) => {
        try {
            const res = await fetch(`/api/admin/orders/${orderId}`);
            if (res.ok) {
                setSelectedOrder(await res.json());
            }
        } catch (error) {
            console.error('Failed to fetch order details:', error);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    // Real-time updates
    useEffect(() => {
        const eventSource = new EventSource('/api/admin/orders/stream');

        eventSource.addEventListener('order-update', () => {
            fetchOrders();
        });

        eventSource.addEventListener('new-order', () => {
            fetchOrders();
        });

        return () => eventSource.close();
    }, []);

    const updateStatus = async (orderId: number, newStatus: string) => {
        try {
            const res = await fetch(`/api/admin/orders/${orderId}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus }),
            });

            if (res.ok) {
                toast.success(`تم تحديث حالة الطلب إلى: ${statusLabels[newStatus]}`);
                fetchOrders();
            } else {
                toast.error('حدث خطأ في تحديث الحالة');
            }
        } catch (error) {
            toast.error('حدث خطأ في الاتصال');
        }
    };

    const filteredOrders = orders.filter((order) => {
        const matchesSearch =
            order.tracking_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            order.customer_phone.includes(searchQuery);
        const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    // Group orders by status for Kanban view
    const ordersByStatus = {
        pending: filteredOrders.filter((o) => o.status === 'pending'),
        confirmed: filteredOrders.filter((o) => o.status === 'confirmed'),
        preparing: filteredOrders.filter((o) => o.status === 'preparing'),
        shipping: filteredOrders.filter((o) => o.status === 'shipping'),
        delivered: filteredOrders.filter((o) => o.status === 'delivered'),
    };

    return (
        <AdminLayout>
            <div className="p-8">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">إدارة الطلبات</h1>
                        <p className="text-muted-foreground">{orders.length} طلب</p>
                    </div>
                    <div className="flex gap-2">
                        <div className="flex bg-muted rounded-lg p-1">
                            <button
                                onClick={() => setViewMode('table')}
                                className={`px-3 py-1 rounded ${viewMode === 'table' ? 'bg-white shadow' : ''}`}
                            >
                                جدول
                            </button>
                            <button
                                onClick={() => setViewMode('kanban')}
                                className={`px-3 py-1 rounded ${viewMode === 'kanban' ? 'bg-white shadow' : ''}`}
                            >
                                لوحة
                            </button>
                        </div>
                        <button
                            onClick={() => { setLoading(true); fetchOrders(); }}
                            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg"
                        >
                            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                            تحديث
                        </button>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-card rounded-xl p-4 shadow-sm mb-6 border border-border">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="ابحث برقم الطلب أو اسم العميل..."
                                className="w-full py-2 pr-10 pl-4 bg-muted dark:bg-[#283639] border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                            />
                        </div>
                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="py-2 px-4 bg-muted dark:bg-[#283639] border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            <option value="all">كل الحالات</option>
                            <option value="pending">جديد</option>
                            <option value="confirmed">مؤكد</option>
                            <option value="preparing">جاري التحضير</option>
                            <option value="shipping">في الطريق</option>
                            <option value="delivered">تم التوصيل</option>
                            <option value="cancelled">ملغي</option>
                        </select>
                    </div>
                </div>

                {/* Kanban View */}
                {viewMode === 'kanban' && (
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                        {Object.entries(ordersByStatus).map(([status, statusOrders]) => (
                            <div key={status} className="bg-muted dark:bg-[#283639] rounded-xl p-4">
                                <h3 className={`font-bold mb-4 flex items-center gap-2 ${statusColors[status]} px-3 py-1 rounded-lg w-fit`}>
                                    {statusLabels[status]}
                                    <span className="bg-white/50 px-2 py-0.5 rounded-full text-sm">
                                        {statusOrders.length}
                                    </span>
                                </h3>
                                <div className="space-y-3">
                                    {statusOrders.map((order) => (
                                        <div
                                            key={order.id}
                                            className="bg-card rounded-lg p-4 shadow-sm border border-border cursor-pointer hover:shadow-md transition-shadow"
                                            onClick={() => fetchOrderDetails(order.id)}
                                        >
                                            <div className="flex justify-between items-start mb-2">
                                                <span className="font-mono text-sm font-bold text-primary">
                                                    {order.tracking_number}
                                                </span>
                                                <span className="text-sm font-bold">{order.total} جنيه</span>
                                            </div>
                                            <p className="font-medium text-sm mb-1">{order.customer_name}</p>
                                            <p className="text-xs text-muted-foreground mb-3">{order.customer_phone}</p>
                                            {nextStatus[status] && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        updateStatus(order.id, nextStatus[status]);
                                                    }}
                                                    className="w-full py-2 bg-primary/10 hover:bg-primary hover:text-primary-foreground text-primary text-sm font-medium rounded-lg transition-colors"
                                                >
                                                    {status === 'pending' && 'تأكيد الطلب'}
                                                    {status === 'confirmed' && 'بدء التحضير'}
                                                    {status === 'preparing' && 'إرسال للتوصيل'}
                                                    {status === 'shipping' && 'تم التوصيل'}
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    {statusOrders.length === 0 && (
                                        <p className="text-center text-muted-foreground text-sm py-4">
                                            لا توجد طلبات
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Table View */}
                {viewMode === 'table' && (
                    <div className="bg-card rounded-xl shadow-sm overflow-hidden border border-border">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-muted dark:bg-[#283639]">
                                    <tr>
                                        <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">رقم الطلب</th>
                                        <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">العميل</th>
                                        <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">المبلغ</th>
                                        <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">التاريخ</th>
                                        <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">الحالة</th>
                                        <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">إجراءات</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {loading ? (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                                                جاري التحميل...
                                            </td>
                                        </tr>
                                    ) : filteredOrders.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                                                لا توجد طلبات
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredOrders.map((order) => (
                                            <tr key={order.id} className="hover:bg-muted/50 dark:hover:bg-[#283639]/50">
                                                <td className="px-6 py-4 text-sm font-medium text-primary font-mono">
                                                    {order.tracking_number}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <p className="text-sm font-medium text-foreground">{order.customer_name}</p>
                                                    <p className="text-sm text-muted-foreground">{order.customer_phone}</p>
                                                </td>
                                                <td className="px-6 py-4 text-sm font-medium text-foreground">{order.total} جنيه</td>
                                                <td className="px-6 py-4 text-sm text-muted-foreground">
                                                    {new Date(order.created_at).toLocaleDateString('ar-EG')}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${statusColors[order.status] || 'bg-gray-100 text-gray-800'}`}>
                                                        {statusLabels[order.status] || order.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8"
                                                            onClick={() => fetchOrderDetails(order.id)}
                                                            title="عرض التفاصيل"
                                                        >
                                                            <Eye className="w-4 h-4" />
                                                        </Button>
                                                        {nextStatus[order.status] && (
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 text-primary"
                                                                onClick={() => updateStatus(order.id, nextStatus[order.status])}
                                                                title="تقدم الحالة"
                                                            >
                                                                {order.status === 'shipping' ? (
                                                                    <Check className="w-4 h-4" />
                                                                ) : (
                                                                    <Truck className="w-4 h-4" />
                                                                )}
                                                            </Button>
                                                        )}
                                                        {(order.status === 'pending' || order.status === 'confirmed') && (
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="h-8 w-8 text-destructive"
                                                                onClick={() => updateStatus(order.id, 'cancelled')}
                                                                title="إلغاء"
                                                            >
                                                                <X className="w-4 h-4" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* Order Details Modal */}
                {selectedOrder && (
                    <>
                        <div
                            className="fixed inset-0 bg-black/50 z-50"
                            onClick={() => setSelectedOrder(null)}
                        />
                        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-card rounded-xl shadow-xl z-50 p-6 max-h-[90vh] overflow-y-auto">
                            <div className="flex justify-between items-start mb-4">
                                <h3 className="text-lg font-bold">تفاصيل الطلب</h3>
                                <span className={`px-3 py-1 text-sm font-medium rounded-full ${statusColors[selectedOrder.status]}`}>
                                    {statusLabels[selectedOrder.status]}
                                </span>
                            </div>

                            <div className="bg-primary/10 rounded-lg p-3 mb-4">
                                <p className="font-mono text-lg font-bold text-primary">{selectedOrder.tracking_number}</p>
                            </div>

                            <div className="space-y-4">
                                <div className="flex items-center gap-3 p-3 bg-muted dark:bg-[#283639] rounded-lg">
                                    <Phone className="w-5 h-5 text-primary" />
                                    <div>
                                        <p className="font-medium">{selectedOrder.customer_name}</p>
                                        <a href={`tel:${selectedOrder.customer_phone}`} className="text-sm text-muted-foreground hover:text-primary">
                                            {selectedOrder.customer_phone}
                                        </a>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 p-3 bg-muted dark:bg-[#283639] rounded-lg">
                                    <MapPin className="w-5 h-5 text-primary mt-0.5" />
                                    <p className="font-medium">{selectedOrder.address_text}</p>
                                </div>

                                {selectedOrder.notes && (
                                    <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                                        <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">ملاحظات: {selectedOrder.notes}</p>
                                    </div>
                                )}

                                <div>
                                    <p className="text-sm text-muted-foreground mb-2">المنتجات</p>
                                    <div className="bg-muted dark:bg-[#283639] rounded-lg p-3 space-y-2">
                                        {selectedOrder.items?.map((item) => (
                                            <div key={item.id} className="flex justify-between text-sm">
                                                <span>{item.product_name} × {item.quantity}</span>
                                                <span>{item.item_total} جنيه</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="border-t border-border pt-4 space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">المجموع الفرعي</span>
                                        <span>{selectedOrder.subtotal} جنيه</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">التوصيل</span>
                                        <span>{selectedOrder.delivery_fee} جنيه</span>
                                    </div>
                                    {selectedOrder.discount > 0 && (
                                        <div className="flex justify-between text-sm text-green-600">
                                            <span>الخصم</span>
                                            <span>-{selectedOrder.discount} جنيه</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between font-bold text-lg pt-2 border-t border-border">
                                        <span>الإجمالي</span>
                                        <span className="text-primary">{selectedOrder.total} جنيه</span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-2 mt-6">
                                <Button
                                    variant="outline"
                                    className="flex-1"
                                    onClick={() => window.print()}
                                >
                                    <Printer className="w-4 h-4 ml-2" />
                                    طباعة
                                </Button>
                                <Button
                                    className="flex-1"
                                    onClick={() => setSelectedOrder(null)}
                                >
                                    إغلاق
                                </Button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </AdminLayout>
    );
}
