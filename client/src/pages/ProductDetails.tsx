import { useState, useMemo, useEffect } from 'react';
import { useRoute } from 'wouter';
import { useTranslation } from 'react-i18next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { ProductSEO } from '@/components/SEO';
import ImageZoom from '@/components/ImageZoom';
import { products, Product } from '@/data/products';
import { getAllowedCleaningOptions, FishType, CookingOption, CleaningOption } from '@/data/fishData';
import { useFish } from '@/hooks/useFish';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';
import {
    Heart,
    Star,
    Ship,
    ChefHat,
    Share2,
    Plus,
    Minus,
    ShoppingBasket,
    ChevronDown,
    ShieldCheck,
    Play,
    Scale,
    Utensils,
    Flame,
    Sparkles,
    Check,
    Fish,
} from 'lucide-react';

// ... (keep constants weightOptionsData etc. unchanged)

// Map product IDs to fish type IDs
const productToFishMap: Record<number, string> = {
    1: 'tilapia-large',    // بلطي طازة
    2: 'qarous',           // قاروص طازة
    3: 'denis',            // دنيس طازة
    4: 'tilapia-large',    // سمك مشوي
    5: 'shrimp',           // جمبري مشوي
    6: 'tilapia-medium',   // سمك مقلي
    7: 'calamari',         // كاليماري
    8: 'shrimp',           // طبق السي فود
    9: 'shrimp',           // جمبري بالكريمة
    10: 'shrimp',          // طاجن سي فود
    11: 'bouri',           // صيادية سمك
    12: 'shrimp',          // فتة جمبري
};

// --- Reconstructed Data Constants ---

const weightOptionsData = [
    { id: '0.25', labelEn: '0.25 Kg', labelAr: 'ربع كيلو', multiplier: 0.25 },
    { id: '0.5', labelEn: '0.5 Kg', labelAr: 'نصف كيلو', multiplier: 0.5 },
    { id: '1.0', labelEn: '1 Kg', labelAr: 'كيلو', multiplier: 1.0 },
    { id: 'custom', labelEn: 'Custom', labelAr: 'وزن مخصص', multiplier: 1.0 },
];

const extrasOptionsData = [
    { id: 'rice', labelEn: 'Sayadia Rice', labelAr: 'أرز صيادية', price: 20 },
    { id: 'salad', labelEn: 'Green Salad', labelAr: 'سلطة خضراء', price: 10 },
    { id: 'tahini', labelEn: 'Tahini', labelAr: 'طحينة', price: 5 },
    { id: 'bread', labelEn: 'Baladi Bread', labelAr: 'عيش بلدي', price: 5 },
];

const crossSellItemsData = [
    { id: 'soup', nameEn: 'Seafood Soup', nameAr: 'شوربة سي فوود', price: 120, image: '/images/generated/shrimp_soup.webp' },
    { id: 'can', nameEn: 'Soft Drink', nameAr: 'مشروب غازي', price: 15, image: '/images/generated/cola.webp' },
];

// --- End Constants ---

const dummyFish: FishType = {
    id: 'dummy',
    nameAr: '',
    nameEn: '',
    category: 'popular',
    description: '',
    basePrice: 0,
    image: '',
    cookingOptions: [{ id: 'dummy', label: '', price: 0 }],
    cleaningOptions: [],
    cookingToCleaningMap: {},
};

