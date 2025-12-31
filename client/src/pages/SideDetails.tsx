import { useState } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useTranslation } from 'react-i18next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';
import {
    Heart,
    Star,
    Share2,
    Plus,
    Minus,
    ShoppingBasket,
    ArrowRight,
    ShieldCheck,
    Beef,
    Salad,
    UtensilsCrossed,
    GlassWater,
} from 'lucide-react';

// Sides data with bilingual support
const sidesItems = [
    // Rice
    {
        id: 201,
        name: 'أرز صيادية',
        nameEn: 'Sayadiya Rice',
        description: 'أرز بني بالبصل المحمر والتوابل البحرية',
        descriptionEn: 'Brown rice with caramelized onions and seafood spices',
        fullDescription: 'أرز صيادية أصلي على الطريقة الإسكندرانية، محضر بالبصل المكرمل والتوابل البحرية الخاصة. يقدم ساخناً كطبق جانبي مثالي مع الأسماك المشوية والمقلية.',
        fullDescriptionEn: 'Authentic Alexandrian-style Sayadiya rice, prepared with caramelized onions and special seafood spices. Served hot as a perfect side dish with grilled and fried fish.',
        price: 35,
        image: '/images/generated/sayadiya_rice.png',
        category: 'rice',
        popular: true,
        calories: '350 سعر حراري',
        caloriesEn: '350 calories',
        servingSize: 'يكفي شخصين',
        servingSizeEn: 'Serves 2',
    },
    {
        id: 202,
        name: 'أرز أبيض بالشعرية',
        nameEn: 'White Rice with Vermicelli',
        description: 'أرز مصري أبيض مع شعرية محمرة',
        descriptionEn: 'Egyptian white rice with golden vermicelli',
        fullDescription: 'أرز مصري طويل الحبة محضر بالطريقة التقليدية مع شعرية محمرة ذهبية. خفيف ولذيذ، يتناسب مع جميع أنواع الأسماك والمأكولات البحرية.',
        fullDescriptionEn: 'Long-grain Egyptian rice prepared traditionally with golden toasted vermicelli. Light and delicious, pairs well with all types of fish and seafood.',
        price: 25,
        image: '/images/generated/white_rice.png',
        category: 'rice',
        calories: '280 سعر حراري',
        caloriesEn: '280 calories',
        servingSize: 'يكفي شخصين',
        servingSizeEn: 'Serves 2',
    },
    {
        id: 203,
        name: 'أرز أحمر (صلصة)',
        nameEn: 'Red Rice (Tomato)',
        description: 'أرز بالصلصة الطماطم الطازجة',
        descriptionEn: 'Rice with fresh tomato sauce',
        fullDescription: 'أرز مطبوخ مع صلصة طماطم طازجة ومتبل بالتوابل المصرية. لون أحمر شهي وطعم مميز يضيف نكهة خاصة لوجبتك البحرية.',
        fullDescriptionEn: 'Rice cooked with fresh tomato sauce and Egyptian spices. A vibrant red color with distinctive taste that adds a special flavor to your seafood meal.',
        price: 30,
        image: '/images/generated/red_rice.png',
        category: 'rice',
        calories: '310 سعر حراري',
        caloriesEn: '310 calories',
        servingSize: 'يكفي شخصين',
        servingSizeEn: 'Serves 2',
    },
    // Salads
    {
        id: 301,
        name: 'سلطة طحينة',
        nameEn: 'Tahini Salad',
        description: 'طحينة بالثوم والليمون والكمون',
        descriptionEn: 'Tahini with garlic, lemon, and cumin',
        fullDescription: 'طحينة سمسم طازجة مخفوقة مع الثوم والليمون والكمون. صوص كريمي لذيذ يرافق الأسماك المشوية والمقلية بشكل مثالي.',
        fullDescriptionEn: 'Fresh sesame tahini whipped with garlic, lemon, and cumin. A creamy, delicious sauce that perfectly accompanies grilled and fried fish.',
        price: 15,
        image: '/images/generated/tahini_salad.png',
        category: 'salads',
        popular: true,
        calories: '150 سعر حراري',
        caloriesEn: '150 calories',
        servingSize: 'وعاء متوسط',
        servingSizeEn: 'Medium bowl',
    },
    {
        id: 302,
        name: 'سلطة خضراء',
        nameEn: 'Green Salad',
        description: 'خس وطماطم وخيار مع صوص الليمون',
        descriptionEn: 'Lettuce, tomato, and cucumber with lemon dressing',
        fullDescription: 'سلطة طازجة من الخس المقرمش والطماطم والخيار، متبلة بعصير الليمون وزيت الزيتون. منعشة وصحية.',
        fullDescriptionEn: 'Fresh salad of crispy lettuce, tomato, and cucumber, dressed with lemon juice and olive oil. Refreshing and healthy.',
        price: 20,
        image: '/images/generated/green_salad.png',
        category: 'salads',
        calories: '80 سعر حراري',
        caloriesEn: '80 calories',
        servingSize: 'طبق كبير',
        servingSizeEn: 'Large plate',
    },
    {
        id: 303,
        name: 'بابا غنوج',
        nameEn: 'Baba Ghanoush',
        description: 'باذنجان مشوي بالطحينة والثوم',
        descriptionEn: 'Grilled eggplant with tahini and garlic',
        fullDescription: 'باذنجان مشوي على الفحم ومهروس مع الطحينة والثوم والليمون. طبق شرقي أصيل بنكهة مدخنة مميزة.',
        fullDescriptionEn: 'Charcoal-grilled eggplant mashed with tahini, garlic, and lemon. An authentic Middle Eastern dish with distinctive smoky flavor.',
        price: 20,
        image: '/images/generated/baba_ghanouj_new.png',
        category: 'salads',
        calories: '120 سعر حراري',
        caloriesEn: '120 calories',
        servingSize: 'وعاء متوسط',
        servingSizeEn: 'Medium bowl',
    },
    {
        id: 304,
        name: 'سلطة تبولة',
        nameEn: 'Tabbouleh Salad',
        description: 'بقدونس طازج مع برغل وطماطم وليمون',
        descriptionEn: 'Fresh parsley with bulgur, tomato, and lemon',
        fullDescription: 'سلطة لبنانية تقليدية من البقدونس المفروم ناعماً مع البرغل والطماطم والنعناع، متبلة بالليمون وزيت الزيتون.',
        fullDescriptionEn: 'Traditional Lebanese salad of finely chopped parsley with bulgur, tomato, and mint, dressed with lemon and olive oil.',
        price: 25,
        image: '/images/generated/tabbouleh.png',
        category: 'salads',
        calories: '100 سعر حراري',
        caloriesEn: '100 calories',
        servingSize: 'طبق متوسط',
        servingSizeEn: 'Medium plate',
    },
    // Bread
    {
        id: 401,
        name: 'عيش بلدي (5 أرغفة)',
        nameEn: 'Baladi Bread (5 loaves)',
        description: 'خبز مصري طازج من الفرن',
        descriptionEn: 'Fresh Egyptian bread from the oven',
        fullDescription: 'خبز بلدي مصري طازج من الفرن، محضر بالدقيق الكامل. 5 أرغفة ساخنة تكمل وجبتك البحرية.',
        fullDescriptionEn: 'Fresh Egyptian Baladi bread from the oven, made with whole wheat flour. 5 hot loaves to complete your seafood meal.',
        price: 10,
        image: '/images/generated/baladi_bread.png',
        category: 'bread',
        popular: true,
        calories: '80 سعر لكل رغيف',
        caloriesEn: '80 cal per loaf',
        servingSize: '5 أرغفة',
        servingSizeEn: '5 loaves',
    },
    {
        id: 402,
        name: 'عيش فينو (4 قطع)',
        nameEn: 'Fino Bread (4 pieces)',
        description: 'خبز فينو طري ومقرمش',
        descriptionEn: 'Soft and crusty Fino bread',
        fullDescription: 'خبز فينو إيطالي طري من الداخل ومقرمش من الخارج. 4 قطع طازجة من الفرن.',
        fullDescriptionEn: 'Italian-style Fino bread, soft inside and crusty outside. 4 fresh pieces from the oven.',
        price: 15,
        image: '/images/generated/fino_bread.png',
        category: 'bread',
        calories: '100 سعر لكل قطعة',
        caloriesEn: '100 cal per piece',
        servingSize: '4 قطع',
        servingSizeEn: '4 pieces',
    },
    {
        id: 403,
        name: 'عيش سن',
        nameEn: 'Whole Wheat Bread',
        description: 'خبز أسمر صحي',
        descriptionEn: 'Healthy whole wheat bread',
        fullDescription: 'خبز سن مصري رقيق ومحمص، غني بالألياف وقليل السعرات. اختيار صحي لمحبي الأكل الخفيف.',
        fullDescriptionEn: 'Thin, toasted Egyptian whole wheat bread, rich in fiber and low in calories. A healthy choice for light eaters.',
        price: 12,
        image: '/images/generated/sun_bread.png',
        category: 'bread',
        calories: '50 سعر لكل قطعة',
        caloriesEn: '50 cal per piece',
        servingSize: '4 قطع',
        servingSizeEn: '4 pieces',
    },
    // Drinks
    {
        id: 501,
        name: 'عصير ليمون بالنعناع',
        nameEn: 'Lemon Mint Juice',
        description: 'ليمون طازج مع أوراق النعناع والثلج',
        descriptionEn: 'Fresh lemon with mint leaves and ice',
        fullDescription: 'عصير ليمون طازج معصور مع أوراق النعناع الطازجة والثلج المجروش. منعش ومثالي مع الأسماك.',
        fullDescriptionEn: 'Freshly squeezed lemon juice with fresh mint leaves and crushed ice. Refreshing and perfect with fish.',
        price: 20,
        image: '/images/generated/lemon_mint.png',
        category: 'drinks',
        popular: true,
        calories: '60 سعر حراري',
        caloriesEn: '60 calories',
        servingSize: 'كوب كبير 400 مل',
        servingSizeEn: 'Large cup 400ml',
    },
    {
        id: 502,
        name: 'عصير برتقال طازج',
        nameEn: 'Fresh Orange Juice',
        description: 'برتقال طبيعي ١٠٠٪',
        descriptionEn: '100% natural orange',
        fullDescription: 'عصير برتقال طازج معصور بدون إضافات. غني بفيتامين C ومنعش.',
        fullDescriptionEn: 'Freshly squeezed orange juice without additives. Rich in Vitamin C and refreshing.',
        price: 25,
        image: '/images/generated/orange_juice.png',
        category: 'drinks',
        calories: '110 سعر حراري',
        caloriesEn: '110 calories',
        servingSize: 'كوب كبير 400 مل',
        servingSizeEn: 'Large cup 400ml',
    },
    {
        id: 503,
        name: 'مياه معدنية',
        nameEn: 'Mineral Water',
        description: 'زجاجة ٦٠٠ مل',
        descriptionEn: '600ml bottle',
        fullDescription: 'مياه معدنية نقية معبأة. زجاجة 600 مل.',
        fullDescriptionEn: 'Pure bottled mineral water. 600ml bottle.',
        price: 5,
        image: '/images/generated/water_bottle.png',
        category: 'drinks',
        calories: '0 سعر حراري',
        caloriesEn: '0 calories',
        servingSize: '600 مل',
        servingSizeEn: '600ml',
    },
    {
        id: 504,
        name: 'بيبسي / كوكاكولا',
        nameEn: 'Pepsi / Coca-Cola',
        description: 'علبة ٣٣٠ مل',
        descriptionEn: '330ml can',
        fullDescription: 'مشروب غازي بارد. علبة 330 مل.',
        fullDescriptionEn: 'Cold soft drink. 330ml can.',
        price: 10,
        image: '/images/generated/cola.png',
        category: 'drinks',
        calories: '140 سعر حراري',
        caloriesEn: '140 calories',
        servingSize: '330 مل',
        servingSizeEn: '330ml',
    },
];

