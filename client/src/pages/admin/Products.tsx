import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Search, Grid, List, UtensilsCrossed, Eye, EyeOff, Loader2, X, Upload, Image as ImageIcon, DollarSign } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface SideItem {
    id: number;
    name_ar: string;
    name_en?: string;
    description_ar?: string;
    description_en?: string;
    price: number;
    image?: string;
    category: string;
    is_available: number;
}

const sideCategories = [
    { id: 'all', name: 'الكل' },
    { id: 'rice', name: 'أرز' },
    { id: 'salad', name: 'سلطات' },
    { id: 'bread', name: 'عيش' },
    { id: 'sauce', name: 'صوصات' },
    { id: 'drinks', name: 'مشروبات' },
];

// Placeholder sides data (will be replaced with API)
const initialSides: SideItem[] = [
    { id: 1, name_ar: 'أرز صيادية', name_en: 'Sayadiya Rice', description_ar: 'أرز صيادية بالبصل المكرمل والتوابل', price: 35, image: '/images/generated/sayadiya_rice.png', category: 'rice', is_available: 1 },
    { id: 2, name_ar: 'أرز أبيض', name_en: 'White Rice', description_ar: 'أرز أبيض مصري', price: 25, image: '/images/generated/white_rice.png', category: 'rice', is_available: 1 },
    { id: 3, name_ar: 'سلطة طحينة', name_en: 'Tahini Salad', description_ar: 'سلطة طحينة بالليمون والثوم', price: 15, image: '/images/generated/tahini_salad.png', category: 'salad', is_available: 1 },
    { id: 4, name_ar: 'سلطة خضراء', name_en: 'Green Salad', description_ar: 'سلطة خضراء طازجة', price: 20, image: '/images/generated/green_salad.png', category: 'salad', is_available: 1 },
    { id: 5, name_ar: 'عيش بلدي', name_en: 'Baladi Bread', description_ar: 'عيش بلدي طازج (5 قطع)', price: 10, image: '/images/generated/baladi_bread.png', category: 'bread', is_available: 1 },
    { id: 6, name_ar: 'صوص طرطور', name_en: 'Tartar Sauce', description_ar: 'صوص طرطور كريمي', price: 10, image: '/images/generated/tartar_sauce.png', category: 'sauce', is_available: 1 },
];

