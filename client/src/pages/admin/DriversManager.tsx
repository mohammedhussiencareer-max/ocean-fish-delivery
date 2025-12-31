import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Users, Phone, Check, X, Loader2 } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface Driver {
    id: number;
    name: string;
    phone: string;
    is_active: number;
    is_available: number;
    total_deliveries: number;
    created_at: string;
}

export default function DriversManager() {
    const [drivers, setDrivers] = useState<Driver[]>([]);
    const [loading, setLoading] = useState(true);
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
    const [saving, setSaving] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        pin_code: '',
    });

    useEffect(() => {
        fetchDrivers();
    }, []);

    const fetchDrivers = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/admin/drivers');
            if (res.ok) {
                setDrivers(await res.json());
            }
        } catch (error) {
            toast.error('فشل في تحميل السائقين');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (driver: Driver) => {
        setEditingDriver(driver);
        setFormData({
            name: driver.name,
            phone: driver.phone,
            pin_code: '',
        });
        setIsEditorOpen(true);
    };

    const handleAddNew = () => {
        setEditingDriver(null);
        setFormData({ name: '', phone: '', pin_code: '' });
        setIsEditorOpen(true);
    };

    const handleSave = async () => {
        if (!formData.name || !formData.phone) {
            toast.error('الاسم ورقم التليفون مطلوبين');
            return;
        }

        if (!editingDriver && (!formData.pin_code || formData.pin_code.length !== 4)) {
            toast.error('PIN يجب أن يكون 4 أرقام');
            return;
        }

        setSaving(true);

        try {
            const url = editingDriver ? `/api/admin/drivers/${editingDriver.id}` : '/api/admin/drivers';
            const method = editingDriver ? 'PUT' : 'POST';

            const body: any = { name: formData.name, phone: formData.phone };
            if (formData.pin_code) body.pin_code = formData.pin_code;

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed');
            }

            toast.success(editingDriver ? 'تم تحديث السائق' : 'تم إضافة السائق');
            setIsEditorOpen(false);
            fetchDrivers();
        } catch (error: any) {
            toast.error(error.message || 'حدث خطأ');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('هل أنت متأكد من حذف هذا السائق؟')) return;

        try {
            const res = await fetch(`/api/admin/drivers/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setDrivers(drivers.filter(d => d.id !== id));
                toast.success('تم حذف السائق');
            }
        } catch (error) {
            toast.error('فشل في حذف السائق');
        }
    };

    const toggleActive = async (id: number) => {
        try {
            const driver = drivers.find(d => d.id === id);
            await fetch(`/api/admin/drivers/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ is_active: !driver?.is_active }),
            });
            setDrivers(drivers.map(d => d.id === id ? { ...d, is_active: d.is_active ? 0 : 1 } : d));
            toast.success('تم تحديث الحالة');
        } catch (error) {
            toast.error('فشل في تحديث الحالة');
        }
    };

    const toggleAvailability = async (id: number) => {
        try {
            await fetch(`/api/admin/drivers/${id}/toggle-availability`, { method: 'PATCH' });
            setDrivers(drivers.map(d => d.id === id ? { ...d, is_available: d.is_available ? 0 : 1 } : d));
            toast.success('تم تحديث التوفر');
        } catch (error) {
            toast.error('فشل في تحديث التوفر');
        }
    };

    return (
        <AdminLayout>
            <div className="p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                            <Users className="w-7 h-7 text-primary" />
                            إدارة السائقين
                        </h1>
                        <p className="text-muted-foreground">{drivers.length} سائق</p>
                    </div>
                    <Button className="btn-gradient gap-2" onClick={handleAddNew}>
                        <Plus className="w-5 h-5" />
                        إضافة سائق
                    </Button>
                </div>

                {/* Drivers Grid */}
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                ) : drivers.length === 0 ? (
                    <div className="text-center py-20 bg-card rounded-2xl border border-border">
                        <Users className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-xl font-bold text-foreground mb-2">لا يوجد سائقين</h3>
                        <p className="text-muted-foreground mb-4">أضف سائقين جدد لإدارة التوصيل</p>
                        <Button className="btn-gradient" onClick={handleAddNew}>
                            <Plus className="w-4 h-4 ml-2" />
                            إضافة سائق
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {drivers.map(driver => (
                            <div
                                key={driver.id}
                                className={`bg-card rounded-2xl p-6 shadow-sm border border-border hover:shadow-lg transition-all ${!driver.is_active ? 'opacity-60' : ''
                                    }`}
                            >
                                {/* Driver Avatar */}
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                                        <Users className="w-7 h-7 text-primary" />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="font-bold text-foreground text-lg">{driver.name}</h3>
                                        <div className="flex items-center gap-1 text-muted-foreground text-sm">
                                            <Phone className="w-3 h-3" />
                                            {driver.phone}
                                        </div>
                                    </div>
                                </div>

                                {/* Stats */}
                                <div className="flex items-center justify-between mb-4">
                                    <div className="text-center">
                                        <p className="text-2xl font-bold text-primary">{driver.total_deliveries}</p>
                                        <p className="text-xs text-muted-foreground">توصيلة</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => toggleActive(driver.id)}
                                            className={`px-3 py-1 text-xs font-medium rounded-full ${driver.is_active
                                                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                                    : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                                                }`}
                                        >
                                            {driver.is_active ? 'مفعل' : 'معطل'}
                                        </button>
                                        <button
                                            onClick={() => toggleAvailability(driver.id)}
                                            className={`px-3 py-1 text-xs font-medium rounded-full ${driver.is_available
                                                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                                                    : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
                                                }`}
                                        >
                                            {driver.is_available ? 'متاح' : 'مشغول'}
                                        </button>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-2 pt-4 border-t border-border">
                                    <Button variant="outline" size="sm" className="flex-1 gap-1" onClick={() => handleEdit(driver)}>
                                        <Pencil className="w-4 h-4" />
                                        تعديل
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="text-destructive hover:text-destructive"
                                        onClick={() => handleDelete(driver.id)}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Add/Edit Driver Modal */}
            {isEditorOpen && (
                <>
                    <div className="fixed inset-0 bg-black/50 z-40" onClick={() => setIsEditorOpen(false)} />
                    <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-card rounded-2xl shadow-xl z-50 p-6">
                        <h2 className="text-xl font-bold text-foreground mb-6">
                            {editingDriver ? 'تعديل سائق' : 'إضافة سائق جديد'}
                        </h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1">
                                    الاسم <span className="text-destructive">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="محمد أحمد"
                                    className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1">
                                    رقم التليفون <span className="text-destructive">*</span>
                                </label>
                                <input
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    placeholder="01xxxxxxxxx"
                                    className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1">
                                    PIN (4 أرقام) {!editingDriver && <span className="text-destructive">*</span>}
                                </label>
                                <input
                                    type="password"
                                    maxLength={4}
                                    value={formData.pin_code}
                                    onChange={(e) => setFormData({ ...formData, pin_code: e.target.value.replace(/\D/g, '') })}
                                    placeholder="••••"
                                    className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-center text-2xl tracking-widest"
                                />
                                {editingDriver && (
                                    <p className="text-xs text-muted-foreground mt-1">اتركه فارغاً للإبقاء على الـ PIN الحالي</p>
                                )}
                            </div>
                        </div>

                        <div className="flex gap-3 mt-6">
                            <Button variant="outline" className="flex-1" onClick={() => setIsEditorOpen(false)}>
                                إلغاء
                            </Button>
                            <Button className="flex-1 btn-gradient gap-2" onClick={handleSave} disabled={saving}>
                                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                                {editingDriver ? 'حفظ' : 'إضافة'}
                            </Button>
                        </div>
                    </div>
                </>
            )}
        </AdminLayout>
    );
}
