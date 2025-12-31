import { useState, useMemo } from 'react';
import { Link, useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import QuickViewModal from '@/components/QuickViewModal';
import { allFishTypes, categoryLabels, categoryLabelsEn, FishType, FishCategory } from '@/data/fishData';
import { SlidersHorizontal, ChevronDown, TrendingUp, DollarSign, Star, X, Search, ShoppingCart, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { useFish } from '@/hooks/useFish';

// Categories from fishData
const categoriesData = [
    { id: 'all', nameAr: 'الكل', nameEn: 'All', icon: '🐟' },
    { id: 'popular', nameAr: 'الأسماك الشعبية', nameEn: 'Popular Fish', icon: '⭐' },
    { id: 'fried', nameAr: 'أسماك القلي', nameEn: 'Fried Fish', icon: '🍳' },
    { id: 'premium', nameAr: 'الأسماك الفاخرة', nameEn: 'Premium Fish', icon: '👑' },
    { id: 'seafood', nameAr: 'سي فود', nameEn: 'Seafood', icon: '🦐' },
    { id: 'special', nameAr: 'أسماك خاصة', nameEn: 'Special Fish', icon: '🔥' },
];

// Sort options
const sortOptionsData = [
    { id: 'popular', labelAr: 'الأكثر مبيعاً', labelEn: 'Most Popular', icon: TrendingUp },
    { id: 'price-low', labelAr: 'السعر: من الأقل', labelEn: 'Price: Low to High', icon: DollarSign },
    { id: 'price-high', labelAr: 'السعر: من الأعلى', labelEn: 'Price: High to Low', icon: DollarSign },
];

// Price ranges
const priceRangesData = [
    { id: 'all', labelAr: 'كل الأسعار', labelEn: 'All Prices', min: 0, max: Infinity },
    { id: 'under-100', labelAr: 'أقل من 100 جنيه', labelEn: 'Under 100 EGP', min: 0, max: 100 },
    { id: '100-200', labelAr: '100 - 200 جنيه', labelEn: '100 - 200 EGP', min: 100, max: 200 },
    { id: 'over-200', labelAr: 'أكثر من 200 جنيه', labelEn: 'Over 200 EGP', min: 200, max: Infinity },
];

// Fish Card Component
function FishCard({ fish, onQuickView }: { fish: FishType; onQuickView?: (fish: FishType) => void }) {
    const { addItem, openCart } = useCart();
    const { t, i18n } = useTranslation();
    const isArabic = i18n.language === 'ar' || i18n.language?.startsWith('ar');

    const fishName = isArabic ? fish.nameAr : fish.nameEn;
    const fishCategory = isArabic ? categoryLabels[fish.category] : categoryLabelsEn[fish.category];

    const handleQuickAdd = (e: React.MouseEvent) => {
        e.preventDefault();
        addItem({
            id: fish.id.charCodeAt(0) * 1000 + fish.id.length,
            name: fishName,
            price: fish.basePrice,
            image: fish.image,
        });
        toast.success(t('product.addedToCart', { name: fishName }));
        openCart();
    };

    return (
        <Link href={`/product/${fish.id}`}>
            <motion.div
                className="group bg-card dark:bg-[#1F3240] rounded-2xl overflow-hidden border border-border hover:border-primary/50 transition-all duration-300 hover:shadow-xl cursor-pointer h-full flex flex-col"
                whileHover={{ y: -8, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring' as const, stiffness: 300, damping: 20 }}
            >
                {/* Image */}
                <div className="relative aspect-[4/3] overflow-hidden flex-shrink-0">
                    <img
                        src={fish.image}
                        alt={fishName}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        loading="lazy"
                    />
                    {/* Badge */}
                    {fish.badge && (
                        <div className="absolute top-3 right-3 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
                            {fish.badge}
                        </div>
                    )}
                    {/* Overlay on hover */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    {/* Quick View Button - appears on hover */}
                    {/* Quick View Button - Icon only on top left */}
                    <button
                        onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onQuickView?.(fish);
                        }}
                        className="absolute top-3 left-3 w-9 h-9 bg-white/90 dark:bg-[#1F3240]/90 backdrop-blur-sm text-foreground rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center hover:bg-primary hover:text-primary-foreground shadow-md transform hover:scale-110"
                        title={isArabic ? 'نظرة سريعة' : 'Quick View'}
                    >
                        <Eye className="w-4 h-4" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-4 flex flex-col flex-1">
                    {/* Category */}
                    <span className="text-xs text-primary font-medium">
                        {fishCategory}
                    </span>

                    {/* Name */}
                    <h3 className="text-lg font-bold text-foreground mt-1 mb-2 line-clamp-1">
                        {fishName}
                    </h3>

                    {/* Description */}
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                        {isArabic ? fish.description : (fish.descriptionEn || fish.description)}
                    </p>

                    {/* Cooking Options Count */}
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                        <span className="bg-muted dark:bg-[#283639] px-2 py-1 rounded-full">
                            {fish.cookingOptions.length} {isArabic ? 'طرق طهي' : 'cooking methods'}
                        </span>
                        <span className="bg-muted dark:bg-[#283639] px-2 py-1 rounded-full">
                            {fish.cleaningOptions.length} {isArabic ? 'خيارات تنظيف' : 'cleaning options'}
                        </span>
                    </div>

                    {/* Price & Action - pushed to bottom */}
                    <div className="flex items-center justify-between pt-3 border-t border-border mt-auto">
                        <div>
                            <span className="text-lg font-bold text-primary">
                                {fish.basePrice}
                            </span>
                            <span className="text-sm text-muted-foreground mr-1">{isArabic ? 'جنيه/كيلو' : 'EGP/kg'}</span>
                        </div>
                        <Button
                            size="sm"
                            className="gap-1.5 text-xs sm:text-sm px-2.5 sm:px-3 h-8 sm:h-9"
                            onClick={handleQuickAdd}
                        >
                            <ShoppingCart className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                            <span>{isArabic ? 'أضف' : 'Add'}</span>
                        </Button>
                    </div>
                </div>
            </motion.div>
        </Link>
    );
}

export default function Menu() {
    const { t, i18n } = useTranslation();
    const isArabic = i18n.language === 'ar' || i18n.language?.startsWith('ar');
    const { addItem } = useCart();
    const [, setLocation] = useLocation();

    // Use dynamic fish data
    const { fishTypes, loading } = useFish();

    const [selectedCategory, setSelectedCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState('popular');
    const [priceRange, setPriceRange] = useState('all');
    const [showFilters, setShowFilters] = useState(false);
    const [quickViewFish, setQuickViewFish] = useState<FishType | null>(null);

    // Derived data based on language (using the data constants defined above)
    const categories = categoriesData.map(c => ({
        ...c,
        name: isArabic ? c.nameAr : c.nameEn
    }));
    const sortOptions = sortOptionsData.map(o => ({
        ...o,
        label: isArabic ? o.labelAr : o.labelEn
    }));
    const priceRanges = priceRangesData.map(p => ({
        ...p,
        label: isArabic ? p.labelAr : p.labelEn
    }));

    const filteredFish = useMemo(() => {
        const selectedPriceRange = priceRanges.find(p => p.id === priceRange) || priceRanges[0];

        let result = fishTypes.filter((fish) => {
            // Category filter
            const matchesCategory =
                selectedCategory === 'all' || fish.category === selectedCategory;

            // Search filter
            const searchLower = searchQuery.toLowerCase();
            const matchesName = (isArabic ? fish.nameAr : fish.nameEn).toLowerCase().includes(searchLower);
            const matchesDesc = (isArabic ? fish.description : (fish.descriptionEn || '')).toLowerCase().includes(searchLower);

            // Search in cooking methods
            const matchesCooking = fish.cookingOptions.some(opt =>
                (isArabic ? opt.label : (opt.labelEn || '')).toLowerCase().includes(searchLower)
            );

            const matchesSearch = searchQuery === '' || matchesName || matchesDesc || matchesCooking;

            // Price filter
            const matchesPrice =
                fish.basePrice >= selectedPriceRange.min && fish.basePrice < selectedPriceRange.max;

            return matchesCategory && matchesSearch && matchesPrice;
        });

        // Sort
        switch (sortBy) {
            case 'popular':
                result = result.sort((a, b) => (b.popular ? 1 : 0) - (a.popular ? 1 : 0));
                break;
            case 'price-low':
                result = result.sort((a, b) => a.basePrice - b.basePrice);
                break;
            case 'price-high':
                result = result.sort((a, b) => b.basePrice - a.basePrice);
                break;
        }

        return result;
    }, [fishTypes, selectedCategory, searchQuery, sortBy, priceRange, priceRanges, isArabic]);

    const activeFiltersCount = [
        selectedCategory !== 'all',
        priceRange !== 'all',
        sortBy !== 'popular'
    ].filter(Boolean).length;

    const clearFilters = () => {
        setSelectedCategory('all');
        setPriceRange('all');
        setSortBy('popular');
        setSearchQuery('');
    };

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Header />

            <main className="flex-1">
                {/* Hero Section */}
                <section className="bg-background py-12 md:py-16">
                    <div className={`max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 ${isArabic ? 'text-right' : 'text-left'}`}>
                        <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-foreground mb-4">
                            {isArabic ? 'قائمة الأسماك الطازة 🐟' : 'Fresh Fish Menu 🐟'}
                        </h1>
                        <p className="text-muted-foreground text-lg max-w-xl leading-relaxed mb-6">
                            {isArabic
                                ? <span>اختار من <span className="text-primary font-bold">{fishTypes.length}</span> نوع سمك طازة. حدد طريقة الطهي والتنظيف اللي تناسبك!</span>
                                : <span>Choose from <span className="text-primary font-bold">{fishTypes.length}</span> fresh fish types. Select your cooking and cleaning method!</span>
                            }
                        </p>

                        {/* Smart Search Box */}
                        <div className="max-w-xl">
                            <div className="relative">
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder={isArabic ? 'ابحث عن نوع السمك أو طريقة الطهي...' : 'Search for fish type or cooking method...'}
                                    className="w-full h-12 px-4 pr-12 bg-muted dark:bg-[#1F3240] border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-primary focus:outline-none text-right"
                                />
                                <Search className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                            </div>
                            {/* Search Suggestions */}
                            <div className="flex flex-wrap gap-2 mt-3">
                                <span className="text-xs text-muted-foreground">اقتراحات:</span>
                                {['بلطي', 'جمبري', 'قاروص', 'مشوي', 'سنجاري'].map((suggestion) => (
                                    <button
                                        key={suggestion}
                                        onClick={() => setSearchQuery(suggestion)}
                                        className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full hover:bg-primary/20 transition-colors"
                                    >
                                        {suggestion}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Filters Section - Only sticky on desktop */}
                <section className="bg-background/95 backdrop-blur-md pb-6 md:sticky md:top-16 z-30 border-b border-border/50">
                    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
                        {/* Filter Bar */}
                        <div className="flex flex-col gap-4 mb-6">
                            {/* Category Tabs - Horizontal scroll on mobile */}
                            <div className="overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0 no-scrollbar">
                                <div className="flex gap-2 min-w-max md:flex-wrap md:min-w-0">
                                    {categories.map((category) => (
                                        <button
                                            key={category.id}
                                            onClick={() => setSelectedCategory(category.id)}
                                            className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 whitespace-nowrap border ${selectedCategory === category.id
                                                ? 'bg-primary text-primary-foreground shadow-lg border-primary scale-105'
                                                : 'bg-card dark:bg-[#1F3240] text-foreground hover:bg-primary/10 hover:border-primary/50 border-border'
                                                }`}
                                        >
                                            <span className="text-base">{category.icon}</span>
                                            <span>{category.name}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Sort & Filter Row */}
                            <div className="flex items-center justify-between">
                                {/* Sort Dropdown */}
                                <div className="relative">
                                    <button
                                        onClick={() => setShowFilters(!showFilters)}
                                        className="flex items-center gap-2 px-4 py-2 bg-muted dark:bg-[#1F3240] rounded-lg text-sm font-medium hover:bg-muted/80 transition-colors"
                                    >
                                        <SlidersHorizontal className="w-4 h-4" />
                                        {isArabic ? 'فلترة' : 'Filter'}
                                        {activeFiltersCount > 0 && (
                                            <span className="bg-primary text-primary-foreground text-xs px-1.5 py-0.5 rounded-full">
                                                {activeFiltersCount}
                                            </span>
                                        )}
                                        <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                                    </button>
                                </div>

                                {/* Clear Filters */}
                                {activeFiltersCount > 0 && (
                                    <button
                                        onClick={clearFilters}
                                        className="flex items-center gap-1 px-3 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                                    >
                                        <X className="w-4 h-4" />
                                        {isArabic ? 'مسح الفلاتر' : 'Clear Filters'}
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Expanded Filters Panel */}
                        {showFilters && (
                            <div className="bg-card dark:bg-[#1F3240] rounded-xl p-6 mb-6 border border-border animate-in slide-in-from-top-2 duration-200">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Sort By */}
                                    <div>
                                        <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                                            <TrendingUp className="w-4 h-4 text-primary" />
                                            {isArabic ? 'ترتيب حسب' : 'Sort By'}
                                        </h3>
                                        <div className="grid grid-cols-3 gap-2">
                                            {sortOptions.map((option) => {
                                                const Icon = option.icon;
                                                return (
                                                    <button
                                                        key={option.id}
                                                        onClick={() => setSortBy(option.id)}
                                                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${sortBy === option.id
                                                            ? 'bg-primary text-primary-foreground'
                                                            : 'bg-muted dark:bg-[#283639] text-foreground hover:bg-primary/20'
                                                            }`}
                                                    >
                                                        <Icon className="w-4 h-4" />
                                                        {option.label}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Price Range */}
                                    <div>
                                        <h3 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2">
                                            <DollarSign className="w-4 h-4 text-primary" />
                                            {isArabic ? 'نطاق السعر' : 'Price Range'}
                                        </h3>
                                        <div className="grid grid-cols-2 gap-2">
                                            {priceRanges.map((range) => (
                                                <button
                                                    key={range.id}
                                                    onClick={() => setPriceRange(range.id)}
                                                    className={`px-3 py-2 rounded-lg text-sm transition-all ${priceRange === range.id
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'bg-muted dark:bg-[#283639] text-foreground hover:bg-primary/20'
                                                        }`}
                                                >
                                                    {range.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Results Count */}
                        <div className="text-sm text-muted-foreground mb-4">
                            {isArabic
                                ? <span>عرض {filteredFish.length} نوع سمك</span>
                                : <span>Showing {filteredFish.length} fish types</span>
                            }
                            {selectedCategory !== 'all' && (
                                <span> {isArabic ? 'في' : 'in'} "{categories.find(c => c.id === selectedCategory)?.name}"</span>
                            )}
                        </div>
                    </div>
                </section>

                {/* Products Grid */}
                <section className="py-4 bg-background">
                    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
                        {filteredFish.length > 0 ? (
                            <motion.div
                                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                                initial="hidden"
                                animate="visible"
                                variants={{
                                    hidden: { opacity: 0 },
                                    visible: {
                                        opacity: 1,
                                        transition: {
                                            staggerChildren: 0.06,
                                        },
                                    },
                                }}
                                key={selectedCategory + sortBy + priceRange}
                            >
                                <AnimatePresence mode="popLayout">
                                    {filteredFish.map((fish, index) => (
                                        <motion.div
                                            key={fish.id}
                                            variants={{
                                                hidden: { opacity: 0, y: 30, scale: 0.95 },
                                                visible: {
                                                    opacity: 1,
                                                    y: 0,
                                                    scale: 1,
                                                    transition: {
                                                        duration: 0.4,
                                                        ease: [0.25, 0.1, 0.25, 1] as const,
                                                    }
                                                },
                                            }}
                                            exit={{ opacity: 0, scale: 0.9 }}
                                            layout
                                        >
                                            <FishCard fish={fish} onQuickView={setQuickViewFish} />
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </motion.div>
                        ) : (
                            <motion.div
                                className="text-center py-16"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5 }}
                            >
                                {/* Illustration */}
                                <div className="text-8xl mb-6">🎣</div>
                                <h3 className="text-2xl font-bold text-foreground mb-3">
                                    {isArabic ? 'مفيش نتائج!' : 'No Results Found!'}
                                </h3>
                                <p className="text-lg text-muted-foreground mb-6 max-w-md mx-auto">
                                    {isArabic
                                        ? 'جرّب البحث بكلمات تانية أو شوف الأسماك المميزة تحت 👇'
                                        : 'Try different search terms or check out our featured fish below 👇'}
                                </p>
                                <Button
                                    onClick={clearFilters}
                                    variant="outline"
                                    className="mb-12"
                                >
                                    <X className="w-4 h-4 mr-2" />
                                    {isArabic ? 'مسح الفلاتر والعودة' : 'Clear Filters & Go Back'}
                                </Button>

                                {/* Recommendations */}
                                <div className="border-t border-border pt-12">
                                    <h4 className="text-xl font-bold text-foreground mb-6">
                                        {isArabic ? '🌟 جرّب الأسماك المميزة' : '🌟 Try Our Popular Fish'}
                                    </h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
                                        {allFishTypes.filter(f => f.popular).slice(0, 4).map((fish) => (
                                            <Link key={fish.id} href={`/product/${fish.id}`}>
                                                <div className="bg-card dark:bg-[#1F3240] rounded-xl overflow-hidden border border-border hover:border-primary/50 transition-all group cursor-pointer">
                                                    <div className="aspect-video overflow-hidden">
                                                        <img
                                                            src={fish.image}
                                                            alt={isArabic ? fish.nameAr : fish.nameEn}
                                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                                        />
                                                    </div>
                                                    <div className="p-3">
                                                        <h5 className="font-bold text-foreground text-sm truncate">
                                                            {isArabic ? fish.nameAr : fish.nameEn}
                                                        </h5>
                                                        <p className="text-primary font-bold text-sm">
                                                            {fish.basePrice} {isArabic ? 'جنيه' : 'EGP'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </div>
                </section>
            </main>

            <Footer />

            {/* Quick View Modal */}
            <QuickViewModal
                fish={quickViewFish}
                isOpen={!!quickViewFish}
                onClose={() => setQuickViewFish(null)}
            />
        </div>
    );
}
