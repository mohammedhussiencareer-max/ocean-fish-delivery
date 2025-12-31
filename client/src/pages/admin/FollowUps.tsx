import { useState, useEffect } from 'react';
import { Bell, Phone, MessageCircle, Clock, CheckCircle, AlertTriangle, Calendar, Plus, User, ArrowRight } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface Reminder {
    id: number;
    customer_id: number;
    customer_name: string;
    customer_phone: string;
    reminder_date: string;
    reminder_type: string;
    message: string;
    is_completed: number;
}

interface InactiveCustomer {
    id: number;
    name: string;
    phone: string;
    segment: string;
    total_spent: number;
    last_order_at: string;
    days_since_order: number;
}

const reminderTypeLabels: Record<string, string> = {
    follow_up: 'متابعة',
    callback: 'معاودة الاتصال',
    custom: 'مخصص',
};

export default function FollowUps() {
    const [activeTab, setActiveTab] = useState<'today' | 'upcoming' | 'inactive'>('today');
    const [todayReminders, setTodayReminders] = useState<Reminder[]>([]);
    const [upcomingReminders, setUpcomingReminders] = useState<Reminder[]>([]);
    const [inactiveCustomers, setInactiveCustomers] = useState<InactiveCustomer[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState<any>(null);

    // Fetch data
    const fetchData = async () => {
        setLoading(true);
        try {
            const [todayRes, upcomingRes, inactiveRes] = await Promise.all([
                fetch('/api/admin/reminders?today=true'),
                fetch('/api/admin/reminders?upcoming=true'),
                fetch('/api/admin/customers/inactive/list'),
            ]);

            if (todayRes.ok) setTodayReminders(await todayRes.json());
            if (upcomingRes.ok) setUpcomingReminders(await upcomingRes.json());
            if (inactiveRes.ok) setInactiveCustomers(await inactiveRes.json());
        } catch (error) {
            toast.error('فشل في تحميل البيانات');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Complete reminder
    const completeReminder = async (id: number) => {
        try {
            await fetch(`/api/admin/reminders/${id}/complete`, { method: 'PATCH' });
            toast.success('تم إتمام التذكير');
            fetchData();
        } catch (error) {
            toast.error('فشل في تحديث التذكير');
        }
    };

    // Delete reminder
    const deleteReminder = async (id: number) => {
        try {
            await fetch(`/api/admin/reminders/${id}`, { method: 'DELETE' });
            toast.success('تم حذف التذكير');
            fetchData();
        } catch (error) {
            toast.error('فشل في حذف التذكير');
        }
    };

    // Format date
    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        if (date.toDateString() === today.toDateString()) return 'اليوم';
        if (date.toDateString() === tomorrow.toDateString()) return 'غداً';

        return date.toLocaleDateString('ar-EG', {
            weekday: 'long',
            month: 'short',
            day: 'numeric',
        });
    };

    // Call customer
    const callCustomer = (phone: string) => {
        window.open(`tel:${phone}`, '_self');
    };

    // WhatsApp customer
    const whatsappCustomer = (phone: string, name: string) => {
        const message = encodeURIComponent(`مرحباً ${name}، `);
        window.open(`https://wa.me/2${phone}?text=${message}`, '_blank');
    };

    return (
        <AdminLayout>
            <div className="p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                            <Bell className="w-7 h-7 text-primary" />
                            المتابعات والتذكيرات
                        </h1>
                        <p className="text-muted-foreground">متابعة العملاء والتذكيرات اليومية</p>
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                    <button
                        onClick={() => setActiveTab('today')}
                        className={`p-4 rounded-xl border transition-all ${activeTab === 'today'
                            ? 'bg-primary text-white border-primary'
                            : 'bg-card border-border hover:border-primary'
                            }`}
                    >
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${activeTab === 'today' ? 'bg-white/20' : 'bg-orange-100 dark:bg-orange-900/50'
                                }`}>
                                <Clock className={`w-5 h-5 ${activeTab === 'today' ? 'text-white' : 'text-orange-600 dark:text-orange-400'}`} />
                            </div>
                            <div className="text-right">
                                <p className="text-2xl font-bold">{todayReminders.length}</p>
                                <p className="text-sm opacity-80">تذكيرات اليوم</p>
                            </div>
                        </div>
                    </button>

                    <button
                        onClick={() => setActiveTab('upcoming')}
                        className={`p-4 rounded-xl border transition-all ${activeTab === 'upcoming'
                            ? 'bg-primary text-white border-primary'
                            : 'bg-card border-border hover:border-primary'
                            }`}
                    >
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${activeTab === 'upcoming' ? 'bg-white/20' : 'bg-blue-100 dark:bg-blue-900/50'
                                }`}>
                                <Calendar className={`w-5 h-5 ${activeTab === 'upcoming' ? 'text-white' : 'text-blue-600 dark:text-blue-400'}`} />
                            </div>
                            <div className="text-right">
                                <p className="text-2xl font-bold">{upcomingReminders.length}</p>
                                <p className="text-sm opacity-80">تذكيرات قادمة</p>
                            </div>
                        </div>
                    </button>

                    <button
                        onClick={() => setActiveTab('inactive')}
                        className={`p-4 rounded-xl border transition-all ${activeTab === 'inactive'
                            ? 'bg-primary text-white border-primary'
                            : 'bg-card border-border hover:border-primary'
                            }`}
                    >
                        <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${activeTab === 'inactive' ? 'bg-white/20' : 'bg-red-100 dark:bg-red-900/50'
                                }`}>
                                <AlertTriangle className={`w-5 h-5 ${activeTab === 'inactive' ? 'text-white' : 'text-red-600 dark:text-red-400'}`} />
                            </div>
                            <div className="text-right">
                                <p className="text-2xl font-bold">{inactiveCustomers.length}</p>
                                <p className="text-sm opacity-80">عملاء خاملين</p>
                            </div>
                        </div>
                    </button>
                </div>

                {/* Content */}
                <div className="bg-card rounded-2xl border border-border overflow-hidden">
                    {loading ? (
                        <div className="p-10 text-center text-muted-foreground">جاري التحميل...</div>
                    ) : (
                        <>
                            {/* Today's Reminders */}
                            {activeTab === 'today' && (
                                <div className="divide-y divide-border">
                                    {todayReminders.length === 0 ? (
                                        <div className="p-10 text-center">
                                            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                                            <p className="text-lg font-medium text-foreground">لا توجد تذكيرات لليوم</p>
                                            <p className="text-muted-foreground">أنت محدث! 🎉</p>
                                        </div>
                                    ) : (
                                        todayReminders.map((reminder) => (
                                            <div key={reminder.id} className="p-4 hover:bg-muted/30 transition-colors">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                                                            <User className="w-5 h-5 text-primary" />
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-foreground">{reminder.customer_name}</p>
                                                            <p className="text-sm text-muted-foreground">{reminder.customer_phone}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="px-2 py-1 text-xs bg-orange-100 text-orange-800 rounded-full">
                                                            {reminderTypeLabels[reminder.reminder_type]}
                                                        </span>
                                                    </div>
                                                </div>
                                                {reminder.message && (
                                                    <p className="mt-2 text-sm text-muted-foreground bg-muted/50 p-2 rounded-lg">
                                                        {reminder.message}
                                                    </p>
                                                )}
                                                <div className="mt-3 flex gap-2">
                                                    <Button size="sm" variant="outline" onClick={() => callCustomer(reminder.customer_phone)}>
                                                        <Phone className="w-4 h-4 ml-1" />
                                                        اتصال
                                                    </Button>
                                                    <Button size="sm" variant="outline" className="text-green-600" onClick={() => whatsappCustomer(reminder.customer_phone, reminder.customer_name)}>
                                                        <MessageCircle className="w-4 h-4 ml-1" />
                                                        واتساب
                                                    </Button>
                                                    <Button size="sm" variant="default" onClick={() => completeReminder(reminder.id)}>
                                                        <CheckCircle className="w-4 h-4 ml-1" />
                                                        تم
                                                    </Button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}

                            {/* Upcoming Reminders */}
                            {activeTab === 'upcoming' && (
                                <div className="divide-y divide-border">
                                    {upcomingReminders.length === 0 ? (
                                        <div className="p-10 text-center text-muted-foreground">
                                            لا توجد تذكيرات قادمة
                                        </div>
                                    ) : (
                                        upcomingReminders.map((reminder) => (
                                            <div key={reminder.id} className="p-4 hover:bg-muted/30 transition-colors">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center">
                                                            <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-foreground">{reminder.customer_name}</p>
                                                            <p className="text-sm text-muted-foreground">{formatDate(reminder.reminder_date)}</p>
                                                        </div>
                                                    </div>
                                                    <Button size="sm" variant="ghost" onClick={() => deleteReminder(reminder.id)}>
                                                        حذف
                                                    </Button>
                                                </div>
                                                {reminder.message && (
                                                    <p className="mt-2 text-sm text-muted-foreground">{reminder.message}</p>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}

                            {/* Inactive Customers */}
                            {activeTab === 'inactive' && (
                                <div className="divide-y divide-border">
                                    {inactiveCustomers.length === 0 ? (
                                        <div className="p-10 text-center">
                                            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                                            <p className="text-lg font-medium text-foreground">كل العملاء نشطين!</p>
                                        </div>
                                    ) : (
                                        inactiveCustomers.map((customer) => (
                                            <div key={customer.id} className="p-4 hover:bg-muted/30 transition-colors">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 bg-red-100 dark:bg-red-900/50 rounded-full flex items-center justify-center">
                                                            <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-foreground">{customer.name}</p>
                                                            <p className="text-sm text-muted-foreground flex items-center gap-2">
                                                                <span>{customer.phone}</span>
                                                                <span className="text-red-500">• {Math.round(customer.days_since_order)} يوم</span>
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="text-left">
                                                        <p className="font-bold text-primary">{customer.total_spent?.toLocaleString()} جنيه</p>
                                                        <p className="text-xs text-muted-foreground">إجمالي الإنفاق</p>
                                                    </div>
                                                </div>
                                                <div className="mt-3 flex gap-2">
                                                    <Button size="sm" variant="outline" onClick={() => callCustomer(customer.phone)}>
                                                        <Phone className="w-4 h-4 ml-1" />
                                                        اتصال
                                                    </Button>
                                                    <Button size="sm" variant="outline" className="text-green-600" onClick={() => whatsappCustomer(customer.phone, customer.name)}>
                                                        <MessageCircle className="w-4 h-4 ml-1" />
                                                        واتساب
                                                    </Button>
                                                    <Button size="sm" variant="ghost" onClick={() => window.location.href = `/admin/customers`}>
                                                        <ArrowRight className="w-4 h-4 ml-1" />
                                                        عرض الملف
                                                    </Button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
