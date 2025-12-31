import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';
import { Plus, Beef, Salad, UtensilsCrossed, GlassWater } from 'lucide-react';

// Bilingual categories data
const categoriesData = [
    { id: 'all', nameAr: 'الكل', nameEn: 'All', icon: UtensilsCrossed },
    { id: 'rice', nameAr: 'الأرز', nameEn: 'Rice', icon: Beef },
    { id: 'salads', nameAr: 'السلطات', nameEn: 'Salads', icon: Salad },
    { id: 'bread', nameAr: 'الخبز', nameEn: 'Bread', icon: UtensilsCrossed },
    { id: 'drinks', nameAr: 'المشروبات', nameEn: 'Drinks', icon: GlassWater },
];

const sidesItems = [
    // Rice
    {
        id: 201,
        name: 'أرز صيادية',
        description: 'أرز بني بالبصل المحمر والتوابل البحرية',
        price: 35,
        image: '/images/generated/sayadiya_rice.png',
        category: 'rice',
        popular: true,
    },
    {
        id: 202,
        name: 'أرز أبيض بالشعرية',
        description: 'أرز مصري أبيض مع شعرية محمرة',
        price: 25,
        image: '/images/generated/white_rice.png',
        category: 'rice',
    },
    {
        id: 203,
        name: 'أرز أحمر (صلصة)',
        description: 'أرز بالصلصة الطماطم الطازجة',
        price: 30,
        image: '/images/generated/red_rice.png',
        category: 'rice',
    },
    // Salads
    {
        id: 301,
        name: 'سلطة طحينة',
        description: 'طحينة بالثوم والليمون والكمون',
        price: 15,
        image: '/images/generated/tahini_salad.png',
        category: 'salads',
        popular: true,
    },
    {
        id: 302,
        name: 'سلطة خضراء',
        description: 'خس وطماطم وخيار مع صوص الليمون',
        price: 20,
        image: '/images/generated/green_salad.png',
        category: 'salads',
    },
    {
        id: 303,
        name: 'بابا غنوج',
        description: 'باذنجان مشوي بالطحينة والثوم',
        price: 20,
        image: '/images/generated/baba_ghanouj_new.png',
        category: 'salads',
    },
    {
        id: 304,
        name: 'سلطة تبولة',
        description: 'بقدونس طازج مع برغل وطماطم وليمون',
        price: 25,
        image: '/images/generated/tabbouleh.png',
        category: 'salads',
    },
    // Bread
    {
        id: 401,
        name: 'عيش بلدي (5 أرغفة)',
        description: 'خبز مصري طازج من الفرن',
        price: 10,
        image: '/images/generated/baladi_bread.png',
        category: 'bread',
        popular: true,
    },
    {
        id: 402,
        name: 'عيش فينو (4 قطع)',
        description: 'خبز فينو طري ومقرمش',
        price: 15,
        image: '/images/generated/fino_bread.png',
        category: 'bread',
    },
    {
        id: 403,
        name: 'عيش سن',
        description: 'خبز أسمر صحي',
        price: 12,
        image: '/images/generated/sun_bread.png',
        category: 'bread',
    },
    // Drinks
    {
        id: 501,
        name: 'عصير ليمون بالنعناع',
        description: 'ليمون طازج مع أوراق النعناع والثلج',
        price: 20,
        image: '/images/generated/lemon_mint.png',
        category: 'drinks',
        popular: true,
    },
    {
        id: 502,
        name: 'عصير برتقال طازج',
        description: 'برتقال طبيعي ١٠٠٪',
        price: 25,
        image: '/images/generated/orange_juice.png',
        category: 'drinks',
    },
    {
        id: 503,
        name: 'مياه معدنية',
        description: 'زجاجة ٦٠٠ مل',
        price: 5,
        image: '/images/generated/water_bottle.png',
        category: 'drinks',
    },
    {
        id: 504,
        name: 'بيبسي / كوكاكولا',
        description: 'علبة ٣٣٠ مل',
        price: 10,
        image: '/images/generated/cola.png',
        category: 'drinks',
    },
];

// Bilingual items data (nameEn, descriptionEn added)
const sidesItemsData = sidesItems.map(item => {
    const translations: Record<number, { nameEn: string; descriptionEn: string }> = {
        201: { nameEn: 'Sayadiya Rice', descriptionEn: 'Brown rice with caramelized onions and seafood spices' },
        202: { nameEn: 'White Rice with Vermicelli', descriptionEn: 'Egyptian white rice with toasted vermicelli' },
        203: { nameEn: 'Red Rice (Tomato)', descriptionEn: 'Rice with fresh tomato sauce' },
        301: { nameEn: 'Tahini Salad', descriptionEn: 'Tahini with garlic, lemon, and cumin' },
        302: { nameEn: 'Green Salad', descriptionEn: 'Lettuce, tomato, and cucumber with lemon dressing' },
        303: { nameEn: 'Baba Ghanoush', descriptionEn: 'Grilled eggplant with tahini and garlic' },
        304: { nameEn: 'Tabbouleh Salad', descriptionEn: 'Fresh parsley with bulgur, tomato, and lemon' },
        401: { nameEn: 'Baladi Bread (5 pieces)', descriptionEn: 'Fresh Egyptian bread from the oven' },
        402: { nameEn: 'Fino Bread (4 pieces)', descriptionEn: 'Soft and crispy fino bread' },
        403: { nameEn: 'Sun Bread', descriptionEn: 'Healthy whole wheat bread' },
        501: { nameEn: 'Lemon Mint Juice', descriptionEn: 'Fresh lemon with mint leaves and ice' },
        502: { nameEn: 'Fresh Orange Juice', descriptionEn: '100% natural orange' },
        503: { nameEn: 'Mineral Water', descriptionEn: '600ml bottle' },
        504: { nameEn: 'Pepsi / Coca-Cola', descriptionEn: '330ml can' },
    };
    return {
        ...item,
        nameAr: item.name,
        descriptionAr: item.description,
        nameEn: translations[item.id]?.nameEn || item.name,
        descriptionEn: translations[item.id]?.descriptionEn || item.description,
    };
});

