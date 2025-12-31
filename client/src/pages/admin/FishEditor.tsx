import { useState, useEffect, useRef } from 'react';
import { X, Plus, Trash2, Upload, Image as ImageIcon, Loader2, ChefHat, Sparkles, Fish, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface CookingOption {
    id?: number;
    option_id: string;
    label_ar: string;
    label_en?: string;
    price: number;
    image?: string;
}

interface CleaningOption {
    id?: number;
    option_id: string;
    label_ar: string;
    label_en?: string;
}

interface FishType {
    id: string;
    name_ar: string;
    name_en?: string;
    category: string;
    description_ar?: string;
    description_en?: string;
    base_price: number;
    image?: string;
    badge?: string;
    is_popular: number;
    allow_per_piece: number;
    avg_piece_weight?: number;
    is_active: number;
    cookingOptions: CookingOption[];
    cleaningOptions: CleaningOption[];
    cookingToCleaningMap: Record<string, string[]>;
}

interface FishEditorProps {
    isOpen: boolean;
    onClose: () => void;
    fish: FishType | null;
}

const categories = [
    { id: 'popular', name: 'شعبية' },
    { id: 'fried', name: 'قلي' },
    { id: 'premium', name: 'فاخرة' },
    { id: 'seafood', name: 'سي فود' },
    { id: 'special', name: 'خاصة' },
];

export default function FishEditor({ isOpen, onClose, fish }: FishEditorProps) {
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploadingCookingIndex, setUploadingCookingIndex] = useState<number | null>(null);

    // Form state
    const [formData, setFormData] = useState({
        id: '',
        name_ar: '',
        name_en: '',
        category: 'popular',
        description_ar: '',
        description_en: '',
        base_price: 0,
        image: '',
        badge: '',
        is_popular: 0,
        allow_per_piece: 0,
        avg_piece_weight: 0,
        is_active: 1,
    });

    const [cookingOptions, setCookingOptions] = useState<CookingOption[]>([]);
    const [cleaningOptions, setCleaningOptions] = useState<CleaningOption[]>([]);
    const [cookingToCleaningMap, setCookingToCleaningMap] = useState<Record<string, string[]>>({});

    // Initialize form when fish changes
    useEffect(() => {
        if (fish) {
            setFormData({
                id: fish.id,
                name_ar: fish.name_ar,
                name_en: fish.name_en || '',
                category: fish.category,
                description_ar: fish.description_ar || '',
                description_en: fish.description_en || '',
                base_price: fish.base_price,
                image: fish.image || '',
                badge: fish.badge || '',
                is_popular: fish.is_popular,
                allow_per_piece: fish.allow_per_piece,
                avg_piece_weight: fish.avg_piece_weight || 0,
                is_active: fish.is_active,
            });
            setCookingOptions(fish.cookingOptions || []);
            setCleaningOptions(fish.cleaningOptions || []);
            setCookingToCleaningMap(fish.cookingToCleaningMap || {});
        } else {
            // Reset for new fish
            setFormData({
                id: '',
                name_ar: '',
                name_en: '',
                category: 'popular',
                description_ar: '',
                description_en: '',
                base_price: 0,
                image: '',
                badge: '',
                is_popular: 0,
                allow_per_piece: 0,
                avg_piece_weight: 0,
                is_active: 1,
            });
            setCookingOptions([]);
            setCleaningOptions([]);
            setCookingToCleaningMap({});
        }
    }, [fish, isOpen]);

    // Upload image
    const uploadImage = async (file: File, cookingOptionId?: string, cookingIndex?: number) => {
        try {
            if (cookingIndex !== undefined) {
                setUploadingCookingIndex(cookingIndex);
            } else {
                setUploading(true);
            }

            const formDataUpload = new FormData();
            formDataUpload.append('image', file);
            formDataUpload.append('fishId', formData.id || 'new-fish');
            if (cookingOptionId) {
                formDataUpload.append('cookingOptionId', cookingOptionId);
            }

            const res = await fetch('/api/admin/upload-image', {
                method: 'POST',
                body: formDataUpload
            });

            if (!res.ok) throw new Error('Upload failed');
            const data = await res.json();

            if (cookingIndex !== undefined) {
                // Update cooking option image
                setCookingOptions(prev => prev.map((opt, i) =>
                    i === cookingIndex ? { ...opt, image: data.imageUrl } : opt
                ));
            } else {
                // Update main image
                setFormData(prev => ({ ...prev, image: data.imageUrl }));
            }

            toast.success('تم رفع الصورة وتحويلها لـ WebP');
        } catch (error) {
            console.error('Upload error:', error);
            toast.error('فشل في رفع الصورة');
        } finally {
            setUploading(false);
            setUploadingCookingIndex(null);
        }
    };

    // Handle file selection
    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, cookingIndex?: number) => {
        const file = e.target.files?.[0];
        if (file) {
            const cookingOptionId = cookingIndex !== undefined ? cookingOptions[cookingIndex]?.option_id : undefined;
            uploadImage(file, cookingOptionId, cookingIndex);
        }
    };

    // Add cooking option
    const addCookingOption = () => {
        setCookingOptions([...cookingOptions, {
            option_id: `cooking-${Date.now()}`,
            label_ar: '',
            label_en: '',
            price: 0,
            image: ''
        }]);
    };

    // Remove cooking option
    const removeCookingOption = (index: number) => {
        const optId = cookingOptions[index].option_id;
        setCookingOptions(cookingOptions.filter((_, i) => i !== index));
        // Remove from map
        const newMap = { ...cookingToCleaningMap };
        delete newMap[optId];
        setCookingToCleaningMap(newMap);
    };

    // Add cleaning option
    const addCleaningOption = () => {
        setCleaningOptions([...cleaningOptions, {
            option_id: `cleaning-${Date.now()}`,
            label_ar: '',
            label_en: ''
        }]);
    };

    // Remove cleaning option
    const removeCleaningOption = (index: number) => {
        const optId = cleaningOptions[index].option_id;
        setCleaningOptions(cleaningOptions.filter((_, i) => i !== index));
        // Remove from all maps
        const newMap: Record<string, string[]> = {};
        Object.entries(cookingToCleaningMap).forEach(([key, values]) => {
            newMap[key] = values.filter(v => v !== optId);
        });
        setCookingToCleaningMap(newMap);
    };

    // Toggle cleaning option for cooking method
    const toggleCleaningForCooking = (cookingId: string, cleaningId: string) => {
        setCookingToCleaningMap(prev => {
            const current = prev[cookingId] || [];
            if (current.includes(cleaningId)) {
                return { ...prev, [cookingId]: current.filter(c => c !== cleaningId) };
            } else {
                return { ...prev, [cookingId]: [...current, cleaningId] };
            }
        });
    };

    // Submit form
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.id || !formData.name_ar || !formData.base_price) {
            toast.error('الرجاء ملء الحقول المطلوبة');
            return;
        }

        setLoading(true);

        try {
            const payload = {
                ...formData,
                cookingOptions,
                cleaningOptions,
                cookingToCleaningMap
            };

            const isEdit = !!fish;
            const url = isEdit ? `/api/admin/fish/${fish.id}` : '/api/admin/fish';
            const method = isEdit ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.error || 'Failed to save');
            }

            toast.success(isEdit ? 'تم تحديث السمكة' : 'تم إضافة السمكة');
            onClose();
        } catch (error: any) {
            console.error('Save error:', error);
            toast.error(error.message || 'فشل في حفظ السمكة');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 z-40 transition-opacity"
                onClick={onClose}
            />

            {/* Slide-over Panel */}
            <div className="fixed inset-y-0 left-0 w-full max-w-2xl bg-card z-50 shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-left duration-300">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted">
                    <div className="flex items-center gap-3">
                        <Fish className="w-6 h-6 text-primary" />
                        <h2 className="text-xl font-bold text-foreground">
                            {fish ? 'تعديل سمكة' : 'إضافة سمكة جديدة'}
                        </h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-muted-foreground/10 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Form Content */}
                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-8">
                    {/* Basic Info Section */}
                    <section>
                        <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                            <Fish className="w-5 h-5 text-primary" />
                            المعلومات الأساسية
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1">
                                    المعرف (ID) <span className="text-destructive">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.id}
                                    onChange={(e) => setFormData({ ...formData, id: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                                    disabled={!!fish}
                                    placeholder="tilapia-large"
                                    className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1">الفئة</label>
                                <select
                                    value={formData.category}
                                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                >
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1">
                                    الاسم (عربي) <span className="text-destructive">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.name_ar}
                                    onChange={(e) => setFormData({ ...formData, name_ar: e.target.value })}
                                    placeholder="سمك بلطي"
                                    className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1">الاسم (إنجليزي)</label>
                                <input
                                    type="text"
                                    value={formData.name_en}
                                    onChange={(e) => setFormData({ ...formData, name_en: e.target.value })}
                                    placeholder="Tilapia"
                                    className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1">
                                    السعر (للكيلو) <span className="text-destructive">*</span>
                                </label>
                                <div className="relative">
                                    <DollarSign className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                                    <input
                                        type="number"
                                        value={formData.base_price}
                                        onChange={(e) => setFormData({ ...formData, base_price: parseFloat(e.target.value) || 0 })}
                                        placeholder="80"
                                        className="w-full px-4 py-2.5 pr-10 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1">الـ Badge</label>
                                <input
                                    type="text"
                                    value={formData.badge}
                                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                                    placeholder="الأكثر مبيعاً"
                                    className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary"
                                />
                            </div>
                        </div>

                        {/* Toggles */}
                        <div className="flex flex-wrap gap-4 mt-4">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={!!formData.is_popular}
                                    onChange={(e) => setFormData({ ...formData, is_popular: e.target.checked ? 1 : 0 })}
                                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                                />
                                <span className="text-sm text-foreground">شعبي</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={!!formData.allow_per_piece}
                                    onChange={(e) => setFormData({ ...formData, allow_per_piece: e.target.checked ? 1 : 0 })}
                                    className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                                />
                                <span className="text-sm text-foreground">يباع بالقطعة</span>
                            </label>
                            {formData.allow_per_piece ? (
                                <div className="flex items-center gap-2">
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formData.avg_piece_weight}
                                        onChange={(e) => setFormData({ ...formData, avg_piece_weight: parseFloat(e.target.value) || 0 })}
                                        placeholder="0.3"
                                        className="w-20 px-2 py-1 bg-muted border border-border rounded-lg text-sm"
                                    />
                                    <span className="text-sm text-muted-foreground">كجم/قطعة</span>
                                </div>
                            ) : null}
                        </div>
                    </section>

                    {/* Description Section */}
                    <section>
                        <h3 className="text-lg font-bold text-foreground mb-4">الوصف</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1">الوصف (عربي)</label>
                                <textarea
                                    value={formData.description_ar}
                                    onChange={(e) => setFormData({ ...formData, description_ar: e.target.value })}
                                    rows={2}
                                    placeholder="سمك طازج من صيد اليوم..."
                                    className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-1">الوصف (إنجليزي)</label>
                                <textarea
                                    value={formData.description_en}
                                    onChange={(e) => setFormData({ ...formData, description_en: e.target.value })}
                                    rows={2}
                                    placeholder="Fresh fish from today's catch..."
                                    className="w-full px-4 py-2.5 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                                />
                            </div>
                        </div>
                    </section>

                    {/* Main Image Section */}
                    <section>
                        <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                            <ImageIcon className="w-5 h-5 text-primary" />
                            صورة السمكة الرئيسية
                        </h3>
                        <div className="flex items-start gap-4">
                            <div className="relative w-32 h-24 rounded-xl overflow-hidden bg-muted border-2 border-dashed border-border flex items-center justify-center">
                                {formData.image ? (
                                    <img src={formData.image} alt="Fish" className="w-full h-full object-cover" />
                                ) : (
                                    <ImageIcon className="w-8 h-8 text-muted-foreground" />
                                )}
                                {uploading && (
                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                        <Loader2 className="w-6 h-6 animate-spin text-white" />
                                    </div>
                                )}
                            </div>
                            <div className="flex-1">
                                <input
                                    type="text"
                                    value={formData.image}
                                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                                    placeholder="/images/cooking/fish_main.webp"
                                    className="w-full px-4 py-2 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-sm mb-2"
                                />
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => handleFileSelect(e)}
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={uploading}
                                    className="gap-2"
                                >
                                    <Upload className="w-4 h-4" />
                                    رفع صورة (WebP)
                                </Button>
                            </div>
                        </div>
                    </section>

                    {/* Cooking Options Section */}
                    <section>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                                <ChefHat className="w-5 h-5 text-primary" />
                                طرق الطهي
                            </h3>
                            <Button type="button" variant="outline" size="sm" onClick={addCookingOption} className="gap-1">
                                <Plus className="w-4 h-4" />
                                إضافة
                            </Button>
                        </div>
                        <div className="space-y-4">
                            {cookingOptions.map((opt, index) => (
                                <div key={index} className="p-4 bg-muted rounded-xl border border-border space-y-3">
                                    <div className="flex items-start gap-3">
                                        {/* Cooking Image */}
                                        <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-background border border-border flex-shrink-0">
                                            {opt.image ? (
                                                <img src={opt.image} alt={opt.label_ar} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <ImageIcon className="w-6 h-6 text-muted-foreground" />
                                                </div>
                                            )}
                                            {uploadingCookingIndex === index && (
                                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                                                </div>
                                            )}
                                            <input
                                                type="file"
                                                id={`cooking-file-${index}`}
                                                accept="image/*"
                                                className="hidden"
                                                onChange={(e) => handleFileSelect(e, index)}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => document.getElementById(`cooking-file-${index}`)?.click()}
                                                className="absolute inset-0 bg-black/0 hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 hover:opacity-100"
                                            >
                                                <Upload className="w-4 h-4 text-white" />
                                            </button>
                                        </div>

                                        {/* Form Fields */}
                                        <div className="flex-1 grid grid-cols-2 gap-2">
                                            <input
                                                type="text"
                                                value={opt.label_ar}
                                                onChange={(e) => {
                                                    const newOpts = [...cookingOptions];
                                                    newOpts[index].label_ar = e.target.value;
                                                    setCookingOptions(newOpts);
                                                }}
                                                placeholder="مشوي ردة"
                                                className="px-3 py-2 bg-background border border-border rounded-lg text-sm"
                                            />
                                            <input
                                                type="text"
                                                value={opt.label_en || ''}
                                                onChange={(e) => {
                                                    const newOpts = [...cookingOptions];
                                                    newOpts[index].label_en = e.target.value;
                                                    setCookingOptions(newOpts);
                                                }}
                                                placeholder="Grilled Radda"
                                                className="px-3 py-2 bg-background border border-border rounded-lg text-sm"
                                            />
                                            <input
                                                type="number"
                                                value={opt.price}
                                                onChange={(e) => {
                                                    const newOpts = [...cookingOptions];
                                                    newOpts[index].price = parseFloat(e.target.value) || 0;
                                                    setCookingOptions(newOpts);
                                                }}
                                                placeholder="السعر الإضافي"
                                                className="px-3 py-2 bg-background border border-border rounded-lg text-sm"
                                            />
                                            <input
                                                type="text"
                                                value={opt.option_id}
                                                onChange={(e) => {
                                                    const newOpts = [...cookingOptions];
                                                    newOpts[index].option_id = e.target.value;
                                                    setCookingOptions(newOpts);
                                                }}
                                                placeholder="grilled-radda"
                                                className="px-3 py-2 bg-background border border-border rounded-lg text-sm text-muted-foreground"
                                            />
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => removeCookingOption(index)}
                                            className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {cookingOptions.length === 0 && (
                                <p className="text-center py-4 text-muted-foreground text-sm">لا توجد طرق طهي. أضف طريقة طهي جديدة.</p>
                            )}
                        </div>
                    </section>

                    {/* Cleaning Options Section */}
                    <section>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                                <Sparkles className="w-5 h-5 text-primary" />
                                طرق التنظيف
                            </h3>
                            <Button type="button" variant="outline" size="sm" onClick={addCleaningOption} className="gap-1">
                                <Plus className="w-4 h-4" />
                                إضافة
                            </Button>
                        </div>
                        <div className="space-y-3">
                            {cleaningOptions.map((opt, index) => (
                                <div key={index} className="flex items-center gap-3 p-3 bg-muted rounded-xl border border-border">
                                    <input
                                        type="text"
                                        value={opt.label_ar}
                                        onChange={(e) => {
                                            const newOpts = [...cleaningOptions];
                                            newOpts[index].label_ar = e.target.value;
                                            setCleaningOptions(newOpts);
                                        }}
                                        placeholder="مفتوح بطن"
                                        className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-sm"
                                    />
                                    <input
                                        type="text"
                                        value={opt.label_en || ''}
                                        onChange={(e) => {
                                            const newOpts = [...cleaningOptions];
                                            newOpts[index].label_en = e.target.value;
                                            setCleaningOptions(newOpts);
                                        }}
                                        placeholder="Open Belly"
                                        className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-sm"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeCleaningOption(index)}
                                        className="p-2 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                            {cleaningOptions.length === 0 && (
                                <p className="text-center py-4 text-muted-foreground text-sm">لا توجد طرق تنظيف. أضف طريقة تنظيف جديدة.</p>
                            )}
                        </div>
                    </section>

                    {/* Cooking-Cleaning Map Section */}
                    {cookingOptions.length > 0 && cleaningOptions.length > 0 && (
                        <section>
                            <h3 className="text-lg font-bold text-foreground mb-4">ربط طرق الطهي بالتنظيف</h3>
                            <div className="space-y-4">
                                {cookingOptions.map((cookOpt) => (
                                    <div key={cookOpt.option_id} className="p-3 bg-muted rounded-xl border border-border">
                                        <p className="font-medium text-foreground mb-2">{cookOpt.label_ar}</p>
                                        <div className="flex flex-wrap gap-2">
                                            {cleaningOptions.map(cleanOpt => (
                                                <button
                                                    key={cleanOpt.option_id}
                                                    type="button"
                                                    onClick={() => toggleCleaningForCooking(cookOpt.option_id, cleanOpt.option_id)}
                                                    className={`px-3 py-1 rounded-full text-sm transition-colors ${cookingToCleaningMap[cookOpt.option_id]?.includes(cleanOpt.option_id)
                                                            ? 'bg-primary text-primary-foreground'
                                                            : 'bg-background border border-border text-foreground hover:bg-primary/10'
                                                        }`}
                                                >
                                                    {cleanOpt.label_ar}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </form>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border bg-muted">
                    <Button type="button" variant="outline" onClick={onClose}>
                        إلغاء
                    </Button>
                    <Button
                        className="btn-gradient gap-2"
                        onClick={handleSubmit}
                        disabled={loading}
                    >
                        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                        {fish ? 'حفظ التغييرات' : 'إضافة السمكة'}
                    </Button>
                </div>
            </div>
        </>
    );
}