export default function SidesManager() {
    const [sides, setSides] = useState<SideItem[]>(initialSides);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [editingSide, setEditingSide] = useState<SideItem | null>(null);
    const [saving, setSaving] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        id: 0,
        name_ar: '',
        name_en: '',
        description_ar: '',
        description_en: '',
        price: 0,
        image: '',
        category: 'rice',
        is_available: 1,
    });

    // Reset form when editing side changes
    useEffect(() => {
        if (editingSide) {
            setFormData({
                id: editingSide.id,
                name_ar: editingSide.name_ar,
                name_en: editingSide.name_en || '',
                description_ar: editingSide.description_ar || '',
                description_en: editingSide.description_en || '',
                price: editingSide.price,
                image: editingSide.image || '',
                category: editingSide.category,
                is_available: editingSide.is_available,
            });
        } else {
            setFormData({
                id: 0,
                name_ar: '',
                name_en: '',
                description_ar: '',
                description_en: '',
                price: 0,
                image: '',
                category: 'rice',
                is_available: 1,
            });
        }
    }, [editingSide, isEditorOpen]);

    const filteredSides = sides.filter(side => {
        const matchesSearch = side.name_ar.includes(searchQuery) ||
            (side.name_en?.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesCategory = selectedCategory === 'all' || side.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    const handleDelete = (id: number) => {
        if (!confirm('هل أنت متأكد من حذف هذا الطبق؟')) return;
        setSides(sides.filter(s => s.id !== id));
        toast.success('تم حذف الطبق');
    };

    const toggleAvailable = (id: number) => {
        setSides(sides.map(s =>
            s.id === id ? { ...s, is_available: s.is_available ? 0 : 1 } : s
        ));
        toast.success('تم تحديث الحالة');
    };

    const handleEdit = (side: SideItem) => {
        setEditingSide(side);
        setIsEditorOpen(true);
    };

    const handleAddNew = () => {
        setEditingSide(null);
        setIsEditorOpen(true);
    };

    const handleSave = () => {
        if (!formData.name_ar || !formData.price) {
            toast.error('الرجاء ملء الحقول المطلوبة');
            return;
        }

        setSaving(true);

        setTimeout(() => {
            if (editingSide) {
                // Update existing
                setSides(sides.map(s => s.id === editingSide.id ? { ...formData } : s));
                toast.success('تم تحديث الطبق');
            } else {
                // Add new
                const newId = Math.max(...sides.map(s => s.id), 0) + 1;
                setSides([...sides, { ...formData, id: newId }]);
                toast.success('تم إضافة الطبق');
            }

            setIsEditorOpen(false);
            setEditingSide(null);
            setSaving(false);
        }, 500);
    };

    // Image upload handler
    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const uploadForm = new FormData();
        uploadForm.append('image', file);
        uploadForm.append('fishId', `side-${Date.now()}`);

        try {
            const res = await fetch('/api/admin/upload-image', {
                method: 'POST',
                body: uploadForm
            });

            if (!res.ok) throw new Error('Upload failed');
            const data = await res.json();
            setFormData(prev => ({ ...prev, image: data.imageUrl }));
            toast.success('تم رفع الصورة');
        } catch (error) {
            toast.error('فشل في رفع الصورة');
        }
    };

    return (
        <AdminLayout>
            <div className="p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                            <UtensilsCrossed className="w-7 h-7 text-primary" />
                            أطباق جانبية
                        </h1>
                        <p className="text-muted-foreground">{sides.length} طبق</p>
                    </div>
                    <Button className="btn-gradient gap-2" onClick={handleAddNew}>
                        <Plus className="w-5 h-5" />
                        إضافة طبق
                    </Button>
                </div>

                {/* Filters Bar */}
                <div className="bg-card rounded-2xl p-4 shadow-sm mb-6 border border-border">
                    <div className="flex flex-col md:flex-row gap-4">
                        {/* Search */}
                        <div className="flex-1 relative">
                            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="ابحث عن طبق..."
                                className="w-full py-2.5 pr-10 pl-4 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                            />
                        </div>

                        {/* Category Filter */}
                        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
                            {sideCategories.map(cat => (
                                <button
                                    key={cat.id}
                                    onClick={() => setSelectedCategory(cat.id)}
                                    className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${selectedCategory === cat.id
                                            ? 'bg-primary text-primary-foreground'
                                            : 'bg-muted text-foreground hover:bg-primary/20'
                                        }`}
                                >
                                    {cat.name}
                                </button>
                            ))}
                        </div>

                        {/* View Toggle */}
                        <div className="flex items-center gap-1 bg-muted rounded-xl p-1">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-card shadow-sm' : ''}`}
                            >
                                <Grid className="w-5 h-5" />
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-card shadow-sm' : ''}`}
                            >
                                <List className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Loading State */}
                {loading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                ) : sides.length === 0 ? (
                    <div className="text-center py-20">
                        <UtensilsCrossed className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-xl font-bold text-foreground mb-2">لا توجد أطباق جانبية</h3>
                        <p className="text-muted-foreground mb-4">ابدأ بإضافة أطباق جديدة</p>
                        <Button className="btn-gradient" onClick={handleAddNew}>
                            <Plus className="w-4 h-4 ml-2" />
                            إضافة طبق
                        </Button>
                    </div>
                ) : (
                    <>
                        {/* Grid View */}
                        {viewMode === 'grid' ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {filteredSides.map(side => (
                                    <div
                                        key={side.id}
                                        className={`bg-card rounded-2xl overflow-hidden shadow-sm border border-border hover:shadow-lg transition-all group ${!side.is_available ? 'opacity-60' : ''
                                            }`}
                                    >
                                        {/* Image */}
                                        <div className="relative aspect-[4/3] bg-muted">
                                            <img
                                                src={side.image || '/images/placeholder.png'}
                                                alt={side.name_ar}
                                                className="w-full h-full object-cover"
                                            />
                                            <span className="absolute top-3 right-3 bg-primary/90 text-primary-foreground text-xs font-bold px-2 py-1 rounded-full">
                                                {sideCategories.find(c => c.id === side.category)?.name}
                                            </span>
                                            {/* Hover Actions */}
                                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                                                <Button
                                                    size="icon"
                                                    variant="secondary"
                                                    onClick={() => handleEdit(side)}
                                                    className="rounded-full"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    size="icon"
                                                    variant="secondary"
                                                    onClick={() => toggleAvailable(side.id)}
                                                    className="rounded-full"
                                                >
                                                    {side.is_available ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                </Button>
                                                <Button
                                                    size="icon"
                                                    variant="destructive"
                                                    onClick={() => handleDelete(side.id)}
                                                    className="rounded-full"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Info */}
                                        <div className="p-4">
                                            <h3 className="font-bold text-foreground text-lg mb-1">{side.name_ar}</h3>
                                            <p className="text-sm text-muted-foreground mb-2">{side.name_en}</p>
                                            <div className="flex items-center justify-between">
                                                <span className="text-primary font-bold text-lg">{side.price} جنيه</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            /* List View */
                            <div className="bg-card rounded-2xl shadow-sm border border-border overflow-hidden">
                                <table className="w-full">
                                    <thead className="bg-muted">
                                        <tr>
                                            <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">الطبق</th>
                                            <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">الفئة</th>
                                            <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">السعر</th>
                                            <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">الحالة</th>
                                            <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">إجراءات</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {filteredSides.map(side => (
                                            <tr key={side.id} className="hover:bg-muted/50">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <img
                                                            src={side.image || '/images/placeholder.png'}
                                                            alt={side.name_ar}
                                                            className="w-12 h-12 rounded-xl object-cover"
                                                        />
                                                        <div>
                                                            <p className="font-medium text-foreground">{side.name_ar}</p>
                                                            <p className="text-sm text-muted-foreground">{side.name_en}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-sm">
                                                    {sideCategories.find(c => c.id === side.category)?.name}
                                                </td>
                                                <td className="px-6 py-4 text-sm font-medium text-primary">
                                                    {side.price} جنيه
                                                </td>
                                                <td className="px-6 py-4">
                                                    <button
                                                        onClick={() => toggleAvailable(side.id)}
                                                        className={`inline-flex px-2 py-1 text-xs font-medium rounded-full cursor-pointer ${side.is_available
                                                                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                                                : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                                                            }`}
                                                    >
                                                        {side.is_available ? 'متوفر' : 'غير متوفر'}
                                                    </button>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(side)}>
                                                            <Pencil className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 text-destructive hover:text-destructive"
                                                            onClick={() => handleDelete(side.id)}
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Side Editor Slide-over */}
            {isEditorOpen && (
                <>
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 bg-black/50 z-40 transition-opacity"
                        onClick={() => setIsEditorOpen(false)}
                    />

                    {/* Slide-over Panel */}
                    <div className="fixed inset-y-0 left-0 w-full max-w-lg bg-card z-50 shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-left duration-300">
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted">
                            <div className="flex items-center gap-3">
                                <UtensilsCrossed className="w-6 h-6 text-primary" />
                                <h2 className="text-xl font-bold text-foreground">
                                    {editingSide ? 'تعديل طبق' : 'إضافة طبق جديد'}
                                </h2>
                            </div>
                            <button
                                onClick={() => setIsEditorOpen(false)}
                                className="p-2 hover:bg-muted-foreground/10 rounded-full transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Form Content */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {/* Image Upload */}
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">صورة الطبق</label>
                                <div className="flex items-start gap-4">
                                    <div className="relative w-28 h-28 rounded-xl overflow-hidden bg-muted border-2 border-dashed border-border flex items-center justify-center">
                                        {formData.image ? (
                                            <img src={formData.image} alt="Side" className="w-full h-full object-cover" />
                                        ) : (
                                            <ImageIcon className="w-8 h-8 text-muted-foreground" />
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <input
                                            type="text"
                                            value={formData.image}
                                            onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                                            placeholder="/images/side.webp"
                                            className="w-full px-4 py-2 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm mb-2"
                                        />
                                        <input
                                            type="file"
                                            id="side-image-upload"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={handleImageUpload}
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => document.getElementById('side-image-upload')?.click()}
                                            className="gap-2"
                                        >
                                            <Upload className="w-4 h-4" />
                                            رفع صورة (WebP)
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            {/* Name */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-1">
                                        الاسم (عربي) <span className="text-destructive">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.name_ar}
                                        onChange={(e) => setFormData({ ...formData, name_ar: e.target.value })}
                                        placeholder="أرز صيادية"
                                        className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-1">الاسم (إنجليزي)</label>
                                    <input
                                        type="text"
                                        value={formData.name_en}
                                        onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                                        placeholder="Sayadiya Rice"
                                        className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                    />
                                </div>
                            </div>

                            {/* Category & Price */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-1">الفئة</label>
                                    <select
                                        value={formData.category}
                                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                    >
                                        {sideCategories.filter(c => c.id !== 'all').map(cat => (
                                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-1">
                                        السعر <span className="text-destructive">*</span>
                                    </label>
                                    <div className="relative">
                                        <DollarSign className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                        <input
                                            type="number"
                                            value={formData.price}
                                            onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                                            placeholder="35"
                                            className="w-full px-4 py-2.5 pr-10 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1">الوصف (عربي)</label>
                                <textarea
                                    value={formData.description_ar}
                                    onChange={(e) => setFormData({ ...formData, description_ar: e.target.value })}
                                    rows={2}
                                    placeholder="أرز صيادية بالبصل المكرمل..."
                                    className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1">الوصف (إنجليزي)</label>
                                <textarea
                                    value={formData.description_en}
                                    onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                                    rows={2}
                                    placeholder="Sayadiya rice with caramelized onions..."
                                    className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                                />
                            </div>

                            {/* Availability Toggle */}
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={!!formData.is_available}
                                    onChange={(e) => setFormData({ ...formData, is_available: e.target.checked ? 1 : 0 })}
                                    className="w-5 h-5 rounded border-border text-primary focus:ring-primary"
                                />
                                <span className="text-foreground">متوفر للبيع</span>
                            </label>
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border bg-muted">
                            <Button type="button" variant="outline" onClick={() => setIsEditorOpen(false)}>
                                إلغاء
                            </Button>
                            <Button
                                className="btn-gradient gap-2"
                                onClick={handleSave}
                                disabled={saving}
                            >
                                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                                {editingSide ? 'حفظ التغييرات' : 'إضافة الطبق'}
                            </Button>
                        </div>
                    </div>
                </>
            )}
        </AdminLayout>
    );
}