export default function Sides() {
    const [selectedCategory, setSelectedCategory] = useState('all');
    const { addItem } = useCart();
    const { i18n } = useTranslation();
    const isArabic = i18n.language === 'ar';

    // Derive bilingual categories and items
    const categories = useMemo(() =>
        categoriesData.map(cat => ({
            ...cat,
            name: isArabic ? cat.nameAr : cat.nameEn
        })), [isArabic]);

    const translatedItems = useMemo(() =>
        sidesItemsData.map(item => ({
            ...item,
            name: isArabic ? item.nameAr : item.nameEn,
            description: isArabic ? item.descriptionAr : item.descriptionEn,
        })), [isArabic]);

    const filteredItems = useMemo(() => {
        return translatedItems.filter(
            (item) => selectedCategory === 'all' || item.category === selectedCategory
        );
    }, [selectedCategory, translatedItems]);

    const handleAddToCart = (item: typeof translatedItems[0]) => {
        addItem({
            id: item.id,
            name: item.name,
            price: item.price,
            image: item.image,
        });
        toast.success(isArabic ? `تم إضافة ${item.name} للصندوق` : `${item.name} added to cart`);
    };

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Header />

            <main className="flex-1">
                {/* Hero Section */}
                <section className="bg-background py-12 md:py-16">
                    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
                        <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-foreground mb-4">
                            {isArabic ? 'الأصناف الجانبية' : 'Side Dishes'}
                        </h1>
                        <p className="text-muted-foreground text-lg max-w-xl leading-relaxed">
                            {isArabic ? 'أكمل وجبتك البحرية مع تشكيلة من الأرز والسلطات والمشروبات الطازجة' : 'Complete your seafood meal with a selection of rice, salads, and fresh drinks'}
                        </p>
                    </div>
                </section>

                {/* Category Filter */}
                <section className="bg-background pb-8">
                    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                            {categories.map((category) => {
                                const Icon = category.icon;
                                return (
                                    <button
                                        key={category.id}
                                        onClick={() => setSelectedCategory(category.id)}
                                        className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all ${selectedCategory === category.id
                                            ? 'bg-primary text-primary-foreground shadow-lg'
                                            : 'bg-muted dark:bg-[#1F3240] text-foreground hover:bg-primary/20'
                                            }`}
                                    >
                                        <Icon className="w-4 h-4" />
                                        {category.name}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* Items Grid */}
                <section className="py-8 bg-background">
                    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {filteredItems.map((item) => (
                                <div
                                    key={item.id}
                                    className="group flex flex-col bg-card dark:bg-[#1F3240] rounded-xl overflow-hidden border border-border dark:border-none shadow-sm hover:shadow-xl transition-all duration-300"
                                >
                                    {/* Image - Clickable */}
                                    <a href={`/side/${item.id}`} className="relative aspect-[4/3] overflow-hidden bg-muted dark:bg-[#283639]">
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                        />
                                        {item.popular && (
                                            <div className="absolute top-3 right-3 bg-primary text-primary-foreground px-3 py-1 rounded-md text-xs font-bold shadow-lg">
                                                {isArabic ? 'الأكثر طلباً' : 'Popular'}
                                            </div>
                                        )}
                                    </a>

                                    {/* Content */}
                                    <div className="p-4 flex flex-col flex-1">
                                        <a href={`/side/${item.id}`} className="flex justify-between items-start mb-2 hover:opacity-80 transition-opacity">
                                            <h3 className="text-foreground font-bold text-lg leading-tight">
                                                {item.name}
                                            </h3>
                                            <span className="text-primary font-bold text-lg whitespace-nowrap mr-2">
                                                {isArabic ? `${item.price} ج` : `${item.price} EGP`}
                                            </span>
                                        </a>

                                        <p className="text-muted-foreground text-sm mb-4 line-clamp-2 leading-relaxed">
                                            {item.description}
                                        </p>

                                        <button
                                            onClick={() => handleAddToCart(item)}
                                            className="mt-auto w-full flex items-center justify-center gap-2 py-3 px-4 bg-primary hover:bg-primary/80 text-primary-foreground rounded-xl font-medium transition-all"
                                        >
                                            <Plus className="w-4 h-4" />
                                            {isArabic ? 'أضف إلى صندوقي' : 'Add to Cart'}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
