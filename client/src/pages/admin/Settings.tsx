import { useState, useEffect } from 'react';
import { Save, MessageCircle, CheckCircle, XCircle, Loader2, Download, Trash2, AlertTriangle } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useAdmin } from '@/contexts/AdminContext';

interface EvolutionSettings {
    api_url: string;
    api_key: string;
    instance_name: string;
    is_enabled: number;
}

interface DbStats {
    orders: number;
    customers: number;
    products: number;
    coupons: number;
}

export default function AdminSettings() {
    const { getAuthHeaders } = useAdmin();
    const [settings, setSettings] = useState({
        storeName: 'أوشن - توصيل الأسماك الطازة',
        phone: '+20 100 123 4567',
        email: 'info@ocean-alex.com',
        address: 'الإسكندرية، مصر',
        deliveryFee: 25,
        minOrderAmount: 100,
        workingHours: '9:00 ص - 11:00 م',
        whatsappNumber: '201001234567',
    });

    // Evolution API Settings
    const [evolutionSettings, setEvolutionSettings] = useState<EvolutionSettings>({
        api_url: '',
        api_key: '',
        instance_name: '',
        is_enabled: 0,
    });
    const [testingConnection, setTestingConnection] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState<'unknown' | 'connected' | 'error'>('unknown');

    // Database Management
    const [dbStats, setDbStats] = useState<DbStats | null>(null);
    const [resetConfirmCode, setResetConfirmCode] = useState('');
    const [resetType, setResetType] = useState<'orders' | 'customers' | 'all'>('all');
    const [isResetting, setIsResetting] = useState(false);
    const [showResetConfirm, setShowResetConfirm] = useState(false);

    // Fetch Evolution settings on mount
    useEffect(() => {
        fetchEvolutionSettings();
        fetchDbStats();
    }, []);

    const fetchEvolutionSettings = async () => {
        try {
            const res = await fetch('/api/admin/evolution/settings');
            if (res.ok) {
                const data = await res.json();
                setEvolutionSettings({
                    api_url: data.api_url || '',
                    api_key: data.api_key || '',
                    instance_name: data.instance_name || '',
                    is_enabled: data.is_enabled || 0,
                });
            }
        } catch (error) {
            console.error('Failed to fetch Evolution settings');
        }
    };

    const fetchDbStats = async () => {
        try {
            const res = await fetch('/api/admin/database/stats');
            if (res.ok) {
                const data = await res.json();
                setDbStats(data);
            }
        } catch (error) {
            console.error('Failed to fetch database stats');
        }
    };

    const handleChange = (field: string, value: string | number) => {
        setSettings((prev) => ({ ...prev, [field]: value }));
    };

    const handleEvolutionChange = (field: keyof EvolutionSettings, value: string | number) => {
        setEvolutionSettings((prev) => ({ ...prev, [field]: value }));
        setConnectionStatus('unknown');
    };

    const handleSave = () => {
        toast.success('تم حفظ الإعدادات بنجاح');
    };

    const saveEvolutionSettings = async () => {
        try {
            const res = await fetch('/api/admin/evolution/settings', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(evolutionSettings),
            });
            if (res.ok) {
                toast.success('تم حفظ إعدادات Evolution API');
            } else {
                toast.error('فشل في حفظ الإعدادات');
            }
        } catch (error) {
            toast.error('فشل في حفظ الإعدادات');
        }
    };

    const testConnection = async () => {
        setTestingConnection(true);
        setConnectionStatus('unknown');
        try {
            const res = await fetch('/api/admin/evolution/test', { method: 'POST' });
            const data = await res.json();
            if (res.ok && data.success) {
                setConnectionStatus('connected');
                toast.success('تم الاتصال بنجاح! 🎉');
            } else {
                setConnectionStatus('error');
                toast.error(data.error || 'فشل الاتصال');
            }
        } catch (error) {
            setConnectionStatus('error');
            toast.error('فشل في الاتصال بالـ API');
        } finally {
            setTestingConnection(false);
        }
    };

    // Export functions - use hidden iframe for download
    const downloadFile = (url: string) => {
        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        iframe.src = url;
        document.body.appendChild(iframe);
        // Clean up iframe after download starts
        setTimeout(() => {
            document.body.removeChild(iframe);
        }, 5000);
    };

    const exportOrders = () => {
        downloadFile('/api/admin/export/orders');
        toast.success('جاري تحميل ملف الطلبات...');
    };

    const exportCustomers = () => {
        downloadFile('/api/admin/export/customers');
        toast.success('جاري تحميل ملف العملاء...');
    };

    // Reset database
    const handleReset = async () => {
        if (resetConfirmCode !== 'DELETE-ALL-DATA') {
            toast.error('كود التأكيد غير صحيح! اكتب DELETE-ALL-DATA');
            return;
        }

        setIsResetting(true);
        try {
            const res = await fetch('/api/admin/database/reset', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...getAuthHeaders()
                },
                credentials: 'include',
                body: JSON.stringify({ confirmCode: resetConfirmCode, resetType }),
            });

            if (res.ok) {
                toast.success('تم مسح البيانات بنجاح');
                setShowResetConfirm(false);
                setResetConfirmCode('');
                fetchDbStats();
            } else {
                const data = await res.json();
                toast.error(data.error_ar || data.error || 'فشل في مسح البيانات');
            }
        } catch (error) {
            toast.error('فشل في مسح البيانات');
        } finally {
            setIsResetting(false);
        }
    };

    return (
        <AdminLayout>
            <div className="p-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">الإعدادات</h1>
                        <p className="text-muted-foreground">إعدادات المتجر العامة</p>
                    </div>
                    <Button className="btn-gradient" onClick={handleSave}>
                        <Save className="w-5 h-5 ml-2" />
                        حفظ التغييرات
                    </Button>
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                    {/* Store Info */}
                    <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
                        <h2 className="text-lg font-bold text-foreground mb-4">معلومات المتجر</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">اسم المتجر</label>
                                <input
                                    type="text"
                                    value={settings.storeName}
                                    onChange={(e) => handleChange('storeName', e.target.value)}
                                    className="w-full py-2 px-4 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">رقم الهاتف</label>
                                <input
                                    type="text"
                                    value={settings.phone}
                                    onChange={(e) => handleChange('phone', e.target.value)}
                                    className="w-full py-2 px-4 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">البريد الإلكتروني</label>
                                <input
                                    type="email"
                                    value={settings.email}
                                    onChange={(e) => handleChange('email', e.target.value)}
                                    className="w-full py-2 px-4 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">العنوان</label>
                                <input
                                    type="text"
                                    value={settings.address}
                                    onChange={(e) => handleChange('address', e.target.value)}
                                    className="w-full py-2 px-4 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Delivery Settings */}
                    <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
                        <h2 className="text-lg font-bold text-foreground mb-4">إعدادات التوصيل</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">رسوم التوصيل (جنيه)</label>
                                <input
                                    type="number"
                                    value={settings.deliveryFee}
                                    onChange={(e) => handleChange('deliveryFee', parseInt(e.target.value))}
                                    className="w-full py-2 px-4 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">الحد الأدنى للطلب (جنيه)</label>
                                <input
                                    type="number"
                                    value={settings.minOrderAmount}
                                    onChange={(e) => handleChange('minOrderAmount', parseInt(e.target.value))}
                                    className="w-full py-2 px-4 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">ساعات العمل</label>
                                <input
                                    type="text"
                                    value={settings.workingHours}
                                    onChange={(e) => handleChange('workingHours', e.target.value)}
                                    className="w-full py-2 px-4 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">رقم الواتساب</label>
                                <input
                                    type="text"
                                    value={settings.whatsappNumber}
                                    onChange={(e) => handleChange('whatsappNumber', e.target.value)}
                                    placeholder="201001234567"
                                    className="w-full py-2 px-4 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Data Export */}
                    <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
                        <div className="flex items-center gap-2 mb-4">
                            <Download className="w-5 h-5 text-primary" />
                            <h2 className="text-lg font-bold text-foreground">تصدير البيانات (CSV)</h2>
                        </div>
                        <p className="text-sm text-muted-foreground mb-4">
                            تحميل بيانات الطلبات والعملاء كملف CSV يمكن فتحه في Excel
                        </p>

                        {dbStats && (
                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <div className="bg-muted rounded-lg p-3 text-center">
                                    <p className="text-2xl font-bold text-primary">{dbStats.orders}</p>
                                    <p className="text-xs text-muted-foreground">طلب</p>
                                </div>
                                <div className="bg-muted rounded-lg p-3 text-center">
                                    <p className="text-2xl font-bold text-primary">{dbStats.customers}</p>
                                    <p className="text-xs text-muted-foreground">عميل</p>
                                </div>
                            </div>
                        )}

                        <div className="flex gap-2">
                            <Button variant="outline" className="flex-1" onClick={exportOrders}>
                                <Download className="w-4 h-4 ml-2" />
                                تصدير الطلبات
                            </Button>
                            <Button variant="outline" className="flex-1" onClick={exportCustomers}>
                                <Download className="w-4 h-4 ml-2" />
                                تصدير العملاء
                            </Button>
                        </div>
                    </div>

                    {/* Danger Zone - Database Reset */}
                    <div className="bg-red-500/5 rounded-xl p-6 shadow-sm border border-red-500/20">
                        <div className="flex items-center gap-2 mb-4">
                            <AlertTriangle className="w-5 h-5 text-red-500" />
                            <h2 className="text-lg font-bold text-red-500">منطقة الخطر</h2>
                        </div>
                        <p className="text-sm text-muted-foreground mb-4">
                            ⚠️ هذه الإجراءات لا يمكن التراجع عنها. سيتم حذف البيانات نهائياً.
                        </p>

                        {!showResetConfirm ? (
                            <Button
                                variant="outline"
                                className="w-full border-red-500/50 text-red-500 hover:bg-red-500/10"
                                onClick={() => setShowResetConfirm(true)}
                            >
                                <Trash2 className="w-4 h-4 ml-2" />
                                مسح البيانات
                            </Button>
                        ) : (
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-2">نوع البيانات المراد مسحها</label>
                                    <select
                                        value={resetType}
                                        onChange={(e) => setResetType(e.target.value as any)}
                                        className="w-full py-2 px-4 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                                    >
                                        <option value="orders">الطلبات فقط</option>
                                        <option value="customers">العملاء فقط</option>
                                        <option value="all">كل البيانات</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-2">
                                        اكتب <code className="bg-muted px-1 rounded">DELETE-ALL-DATA</code> للتأكيد
                                    </label>
                                    <input
                                        type="text"
                                        value={resetConfirmCode}
                                        onChange={(e) => setResetConfirmCode(e.target.value)}
                                        placeholder="DELETE-ALL-DATA"
                                        className="w-full py-2 px-4 bg-muted border border-red-500/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                                    />
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        className="flex-1"
                                        onClick={() => {
                                            setShowResetConfirm(false);
                                            setResetConfirmCode('');
                                        }}
                                    >
                                        إلغاء
                                    </Button>
                                    <Button
                                        className="flex-1 bg-red-500 hover:bg-red-600 text-white"
                                        onClick={handleReset}
                                        disabled={isResetting || resetConfirmCode !== 'DELETE-ALL-DATA'}
                                    >
                                        {isResetting ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <>
                                                <Trash2 className="w-4 h-4 ml-2" />
                                                مسح نهائي
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Evolution API Settings */}
                    <div className="bg-card rounded-xl p-6 shadow-sm border border-border lg:col-span-2">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <MessageCircle className="w-5 h-5 text-green-600" />
                                <h2 className="text-lg font-bold text-foreground">Evolution API (واتساب)</h2>
                            </div>
                            <div className="flex items-center gap-2">
                                {connectionStatus === 'connected' && (
                                    <span className="flex items-center gap-1 text-sm text-green-600">
                                        <CheckCircle className="w-4 h-4" />
                                        متصل
                                    </span>
                                )}
                                {connectionStatus === 'error' && (
                                    <span className="flex items-center gap-1 text-sm text-red-500">
                                        <XCircle className="w-4 h-4" />
                                        غير متصل
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">API URL</label>
                                <input
                                    type="text"
                                    value={evolutionSettings.api_url}
                                    onChange={(e) => handleEvolutionChange('api_url', e.target.value)}
                                    placeholder="https://your-evolution-api.com"
                                    className="w-full py-2 px-4 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">Instance Name</label>
                                <input
                                    type="text"
                                    value={evolutionSettings.instance_name}
                                    onChange={(e) => handleEvolutionChange('instance_name', e.target.value)}
                                    placeholder="my-instance"
                                    className="w-full py-2 px-4 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-foreground mb-2">API Key</label>
                                <input
                                    type="password"
                                    value={evolutionSettings.api_key}
                                    onChange={(e) => handleEvolutionChange('api_key', e.target.value)}
                                    placeholder="••••••••••••••••"
                                    className="w-full py-2 px-4 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={evolutionSettings.is_enabled === 1}
                                    onChange={(e) => handleEvolutionChange('is_enabled', e.target.checked ? 1 : 0)}
                                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                                />
                                <span className="text-sm font-medium">تفعيل الإرسال عبر الواتساب</span>
                            </label>
                            <div className="flex gap-2">
                                <Button variant="outline" onClick={testConnection} disabled={testingConnection}>
                                    {testingConnection ? (
                                        <>
                                            <Loader2 className="w-4 h-4 ml-1 animate-spin" />
                                            جاري الاختبار...
                                        </>
                                    ) : (
                                        'اختبار الاتصال'
                                    )}
                                </Button>
                                <Button onClick={saveEvolutionSettings}>حفظ الإعدادات</Button>
                            </div>
                        </div>
                    </div>

                    {/* Password Change */}
                    <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
                        <h2 className="text-lg font-bold text-foreground mb-4">تغيير كلمة المرور</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">كلمة المرور الحالية</label>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    className="w-full py-2 px-4 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">كلمة المرور الجديدة</label>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    className="w-full py-2 px-4 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                            <Button variant="outline" className="w-full">تغيير كلمة المرور</Button>
                        </div>
                    </div>

                    {/* Info */}
                    <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
                        <h2 className="text-lg font-bold text-foreground mb-4">معلومات النظام</h2>
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">الإصدار</span>
                                <span className="font-medium">1.0.0</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">آخر تحديث</span>
                                <span className="font-medium">28 ديسمبر 2024</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">الدعم الفني</span>
                                <span className="font-medium text-primary">support@ocean-alex.com</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
