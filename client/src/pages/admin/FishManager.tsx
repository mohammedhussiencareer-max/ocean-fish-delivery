import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Search, Grid, List, Fish, Eye, EyeOff, Upload, Loader2 } from 'lucide-react';
import AdminLayout from '@/components/AdminLayout';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import FishEditor from './FishEditor';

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

const categories = [
    { id: 'all', name: 'الكل', nameEn: 'All' },
    { id: 'popular', name: 'شعبية', nameEn: 'Popular' },
    { id: 'fried', name: 'قلي', nameEn: 'Fried' },
    { id: 'premium', name: 'فاخرة', nameEn: 'Premium' },
    { id: 'seafood', name: 'سي فود', nameEn: 'Seafood' },
    { id: 'special', name: 'خاصة', nameEn: 'Special' },
];

export default function FishManager() {
    const [fishList, setFishList] = useState<FishType[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [editingFish, setEditingFish] = useState<FishType | null>(null);
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [syncing, setSyncing] = useState(false);

    // Fetch fish data from API
    useEffect(() => {
        fetchFish();
    }, []);

    const fetchFish = async () => {
        try {
            setLoading(true);
            const res = await fetch('/api/admin/fish');
            if (!res.ok) throw new Error('Failed to fetch');
            const data = await res.json();
            setFishList(data);
        } catch (error) {
            console.error('Error fetching fish:', error);
            toast.error('فشل في تحميل الأسماك');
        } finally {
            setLoading(false);
        }
    };

    // Sync from fishData.ts
    const syncFromFishData = async () => {
        try {
            setSyncing(true);
            // Import fishData dynamically
            const { allFishTypes } = await import('@/data/fishData');

            const res = await fetch('/api/admin/fish/sync-from-data', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fishData: allFishTypes })
            });

            if (!res.ok) throw new Error('Sync failed');
            const data = await res.json();

            toast.success(`تمت مزامنة ${data.synced} سمكة جديدة`);
            fetchFish();
        } catch (error) {
            console.error('Sync error:', error);
            toast.error('فشل في المزامنة');
        } finally {
            setSyncing(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('هل أنت متأكد من حذف هذه السمكة؟')) return;

        try {
            const res = await fetch(`/api/admin/fish/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Delete failed');

            setFishList(fishList.filter(f => f.id !== id));
            toast.success('تم حذف السمكة');
        } catch (error) {
            toast.error('فشل في حذف السمكة');
        }
    };

    const toggleActive = async (id: string) => {
        try {
            const res = await fetch(`/api/admin/fish/${id}/toggle`, { method: 'PATCH' });
            if (!res.ok) throw new Error('Toggle failed');

            setFishList(fishList.map(f =>
                f.id === id ? { ...f, is_active: f.is_active ? 0 : 1 } : f
            ));
            toast.success('تم تحديث الحالة');
        } catch (error) {
            toast.error('فشل في تحديث الحالة');
        }
    };

    const handleEdit = (fish: FishType) => {
        setEditingFish(fish);
        setIsEditorOpen(true);
    };

    const handleAddNew = () => {
        setEditingFish(null);
        setIsEditorOpen(true);
    };

    const handleEditorClose = () => {
        setIsEditorOpen(false);
        setEditingFish(null);
        fetchFish();
    };

    const filteredFish = fishList.filter(fish => {
        const matchesSearch = fish.name_ar.includes(searchQuery) ||
            (fish.name_en?.toLowerCase().includes(searchQuery.toLowerCase()));
        const matchesCategory = selectedCategory === 'all' || fish.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <AdminLayout>
            <div className="p-6 lg:p-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                            <Fish className="w-7 h-7 text-primary" />
                            إدارة الأسماك
                        </h1>
                        <p className="text-muted-foreground">{fishList.length} نوع سمك</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Button
                            variant="outline"
                            onClick={syncFromFishData}
                            disabled={syncing}
                            className="gap-2"
                        >
                            {syncing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                            مزامنة البيانات
                        </Button>
                        <Button className="btn-gradient gap-2" onClick={handleAddNew}>
                            <Plus className="w-5 h-5" />
                            إضافة سمكة
                        </Button>
                    </div>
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
                                placeholder="ابحث عن سمكة..."
                                className="w-full py-2.5 pr-10 pl-4 bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                            />
                        </div>

                        {/* Category Filter */}
                        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
                            {categories.map(cat => (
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
                ) : fishList.length === 0 ? (
                    <div className="text-center py-20">
                        <Fish className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                        <h3 className="text-xl font-bold text-foreground mb-2">لا توجد أسماك</h3>
                        <p className="text-muted-foreground mb-4">ابدأ بإضافة أسماك أو مزامنة البيانات الموجودة</p>
                        <Button className="btn-gradient" onClick={syncFromFishData}>
                            <Upload className="w-4 h-4 ml-2" />
                            مزامنة من fishData.ts
                        </Button>
                    </div>
                ) : (
                    <>
                        {/* Grid View */}
                        {viewMode === 'grid' ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {filteredFish.map(fish => (
                                    <div
                                        key={fish.id}
                                        className={`bg-card rounded-2xl overflow-hidden shadow-sm border border-border hover:shadow-lg transition-all group ${!fish.is_active ? 'opacity-60' : ''
                                            }`}
                                    >
                                        {/* Image */}
                                        <div className="relative aspect-[4/3] bg-muted">
                                            <img
                                                src={fish.image || '/images/placeholder-fish.png'}
                                                alt={fish.name_ar}
                                                className="w-full h-full object-cover"
                                            />
                                            {fish.badge && (
                                                <span className="absolute top-3 right-3 bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded-full">
                                                    {fish.badge}
                                                </span>
                                            )}
                                            {/* Hover Actions */}
                                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                                                <Button
                                                    size="icon"
                                                    variant="secondary"
                                                    onClick={() => handleEdit(fish)}
                                                    className="rounded-full"
                                                >
                                                    <Pencil className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    size="icon"
                                                    variant="secondary"
                                                    onClick={() => toggleActive(fish.id)}
                                                    className="rounded-full"
                                                >
                                                    {fish.is_active ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                                </Button>
                                                <Button
                                                    size="icon"
                                                    variant="destructive"
                                                    onClick={() => handleDelete(fish.id)}
                                                    className="rounded-full"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Info */}
                                        <div className="p-4">
                                            <h3 className="font-bold text-foreground text-lg mb-1">{fish.name_ar}</h3>
                                            <p className="text-sm text-muted-foreground mb-2">{fish.name_en}</p>
                                            <div className="flex items-center justify-between">
                                                <span className="text-primary font-bold text-lg">{fish.base_price} جنيه/كيلو</span>
                                                <span className="text-xs bg-muted px-2 py-1 rounded-full text-muted-foreground">
                                                    {fish.cookingOptions?.length || 0} طرق طهي
                                                </span>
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
                                            <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">السمكة</th>
                                            <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">الفئة</th>
                                            <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">السعر</th>
                                            <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">طرق الطهي</th>
                                            <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">الحالة</th>
                                            <th className="text-right px-6 py-3 text-sm font-medium text-muted-foreground">إجراءات</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {filteredFish.map(fish => (
                                            <tr key={fish.id} className="hover:bg-muted/50">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <img
                                                            src={fish.image || '/images/placeholder-fish.png'}
                                                            alt={fish.name_ar}
                                                            className="w-12 h-12 rounded-xl object-cover"
                                                        />
                                                        <div>
                                                            <p className="font-medium text-foreground">{fish.name_ar}</p>
                                                            <p className="text-sm text-muted-foreground">{fish.name_en}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-sm">
                                                    {categories.find(c => c.id === fish.category)?.name || fish.category}
                                                </td>
                                                <td className="px-6 py-4 text-sm font-medium text-primary">
                                                    {fish.base_price} جنيه
                                                </td>
                                                <td className="px-6 py-4 text-sm text-muted-foreground">
                                                    {fish.cookingOptions?.length || 0}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <button
                                                        onClick={() => toggleActive(fish.id)}
                                                        className={`inline-flex px-2 py-1 text-xs font-medium rounded-full cursor-pointer ${fish.is_active
                                                                ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                                                : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                                                            }`}
                                                    >
                                                        {fish.is_active ? 'متوفر' : 'غير متوفر'}
                                                    </button>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEdit(fish)}>
                                                            <Pencil className="w-4 h-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-8 w-8 text-destructive hover:text-destructive"
                                                            onClick={() => handleDelete(fish.id)}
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

            {/* Fish Editor Slide-over */}
            <FishEditor
                isOpen={isEditorOpen}
                onClose={handleEditorClose}
                fish={editingFish}
            />
        </AdminLayout>
    );
}