export default function ProductDetails() {
    const [, params] = useRoute('/product/:id');
    const paramId = params?.id || '';
    const { i18n } = useTranslation();
    const isArabic = i18n.language === 'ar';

    // Dynamic fish data
    const { getFishById, fishTypes, loading } = useFish();

    // Derive bilingual data
    const weightOptions = useMemo(() =>
        weightOptionsData.map(w => ({ ...w, label: isArabic ? w.labelAr : w.labelEn })), [isArabic]);
    const extrasOptions = useMemo(() =>
        extrasOptionsData.map(e => ({ ...e, label: isArabic ? e.labelAr : e.labelEn })), [isArabic]);
    const crossSellItems = useMemo(() =>
        crossSellItemsData.map(c => ({ ...c, name: isArabic ? c.nameAr : c.nameEn })), [isArabic]);

    // Show loading state while fetching fish data (Moved to end to prevent hook violations)


    // Try to find fish by ID first (for new fish-based URLs like /product/morgan)
    let fishType = getFishById(paramId);
    let product: Product;

    if (fishType) {
        // Found fish by ID, create a pseudo-product for display
        product = {
            id: 0,
            name: isArabic ? fishType.nameAr : (fishType.nameEn || fishType.nameAr),
            description: fishType.description,
            price: fishType.basePrice,
            image: fishType.image,
            category: fishType.category as 'fresh' | 'grilled' | 'fried' | 'seafood' | 'sides',
            rating: 4.8,
            reviews: 120,
            badge: fishType.badge,
            inStock: true,
        };
    } else {
        // Fallback to legacy product ID lookup
        const productId = parseInt(paramId) || 1;
        product = products.find((p) => p.id === productId) || products[0];

        // Get fish type for this legacy product
        const fishTypeId = productToFishMap[productId] || 'tilapia-large';
        fishType = getFishById(fishTypeId) || fishTypes[0] || dummyFish;
    }

    // Customization state - now using fishType-specific options
    const [selectedWeight, setSelectedWeight] = useState(weightOptions[2]); // Default: 1kg
    const [customWeight, setCustomWeight] = useState(1); // For custom weight input (min 0.25)
    const [isPerPieceMode, setIsPerPieceMode] = useState(false); // Toggle for per-piece ordering
    const [pieceCount, setPieceCount] = useState(1); // Number of pieces when ordering by piece
    const [selectedCooking, setSelectedCooking] = useState<CookingOption>(fishType.cookingOptions[0]);
    const [selectedCleaning, setSelectedCleaning] = useState<CleaningOption | null>(null);
    const [selectedExtras, setSelectedExtras] = useState<typeof extrasOptions>([]);
    const [selectedCrossSell, setSelectedCrossSell] = useState<typeof crossSellItems>([]);

    const [quantity, setQuantity] = useState(1);
    const [selectedImage, setSelectedImage] = useState(0);
    const [openAccordion, setOpenAccordion] = useState<string | null>('description');

    const { addItem } = useCart();

    // Get allowed cleaning options based on selected cooking method
    const allowedCleaningOptions = useMemo(() => {
        return getAllowedCleaningOptions(fishType, selectedCooking.id);
    }, [fishType, selectedCooking]);

    // Auto-select first cleaning option when cooking changes
    useEffect(() => {
        if (allowedCleaningOptions.length > 0) {
            setSelectedCleaning(allowedCleaningOptions[0]);
        } else {
            setSelectedCleaning(null);
        }
    }, [allowedCleaningOptions]);

    // Reset cooking when fish type changes
    useEffect(() => {
        setSelectedCooking(fishType.cookingOptions[0]);
        setSelectedImage(0);
    }, [fishType]);


    // Calculate total price
    const totalPrice = useMemo(() => {
        let weightMultiplier: number;

        if (isPerPieceMode && fishType.allowPerPiece) {
            // Per-piece mode: pieceCount * avgPieceWeight
            weightMultiplier = pieceCount * (fishType.avgPieceWeight || 0.3);
        } else if (selectedWeight.id === 'custom') {
            // Custom weight input
            weightMultiplier = Math.max(0.25, customWeight);  // Minimum 0.25kg
        } else {
            // Preset weight option
            weightMultiplier = selectedWeight.multiplier;
        }

        const basePrice = (fishType?.basePrice || product.price) * weightMultiplier;
        const cookingPrice = selectedCooking.price;
        const extrasPrice = selectedExtras.reduce((sum, extra) => sum + extra.price, 0);
        const crossSellPrice = selectedCrossSell.reduce((sum, item) => sum + item.price, 0);
        return (basePrice + cookingPrice + extrasPrice) * quantity + crossSellPrice;
    }, [fishType, product.price, selectedWeight, customWeight, isPerPieceMode, pieceCount, selectedCooking, selectedExtras, selectedCrossSell, quantity]);

    // Get related products (same category, different product)
    const relatedProducts = products
        .filter((p) => p.category === product.category && p.id !== product.id)
        .slice(0, 4);

    // Derive images and labels from fishType cooking options
    const images = useMemo(() => {
        // Get unique images from cooking options (avoid duplicates)
        const cookingImages = fishType.cookingOptions
            .filter(opt => opt.image)
            .map(opt => opt.image!)
        const uniqueImages = Array.from(new Set(cookingImages));
        // If no cooking images, fallback to product image
        if (uniqueImages.length === 0) return [product.image];
        return uniqueImages;
    }, [fishType, product.image]);

    const imageLabels = useMemo(() => {
        // Get labels for each unique image
        const cookingImages = fishType.cookingOptions
            .filter(opt => opt.image)
        const uniqueImages = Array.from(new Set(cookingImages.map(opt => opt.image)));
        return uniqueImages.map(img => {
            const opt = cookingImages.find(o => o.image === img);
            return opt ? (isArabic ? opt.label : (opt.labelEn || opt.label)) : '';
        });
    }, [fishType, isArabic]);

    // Update main image when cooking method changes
    useEffect(() => {
        if (selectedCooking.image) {
            const imageIndex = images.findIndex(img => img === selectedCooking.image);
            if (imageIndex !== -1) {
                setSelectedImage(imageIndex);
            }
        }
    }, [selectedCooking, images]);

    const toggleExtra = (extra: typeof extrasOptions[0]) => {
        setSelectedExtras((prev) =>
            prev.find((e) => e.id === extra.id)
                ? prev.filter((e) => e.id !== extra.id)
                : [...prev, extra]
        );
    };

    const toggleCrossSell = (item: typeof crossSellItems[0]) => {
        setSelectedCrossSell((prev) =>
            prev.find((i) => i.id === item.id)
                ? prev.filter((i) => i.id !== item.id)
                : [...prev, item]
        );
    };

    const handleAddToCart = () => {
        // Add main product with customization
        const cleaningLabel = selectedCleaning?.label || 'تنظيف عادي';
        const customizationText = `${selectedWeight.label} - ${cleaningLabel} - ${selectedCooking.label}`;
        addItem({
            id: product.id,
            name: `${product.name} (${customizationText})`,
            price: totalPrice - selectedCrossSell.reduce((sum, item) => sum + item.price, 0),
            image: product.image,
        });

        // Add cross-sell items separately
        selectedCrossSell.forEach((item) => {
            addItem({
                id: item.id,
                name: item.name,
                price: item.price,
                image: item.image,
            });
        });

        toast.success(isArabic ? `تم إضافة ${product.name} للصندوق بنجاح! 🐟` : `${product.name} added to cart! 🐟`);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col bg-background">
                <Header />
                <div className="flex-1 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-4">
                        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-muted-foreground">Loading fresh fish...</p>
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <ProductSEO product={product} />
            <Header />

            <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Breadcrumbs */}
                <nav className="flex flex-wrap gap-2 pb-6 text-sm">
                    <a href="/" className="text-muted-foreground hover:text-primary transition-colors">
                        {isArabic ? 'الرئيسية' : 'Home'}
                    </a>
                    <span className="text-muted-foreground">/</span>
                    <a href="/menu" className="text-muted-foreground hover:text-primary transition-colors">
                        {isArabic ? 'المنتجات' : 'Products'}
                    </a>
                    <span className="text-muted-foreground">/</span>
                    <span className="text-foreground font-medium">{product.name}</span>
                </nav>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    {/* Product Gallery */}
                    <div className="lg:col-span-7 flex flex-col gap-4">
                        {/* Main Image with Zoom */}
                        <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden group bg-muted dark:bg-[#1F3240] shadow-xl">
                            <ImageZoom
                                src={images[selectedImage]}
                                alt={product.name}
                                className="w-full h-full"
                                objectFit="contain"
                            />
                            {product.badge && (
                                <div className="absolute top-4 right-4 z-10">
                                    <span className="inline-flex items-center gap-1 bg-primary text-primary-foreground text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                                        {product.badge}
                                    </span>
                                </div>
                            )}
                            {/* Image label */}
                            <div className="absolute bottom-4 right-4 bg-black/60 text-white text-sm px-3 py-1 rounded-lg backdrop-blur-sm">
                                {imageLabels[selectedImage]}
                            </div>
                        </div>

                        {/* Thumbnail Images */}
                        <div className="grid grid-cols-4 gap-4">
                            {images.map((img, index) => (
                                <button
                                    key={index}
                                    onClick={() => setSelectedImage(index)}
                                    className={`aspect-square rounded-xl overflow-hidden cursor-pointer border-2 transition-all relative ${selectedImage === index
                                        ? 'border-primary'
                                        : 'border-transparent hover:border-muted-foreground'
                                        }`}
                                >
                                    <img
                                        src={img}
                                        alt={`${product.name} ${imageLabels[index]}`}
                                        className={`w-full h-full object-cover ${selectedImage !== index ? 'opacity-70 hover:opacity-100' : ''
                                            }`}
                                    />
                                    <span className="absolute bottom-1 right-1 bg-black/60 text-white text-[10px] px-2 py-0.5 rounded">
                                        {imageLabels[index]}
                                    </span>
                                </button>
                            ))}
                            {/* Video placeholder */}
                            <button className="aspect-square rounded-xl overflow-hidden cursor-pointer bg-muted dark:bg-[#1F3240] flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors">
                                <Play className="w-8 h-8" />
                            </button>
                        </div>
                    </div>

                    {/* Product Info & Customization */}
                    <div className="lg:col-span-5 flex flex-col gap-6">
                        <div>
                            {/* Title & Favorite */}
                            <div className="flex justify-between items-start mb-2">
                                <h1 className="text-3xl sm:text-4xl font-black text-foreground leading-tight">
                                    {product.name}
                                </h1>
                                <button className="text-muted-foreground hover:text-red-500 transition-colors p-2">
                                    <Heart className="w-6 h-6" />
                                </button>
                            </div>

                            {/* Rating */}
                            <div className="flex items-center gap-4 mb-4">
                                <div className="flex items-center gap-1 text-yellow-400">
                                    {[...Array(5)].map((_, i) => (
                                        <Star
                                            key={i}
                                            className={`w-4 h-4 ${i < Math.floor(product.rating)
                                                ? 'fill-yellow-400'
                                                : 'fill-muted-foreground/30'
                                                }`}
                                        />
                                    ))}
                                </div>
                                <span className="text-sm text-muted-foreground">
                                    ({product.reviews} {isArabic ? 'تقييم' : 'reviews'})
                                </span>
                                <span className="w-1 h-1 rounded-full bg-muted-foreground"></span>
                                <span className="text-sm text-primary font-medium">{isArabic ? 'صيد اليوم' : "Today's Catch"}</span>
                            </div>

                            {/* Base Price */}
                            <p className="text-xl text-muted-foreground">
                                {isArabic ? 'سعر الكيلو:' : 'Price per Kg:'} <span className="text-primary font-bold">{product.price} {isArabic ? 'جنيه' : 'EGP'}</span>
                            </p>
                        </div>

                        <div className="h-px w-full bg-border"></div>

                        {/* ========== CUSTOMIZATION WIZARD ========== */}
                        <div className="space-y-6">
                            {/* Weight Selection */}
                            <div>
                                <div className="flex items-center gap-2 mb-3">
                                    <Scale className="w-5 h-5 text-primary" />
                                    <h3 className="font-bold text-foreground">{isArabic ? 'اختر الوزن' : 'Select Weight'}</h3>
                                </div>

                                {/* Per-Piece Toggle (only for applicable fish) */}
                                {fishType.allowPerPiece && (
                                    <div className="mb-4">
                                        <button
                                            onClick={() => setIsPerPieceMode(!isPerPieceMode)}
                                            className={`w-full py-3 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 ${isPerPieceMode
                                                ? 'bg-primary text-primary-foreground'
                                                : 'bg-muted dark:bg-[#283639] text-foreground hover:bg-primary/20'
                                                }`}
                                        >
                                            <Fish className="w-4 h-4" />
                                            {isArabic ? 'طلب بالقطعة' : 'Order by Piece'}
                                            {fishType.avgPieceWeight && (
                                                <span className="text-xs opacity-70">
                                                    (≈ {fishType.avgPieceWeight * 1000}{isArabic ? 'جم' : 'g'})
                                                </span>
                                            )}
                                        </button>
                                    </div>
                                )}

                                {/* Per-Piece Count Selector */}
                                {isPerPieceMode && fishType.allowPerPiece ? (
                                    <div className="flex items-center justify-center gap-4 py-3 bg-muted dark:bg-[#283639] rounded-xl">
                                        <button
                                            onClick={() => setPieceCount(Math.max(1, pieceCount - 1))}
                                            className="w-10 h-10 rounded-full bg-primary/20 text-primary hover:bg-primary hover:text-primary-foreground transition-colors flex items-center justify-center"
                                        >
                                            <Minus className="w-5 h-5" />
                                        </button>
                                        <div className="text-center">
                                            <span className="text-2xl font-bold text-foreground">{pieceCount}</span>
                                            <span className="text-sm text-muted-foreground mx-2">{isArabic ? 'سمكة' : 'fish'}</span>
                                        </div>
                                        <button
                                            onClick={() => setPieceCount(pieceCount + 1)}
                                            className="w-10 h-10 rounded-full bg-primary/20 text-primary hover:bg-primary hover:text-primary-foreground transition-colors flex items-center justify-center"
                                        >
                                            <Plus className="w-5 h-5" />
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        {/* Preset Weight Options */}
                                        <div className="grid grid-cols-4 gap-2 mb-3">
                                            {weightOptions.filter(opt => opt.id !== 'custom').map((option) => (
                                                <button
                                                    key={option.id}
                                                    onClick={() => {
                                                        setSelectedWeight(option);
                                                        setIsPerPieceMode(false);
                                                    }}
                                                    className={`py-3 rounded-xl text-sm font-medium transition-all ${selectedWeight.id === option.id && !isPerPieceMode
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'bg-muted dark:bg-[#283639] text-foreground hover:bg-primary/20'
                                                        }`}
                                                >
                                                    {option.label}
                                                </button>
                                            ))}
                                        </div>

                                        {/* Custom Weight Input */}
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => {
                                                    const customOpt = weightOptions.find(opt => opt.id === 'custom');
                                                    if (customOpt) setSelectedWeight(customOpt);
                                                    setIsPerPieceMode(false);
                                                }}
                                                className={`flex-1 py-3 px-4 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-2 ${selectedWeight.id === 'custom'
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-muted dark:bg-[#283639] text-foreground hover:bg-primary/20'
                                                    }`}
                                            >
                                                {isArabic ? 'وزن مخصص' : 'Custom Weight'}
                                            </button>
                                            {selectedWeight.id === 'custom' && (
                                                <div className="flex items-center gap-2 bg-muted dark:bg-[#283639] rounded-xl px-3 py-2">
                                                    <input
                                                        type="number"
                                                        min="0.25"
                                                        step="0.25"
                                                        value={customWeight}
                                                        onChange={(e) => setCustomWeight(Math.max(0.25, parseFloat(e.target.value) || 0.25))}
                                                        className="w-20 bg-transparent text-foreground text-center font-bold text-lg outline-none"
                                                    />
                                                    <span className="text-muted-foreground text-sm">{isArabic ? 'كجم' : 'kg'}</span>
                                                </div>
                                            )}
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-2 text-center">
                                            {isArabic ? 'الحد الأدنى: ربع كيلو (0.25)' : 'Minimum: 0.25 kg'}
                                        </p>
                                    </>
                                )}
                            </div>

                            {/* Cleaning Method */}
                            <div>
                                <div className="flex items-center gap-2 mb-3">
                                    <Sparkles className="w-5 h-5 text-primary" />
                                    <h3 className="font-bold text-foreground">{isArabic ? 'طريقة التنظيف' : 'Cleaning Method'}</h3>
                                    <span className="text-xs text-muted-foreground">{isArabic ? '(حسب طريقة الطهي)' : '(based on cooking)'}</span>
                                </div>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                    {allowedCleaningOptions.map((option: CleaningOption) => (
                                        <button
                                            key={option.id}
                                            onClick={() => setSelectedCleaning(option)}
                                            className={`py-3 rounded-xl text-sm font-medium transition-all ${selectedCleaning?.id === option.id
                                                ? 'bg-primary text-primary-foreground'
                                                : 'bg-muted dark:bg-[#283639] text-foreground hover:bg-primary/20'
                                                }`}
                                        >
                                            {option.label}
                                        </button>
                                    ))}
                                </div>
                                {allowedCleaningOptions.length === 0 && (
                                    <p className="text-sm text-muted-foreground mt-2">{isArabic ? 'اختر طريقة الطهي أولاً' : 'Select cooking method first'}</p>
                                )}
                            </div>

                            {/* Cooking Method */}
                            <div>
                                <div className="flex items-center gap-2 mb-3">
                                    <Flame className="w-5 h-5 text-primary" />
                                    <h3 className="font-bold text-foreground">{isArabic ? 'طريقة الطهي' : 'Cooking Method'}</h3>
                                    <span className="text-xs text-primary bg-primary/10 px-2 py-0.5 rounded-full">{fishType.cookingOptions.length} {isArabic ? 'خيارات' : 'options'}</span>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    {fishType.cookingOptions.map((option: CookingOption) => (
                                        <button
                                            key={option.id}
                                            onClick={() => setSelectedCooking(option)}
                                            className={`py-3 px-4 rounded-xl text-sm font-medium transition-all flex items-center justify-between ${selectedCooking.id === option.id
                                                ? 'bg-primary text-primary-foreground'
                                                : 'bg-muted dark:bg-[#283639] text-foreground hover:bg-primary/20'
                                                }`}
                                        >
                                            <span>{option.label}</span>
                                            {option.price > 0 && (
                                                <span className={`text-xs px-1.5 py-0.5 rounded text-center min-w-[3rem] ${selectedCooking.id === option.id ? 'bg-white/20' : 'bg-background/50'}`}>
                                                    +{option.price}
                                                </span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Extras */}
                            <div>
                                <div className="flex items-center gap-2 mb-3">
                                    <Utensils className="w-5 h-5 text-primary" />
                                    <h3 className="font-bold text-foreground">{isArabic ? 'إضافات' : 'Extras'}</h3>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    {extrasOptions.map((option) => {
                                        const isSelected = selectedExtras.find((e) => e.id === option.id);
                                        return (
                                            <button
                                                key={option.id}
                                                onClick={() => toggleExtra(option)}
                                                className={`py-3 px-4 rounded-xl text-sm font-medium transition-all flex items-center justify-between ${isSelected
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-muted dark:bg-[#283639] text-foreground hover:bg-primary/20'
                                                    }`}
                                            >
                                                <span className="flex items-center gap-2">
                                                    {isSelected && <Check className="w-4 h-4" />}
                                                    {option.label}
                                                </span>
                                                <span className="text-xs opacity-80">+{option.price} ج</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="h-px w-full bg-border"></div>

                        {/* ========== CROSS-SELL SUGGESTIONS ========== */}
                        <div>
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <ChefHat className="w-5 h-5 text-primary" />
                                    <h3 className="font-bold text-foreground">{isArabic ? 'يُفضل مع هذا الطبق' : 'Goes Well With'}</h3>
                                </div>
                                <a href="/sides" className="text-sm text-primary hover:text-primary/80 transition-colors">{isArabic ? 'عرض الكل' : 'View All'}</a>
                            </div>
                            <div className="flex gap-3 overflow-x-auto pb-2">
                                {crossSellItems.map((item) => {
                                    const isSelected = selectedCrossSell.find((i) => i.id === item.id);
                                    return (
                                        <button
                                            key={item.id}
                                            onClick={() => toggleCrossSell(item)}
                                            className={`flex-shrink-0 flex items-center gap-3 p-3 rounded-xl transition-all ${isSelected
                                                ? 'bg-primary text-primary-foreground'
                                                : 'bg-muted dark:bg-[#283639] text-foreground hover:bg-primary/20'
                                                }`}
                                        >
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="w-12 h-12 rounded-lg object-cover"
                                            />
                                            <div className="text-right">
                                                <p className="font-medium text-sm">{item.name}</p>
                                                <p className="text-xs opacity-80">+{item.price} {isArabic ? 'ج' : 'EGP'}</p>
                                            </div>
                                            {isSelected && <Check className="w-5 h-5" />}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* ========== QUANTITY & ADD TO CART ========== */}
                        <div className="p-6 bg-card dark:bg-[#1F3240] rounded-2xl border border-border shadow-lg">
                            <div className="flex flex-col gap-4">
                                {/* Quantity */}
                                <div className="flex items-center justify-between">
                                    <span className="text-foreground font-medium">{isArabic ? 'الكمية' : 'Quantity'}</span>
                                    <div className="flex items-center bg-muted dark:bg-[#283639] rounded-lg p-1">
                                        <button
                                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                            className="w-10 h-10 flex items-center justify-center rounded-md bg-card dark:bg-[#3b5054] text-foreground shadow-sm hover:opacity-80 transition-opacity"
                                        >
                                            <Minus className="w-4 h-4" />
                                        </button>
                                        <span className="w-14 text-center text-foreground font-bold text-lg">
                                            {quantity}
                                        </span>
                                        <button
                                            onClick={() => setQuantity(quantity + 1)}
                                            className="w-10 h-10 flex items-center justify-center rounded-md bg-primary text-primary-foreground shadow-sm hover:opacity-90 transition-opacity"
                                        >
                                            <Plus className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                {/* Total Price */}
                                <div className="flex items-center justify-between py-3 border-t border-b border-border">
                                    <span className="text-foreground font-medium">{isArabic ? 'الإجمالي' : 'Total'}</span>
                                    <span className="text-2xl font-black text-primary">{totalPrice} {isArabic ? 'جنيه' : 'EGP'}</span>
                                </div>

                                {/* Add to Cart Button */}
                                <div className="flex gap-3">
                                    <button
                                        onClick={handleAddToCart}
                                        className="flex-1 bg-primary hover:bg-primary/80 text-primary-foreground font-bold text-lg py-4 px-6 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 group"
                                    >
                                        <ShoppingBasket className="w-6 h-6 group-hover:animate-bounce" />
                                        {isArabic ? 'أضف إلى صندوقي' : 'Add to Cart'}
                                    </button>
                                    <button className="w-14 bg-muted dark:bg-[#283639] hover:bg-muted/80 text-foreground rounded-xl flex items-center justify-center transition-colors">
                                        <Share2 className="w-5 h-5" />
                                    </button>
                                </div>

                                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                                    <ShieldCheck className="w-4 h-4 text-green-500" />
                                    <span>{isArabic ? 'ضمان الجودة والطعم أو استرجاع أموالك' : 'Quality guarantee or your money back'}</span>
                                </div>
                            </div>
                        </div>

                        {/* Accordion Details */}
                        <div className="flex flex-col divide-y divide-border">
                            <details
                                open={openAccordion === 'description'}
                                className="group py-4 cursor-pointer"
                            >
                                <summary
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setOpenAccordion(
                                            openAccordion === 'description' ? null : 'description'
                                        );
                                    }}
                                    className="flex items-center justify-between font-medium text-foreground list-none"
                                >
                                    <span>{isArabic ? 'الوصف التفصيلي' : 'Detailed Description'}</span>
                                    <ChevronDown
                                        className={`w-5 h-5 transition-transform ${openAccordion === 'description' ? 'rotate-180' : ''
                                            }`}
                                    />
                                </summary>
                                {openAccordion === 'description' && (
                                    <div className="text-muted-foreground mt-3 text-sm leading-relaxed">
                                        {product.description}. {isArabic
                                            ? 'يتم صيده طازجاً يومياً من ميناء الإسكندرية وتنظيفه حسب طلبك ثم طهيه بأيدي طهاة محترفين.'
                                            : 'Caught fresh daily from Alexandria port, cleaned to your preference, and prepared by professional chefs.'}
                                    </div>
                                )}
                            </details>
                            <details className="group py-4 cursor-pointer">
                                <summary
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setOpenAccordion(
                                            openAccordion === 'nutrition' ? null : 'nutrition'
                                        );
                                    }}
                                    className="flex items-center justify-between font-medium text-foreground list-none"
                                >
                                    <span>{isArabic ? 'القيمة الغذائية (لكل ١٠٠ غرام)' : 'Nutrition Facts (per 100g)'}</span>
                                    <ChevronDown
                                        className={`w-5 h-5 transition-transform ${openAccordion === 'nutrition' ? 'rotate-180' : ''
                                            }`}
                                    />
                                </summary>
                                {openAccordion === 'nutrition' && (
                                    <div className="text-muted-foreground mt-3 text-sm">
                                        <ul className="grid grid-cols-2 gap-2">
                                            <li>{isArabic ? 'البروتين: ٢٤ غرام' : 'Protein: 24g'}</li>
                                            <li>{isArabic ? 'الدهون: ١.٣ غرام' : 'Fat: 1.3g'}</li>
                                            <li>{isArabic ? 'السعرات: ١٠٥ سعر' : 'Calories: 105 cal'}</li>
                                            <li>{isArabic ? 'أوميجا ٣: ٥٠٠ ملغ' : 'Omega-3: 500mg'}</li>
                                        </ul>
                                    </div>
                                )}
                            </details>
                        </div>
                    </div>
                </div>

                {/* Related Products */}
                {relatedProducts.length > 0 && (
                    <div className="mt-20">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-2xl font-bold text-foreground">{isArabic ? 'منتجات مشابهة' : 'Similar Products'}</h2>
                            <a
                                href="/menu"
                                className="text-primary hover:text-primary/80 text-sm font-medium flex items-center gap-1 transition-colors"
                            >
                                {isArabic ? 'عرض المزيد' : 'View More'}
                            </a>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {relatedProducts.map((p) => (
                                <ProductCard key={p.id} product={p} />
                            ))}
                        </div>
                    </div>
                )}

                {/* Customer Reviews */}
                <div className="mt-20 p-6 sm:p-10 bg-card dark:bg-[#1F3240] rounded-2xl border border-border shadow-sm">
                    <h2 className="text-2xl font-bold text-foreground mb-6">{isArabic ? 'تقييمات العملاء' : 'Customer Reviews'}</h2>
                    <div className="flex flex-wrap gap-x-8 gap-y-6">
                        <div className="flex flex-col gap-2 min-w-[200px]">
                            <p className="text-foreground text-5xl font-black leading-tight">
                                {product.rating}
                            </p>
                            <div className="flex gap-1 text-yellow-400">
                                {[...Array(5)].map((_, i) => (
                                    <Star
                                        key={i}
                                        className={`w-5 h-5 ${i < Math.floor(product.rating)
                                            ? 'fill-yellow-400'
                                            : 'fill-muted-foreground/30'
                                            }`}
                                    />
                                ))}
                            </div>
                            <p className="text-muted-foreground text-base">
                                {isArabic ? `بناءً على ${product.reviews} مراجعة` : `Based on ${product.reviews} reviews`}
                            </p>
                        </div>
                        <div className="flex-1 min-w-[300px] max-w-[600px] grid grid-cols-[20px_1fr_40px] items-center gap-y-3 gap-x-4">
                            {[78, 15, 4, 1, 2].map((percentage, index) => (
                                <>
                                    <p key={`star-${index}`} className="text-foreground text-sm font-medium">
                                        {5 - index}
                                    </p>
                                    <div
                                        key={`bar-${index}`}
                                        className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted dark:bg-[#3b5054]"
                                    >
                                        <div
                                            className="rounded-full bg-primary"
                                            style={{ width: `${percentage}%` }}
                                        ></div>
                                    </div>
                                    <p
                                        key={`percent-${index}`}
                                        className="text-muted-foreground text-sm text-left"
                                    >
                                        {percentage}%
                                    </p>
                                </>
                            ))}
                        </div>
                    </div>
                </div>
            </main>

            <Footer />

            {/* Sticky Mobile Add-to-Cart Bar */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-md border-t border-border p-4 z-40">
                <div className="flex items-center gap-4 max-w-[1280px] mx-auto">
                    <div className="flex-1">
                        <span className="text-xs text-muted-foreground">{isArabic ? 'الإجمالي' : 'Total'}</span>
                        <div className="text-xl font-black text-primary">{totalPrice} {isArabic ? 'جنيه' : 'EGP'}</div>
                    </div>
                    <button
                        onClick={handleAddToCart}
                        className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-bold py-4 px-6 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
                    >
                        <ShoppingBasket className="w-5 h-5" />
                        {isArabic ? 'أضف للسلة' : 'Add to Cart'}
                    </button>
                </div>
            </div>
        </div>
    );
}
