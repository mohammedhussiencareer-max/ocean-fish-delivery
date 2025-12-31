import { useState, useEffect } from 'react';
import { MessageSquare, Plus, Edit2, Trash2, Send, X } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface Template {
    id: number;
    name: string;
    message: string;
    category: string;
}

const categories = [
    { value: 'general', label: 'عام' },
    { value: 'follow_up', label: 'متابعة' },
    { value: 'promotion', label: 'عروض' },
    { value: 'reminder', label: 'تذكير' },
];

export default function MessageTemplates() {
    const [templates, setTemplates] = useState<Template[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
    const [formData, setFormData] = useState({ name: '', message: '', category: 'general' });

    useEffect(() => {
        fetchTemplates();
    }, []);

    const fetchTemplates = async () => {
        try {
            const res = await fetch('/api/admin/evolution/templates');
            if (res.ok) setTemplates(await res.json());
        } catch (error) {
            toast.error('فشل في تحميل القوالب');
        } finally {
            setLoading(false);
        }
    };

    const openAddModal = () => {
        setEditingTemplate(null);
        setFormData({ name: '', message: '', category: 'general' });
        setShowModal(true);
    };

    const openEditModal = (template: Template) => {
        setEditingTemplate(template);
        setFormData({ name: template.name, message: template.message, category: template.category });
        setShowModal(true);
    };

    const handleSave = async () => {
        if (!formData.name || !formData.message) {
            toast.error('الاسم والرسالة مطلوبين');
            return;
        }

        try {
            const url = editingTemplate
                ? `/api/admin/evolution/templates/${editingTemplate.id}`
                : '/api/admin/evolution/templates';
            const method = editingTemplate ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            if (res.ok) {
                toast.success(editingTemplate ? 'تم تحديث القالب' : 'تم إضافة القالب');
                setShowModal(false);
                fetchTemplates();
            } else {
                toast.error('فشل في حفظ القالب');
            }
        } catch (error) {
            toast.error('فشل في حفظ القالب');
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('هل تريد حذف هذا القالب؟')) return;

        try {
            await fetch(`/api/admin/evolution/templates/${id}`, { method: 'DELETE' });
            toast.success('تم حذف القالب');
            fetchTemplates();
        } catch (error) {
            toast.error('فشل في حذف القالب');
        }
    };

    const copyTemplate = (message: string) => {
        navigator.clipboard.writeText(message);
        toast.success('تم نسخ الرسالة');
    };

    return (
        <AdminLayout>
            <div className="p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                            <MessageSquare className="w-7 h-7 text-primary" />
                            قوالب الرسائل
                        </h1>
                        <p className="text-muted-foreground">إنشاء وإدارة قوالب رسائل الواتساب</p>
                    </div>
                    <Button onClick={openAddModal} className="btn-gradient">
                        <Plus className="w-5 h-5 ml-2" />
                        قالب جديد
                    </Button>
                </div>

                {/* Templates Grid */}
                {loading ? (
                    <div className="text-center py-10 text-muted-foreground">جاري التحميل...</div>
                ) : templates.length === 0 ? (
                    <div className="text-center py-16 bg-card rounded-2xl border border-border">
                        <MessageSquare className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                        <p className="text-lg font-medium text-foreground">لا توجد قوالب</p>
                        <p className="text-muted-foreground mb-4">أضف أول قالب رسالة</p>
                        <Button onClick={openAddModal}>
                            <Plus className="w-4 h-4 ml-2" />
                            إضافة قالب
                        </Button>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {templates.map((template) => (
                            <div
                                key={template.id}
                                className="bg-card rounded-xl border border-border p-4 hover:border-primary transition-colors"
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <h3 className="font-bold text-foreground">{template.name}</h3>
                                    <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full">
                                        {categories.find(c => c.value === template.category)?.label}
                                    </span>
                                </div>
                                <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                                    {template.message}
                                </p>
                                <div className="flex gap-2">
                                    <Button size="sm" variant="outline" onClick={() => copyTemplate(template.message)}>
                                        <Send className="w-4 h-4 ml-1" />
                                        نسخ
                                    </Button>
                                    <Button size="sm" variant="ghost" onClick={() => openEditModal(template)}>
                                        <Edit2 className="w-4 h-4" />
                                    </Button>
                                    <Button size="sm" variant="ghost" className="text-red-500" onClick={() => handleDelete(template.id)}>
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-card rounded-2xl p-6 w-full max-w-md border border-border">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold text-foreground">
                                {editingTemplate ? 'تعديل القالب' : 'قالب جديد'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="text-muted-foreground hover:text-foreground">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">اسم القالب</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    placeholder="مثال: ترحيب بعميل جديد"
                                    className="w-full py-2 px-4 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">التصنيف</label>
                                <select
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="w-full py-2 px-4 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                                >
                                    {categories.map((cat) => (
                                        <option key={cat.value} value={cat.value}>{cat.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">الرسالة</label>
                                <textarea
                                    value={formData.message}
                                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                    placeholder="مرحباً {{name}}، شكراً لطلبك من أوشن..."
                                    rows={4}
                                    className="w-full py-2 px-4 bg-muted border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                                />
                                <p className="text-xs text-muted-foreground mt-1">
                                    استخدم {'{{name}}'} لاسم العميل
                                </p>
                            </div>

                            <div className="flex gap-2 pt-2">
                                <Button variant="outline" onClick={() => setShowModal(false)} className="flex-1">
                                    إلغاء
                                </Button>
                                <Button onClick={handleSave} className="flex-1">
                                    {editingTemplate ? 'تحديث' : 'إضافة'}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