// Category icons
const categoryIcons: Record<string, React.ElementType> = {
    rice: Beef,
    salads: Salad,
    bread: UtensilsCrossed,
    drinks: GlassWater,
};

const categoryLabels: Record<string, { ar: string; en: string }> = {
    rice: { ar: 'الأرز', en: 'Rice' },
    salads: { ar: 'السلطات', en: 'Salads' },
    bread: { ar: 'الخبز', en: 'Bread' },
    drinks: { ar: 'المشروبات', en: 'Drinks' },
};

export default function SideDetails() {
    const [, params] = useRoute('/side/:id');
    const [, setLocation] = useLocation();
    const sideId = params?.id ? parseInt(params.id) : 201;
    const side = sidesItems.find((s) => s.id === sideId) || sidesItems[0];
    const { i18n } = useTranslation();
    const isArabic = i18n.language === 'ar';

    const [quantity, setQuantity] = useState(1);
    const { addItem } = useCart();

    const totalPrice = side.price * quantity;

    const CategoryIcon = categoryIcons[side.category] || UtensilsCrossed;

    // Get derived bilingual values
    const sideName = isArabic ? side.name : side.nameEn;
    const sideDescription = isArabic ? side.description : side.descriptionEn;
    const sideFullDescription = isArabic ? side.fullDescription : side.fullDescriptionEn;
    const sideCalories = isArabic ? side.calories : side.caloriesEn;
    const sideServingSize = isArabic ? side.servingSize : side.servingSizeEn;
    const categoryLabel = isArabic ? categoryLabels[side.category].ar : categoryLabels[side.category].en;

    // Get related items (same category, different item)
    const relatedItems = sidesItems
        .filter((s) => s.category === side.category && s.id !== side.id)
        .slice(0, 3);

    const handleAddToCart = () => {
        for (let i = 0; i < quantity; i++) {
            addItem({
                id: side.id,
                name: sideName,
                price: side.price,
                image: side.image,
            });
        }
        toast.success(isArabic ? `تم إضافة ${quantity} ${sideName} للصندوق! 🛒` : `Added ${quantity} ${sideName} to cart! 🛒`);
    };

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Header />

            <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Breadcrumbs */}
                <nav className="flex flex-wrap gap-2 pb-6 text-sm">
                    <a href="/" className="text-muted-foreground hover:text-primary transition-colors">
                        {isArabic ? 'الرئيسية' : 'Home'}
                    </a>
                    <span className="text-muted-foreground">/</span>
                    <a href="/sides" className="text-muted-foreground hover:text-primary transition-colors">
                        {isArabic ? 'الأصناف الجانبية' : 'Side Dishes'}
                    </a>
                    <span className="text-muted-foreground">/</span>
                    <span className="text-foreground font-medium">{sideName}</span>
                </nav>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    {/* Product Image */}
                    <div className="relative w-full aspect-square rounded-2xl overflow-hidden group bg-muted dark:bg-[#1F3240] shadow-xl">
                        <img
                            src={side.image}
                            alt={sideName}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        {side.popular && (
                            <div className="absolute top-4 right-4 z-10">
                                <span className="inline-flex items-center gap-1 bg-primary text-primary-foreground text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                                    {isArabic ? 'الأكثر طلباً' : 'Most Popular'}
                                </span>
                            </div>
                        )}
                        {/* Category Badge */}
                        <div className="absolute bottom-4 right-4 bg-black/60 text-white text-sm px-3 py-1 rounded-lg backdrop-blur-sm flex items-center gap-2">
                            <CategoryIcon className="w-4 h-4" />
                            {categoryLabel}
                        </div>
                    </div>

                    {/* Product Info */}
                    <div className="flex flex-col gap-6">
                        <div>
                            {/* Title & Favorite */}
                            <div className="flex justify-between items-start mb-2">
                                <h1 className="text-3xl sm:text-4xl font-black text-foreground leading-tight">
                                    {sideName}
                                </h1>
                                <button className="text-muted-foreground hover:text-red-500 transition-colors p-2">
                                    <Heart className="w-6 h-6" />
                                </button>
                            </div>

                            {/* Rating (dummy) */}
                            <div className="flex items-center gap-4 mb-4">
                                <div className="flex items-center gap-1 text-yellow-400">
                                    {[...Array(5)].map((_, i) => (
                                        <Star
                                            key={i}
                                            className={`w-4 h-4 ${i < 4 ? 'fill-yellow-400' : 'fill-muted-foreground/30'}`}
                                        />
                                    ))}
                                </div>
                                <span className="text-sm text-muted-foreground">{isArabic ? '(127 تقييم)' : '(127 reviews)'}</span>
                            </div>

                            {/* Price */}
                            <p className="text-2xl text-primary font-bold mb-4">
                                {side.price} {isArabic ? 'جنيه' : 'EGP'}
                            </p>

                            {/* Description */}
                            <p className="text-muted-foreground leading-relaxed mb-6">
                                {sideFullDescription}
                            </p>
                        </div>

                        <div className="h-px w-full bg-border"></div>

                        {/* Info Cards */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-4 bg-muted dark:bg-[#1F3240] rounded-xl">
                                <p className="text-sm text-muted-foreground mb-1">{isArabic ? 'السعرات الحرارية' : 'Calories'}</p>
                                <p className="text-foreground font-bold">{sideCalories}</p>
                            </div>
                            <div className="p-4 bg-muted dark:bg-[#1F3240] rounded-xl">
                                <p className="text-sm text-muted-foreground mb-1">{isArabic ? 'الحجم' : 'Serving'}</p>
                                <p className="text-foreground font-bold">{sideServingSize}</p>
                            </div>
                        </div>

                        <div className="h-px w-full bg-border"></div>

                        {/* Quantity & Add to Cart */}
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
                                    <span>{isArabic ? 'طازج ومحضر يومياً' : 'Fresh and prepared daily'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Related Items */}
                {relatedItems.length > 0 && (
                    <div className="mt-16">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-2xl font-bold text-foreground">أصناف مشابهة</h2>
                            <a
                                href="/sides"
                                className="text-primary hover:text-primary/80 text-sm font-medium flex items-center gap-1 transition-colors"
                            >
                                عرض الكل
                                <ArrowRight className="w-4 h-4 rotate-180" />
                            </a>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {relatedItems.map((item) => (
                                <a
                                    key={item.id}
                                    href={`/side/${item.id}`}
                                    className="group flex flex-col bg-card dark:bg-[#1F3240] rounded-xl overflow-hidden border border-border dark:border-none shadow-sm hover:shadow-xl transition-all duration-300"
                                >
                                    <div className="relative aspect-[4/3] overflow-hidden bg-muted dark:bg-[#283639]">
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                        />
                                    </div>
                                    <div className="p-4">
                                        <h3 className="text-foreground font-bold text-lg mb-1">
                                            {item.name}
                                        </h3>
                                        <p className="text-muted-foreground text-sm mb-2 line-clamp-1">
                                            {item.description}
                                        </p>
                                        <span className="text-primary font-bold">
                                            {item.price} جنيه
                                        </span>
                                    </div>
                                </a>
                            ))}
                        </div>
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
}
