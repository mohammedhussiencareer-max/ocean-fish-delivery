// Product and Category types and data for the Ocean Fish Delivery app

export interface Product {
    id: number;
    name: string;
    description: string;
    price: number;
    image: string;
    images?: string[]; // Multiple images for product gallery
    category: string;
    rating: number;
    reviews: number;
    badge?: string;
    inStock: boolean;
}

export interface Category {
    id: string;
    name: string;
    icon: string;
}

export const categories: Category[] = [
    { id: 'all', name: 'الكل', icon: '🐟' },
    { id: 'fresh-fish', name: 'أسماك طازة', icon: '🐠' },
    { id: 'grilled', name: 'مشويات', icon: '🔥' },
    { id: 'fried', name: 'مقليات', icon: '🍳' },
    { id: 'seafood', name: 'سي فود', icon: '🦐' },
    { id: 'special', name: 'أطباق خاصة', icon: '⭐' },
];

export const products: Product[] = [
    // أسماك طازة
    {
        id: 1,
        name: 'بلطي طازة',
        description: 'سمك بلطي طازة من مينا الإسكندرية، متنظف وجاهز للطبخ',
        price: 80,
        image: '/images/generated/tilapia_grilled.webp',
        images: [
            '/images/generated/tilapia_grilled.webp',
            '/images/generated/fried_fish.webp',
        ],
        category: 'fresh-fish',
        rating: 4.8,
        reviews: 234,
        badge: 'الأكتر مبيعاً',
        inStock: true,
    },
    {
        id: 2,
        name: 'قاروص طازة',
        description: 'سمك قاروص بحري طازة، مثالي للشوي أو الفرن',
        price: 180,
        image: '/images/generated/seabass_grilled.webp',
        images: [
            '/images/generated/seabass_grilled.webp',
            '/images/generated/fried_fish.webp',
        ],
        category: 'fresh-fish',
        rating: 4.9,
        reviews: 156,
        inStock: true,
    },
    {
        id: 3,
        name: 'دنيس طازة',
        description: 'سمك دنيس فيليه طازة، لحم أبيض ناعم',
        price: 150,
        image: '/images/generated/seabream_baked.webp',
        images: [
            '/images/generated/seabream_baked.webp',
            '/images/generated/fried_fish.webp',
        ],
        category: 'fresh-fish',
        rating: 4.7,
        reviews: 189,
        inStock: true,
    },
    // مشويات
    {
        id: 4,
        name: 'سمك مشوي طازة',
        description: 'سمك مشوي على الفحم مع تتبيلة خاصة',
        price: 150,
        image: '/images/generated/tilapia_grilled.webp',
        images: [
            '/images/generated/tilapia_grilled.webp',
            '/images/generated/seabass_grilled.webp',
        ],
        category: 'grilled',
        rating: 4.8,
        reviews: 312,
        badge: 'الأكتر مبيعاً',
        inStock: true,
    },
    {
        id: 5,
        name: 'جمبري مشوي',
        description: 'جمبري جامبو مشوي بالثوم والليمون',
        price: 220,
        image: '/images/generated/shrimp_grilled.webp',
        images: [
            '/images/generated/shrimp_grilled.webp',
            '/images/generated/seafood_platter.webp',
        ],
        category: 'grilled',
        rating: 4.9,
        reviews: 178,
        inStock: true,
    },
    // مقليات
    {
        id: 6,
        name: 'سمك مقلي ذهبي',
        description: 'سمك مقلي مقرمش من برا وطري من جوا',
        price: 120,
        image: '/images/generated/fried_fish.webp',
        images: [
            '/images/generated/fried_fish.webp',
            '/images/generated/tilapia_grilled.webp',
        ],
        category: 'fried',
        rating: 4.7,
        reviews: 267,
        badge: 'خصم 20%',
        inStock: true,
    },
    {
        id: 7,
        name: 'كاليماري مقلي',
        description: 'حلقات كاليماري مقلية مقرمشة مع صوص الثوم',
        price: 140,
        image: '/images/generated/calamari_fried.webp',
        images: [
            '/images/generated/calamari_fried.webp',
            '/images/generated/fried_fish.webp',
        ],
        category: 'fried',
        rating: 4.6,
        reviews: 145,
        inStock: true,
    },
    // سي فود
    {
        id: 8,
        name: 'طبق السي فود',
        description: 'تشكيلة متنوعة من الجمبري والكاليماري والسمك',
        price: 250,
        image: '/images/generated/seafood_platter.webp',
        images: [
            '/images/generated/seafood_platter.webp',
            '/images/generated/shrimp_grilled.webp',
            '/images/generated/calamari_fried.webp',
        ],
        category: 'seafood',
        rating: 4.9,
        reviews: 423,
        badge: 'جديد',
        inStock: true,
    },
    {
        id: 9,
        name: 'جمبري بالكريمة',
        description: 'جمبري طازة مطبوخ مع صوص الكريمة والمشروم',
        price: 200,
        image: '/images/generated/creamy_shrimp.webp',
        images: [
            '/images/generated/creamy_shrimp.webp',
            '/images/generated/shrimp_grilled.webp',
        ],
        category: 'seafood',
        rating: 4.8,
        reviews: 234,
        inStock: true,
    },
    // أطباق خاصة
    {
        id: 10,
        name: 'طاجن سي فود',
        description: 'طاجن خليط بحري مع الخضار والتوابل المصرية',
        price: 180,
        image: '/images/generated/seafood_tagine.webp',
        images: [
            '/images/generated/seafood_tagine.webp',
            '/images/generated/seafood_platter.webp',
        ],
        category: 'special',
        rating: 4.9,
        reviews: 312,
        badge: 'شيف سبيشال',
        inStock: true,
    },
    {
        id: 11,
        name: 'صيادية سمك',
        description: 'أرز صيادية تقليدي مع السمك المشوي',
        price: 160,
        image: '/images/generated/sayadiya_rice.webp',
        images: [
            '/images/generated/sayadiya_rice.webp',
            '/images/generated/tilapia_grilled.webp',
        ],
        category: 'special',
        rating: 4.8,
        reviews: 287,
        inStock: true,
    },
    {
        id: 12,
        name: 'فتة جمبري',
        description: 'فتة مصرية أصيلة مع الجمبري الطازة',
        price: 190,
        image: '/images/generated/shrimp_fatteh.webp',
        images: [
            '/images/generated/shrimp_fatteh.webp',
            '/images/generated/shrimp_grilled.webp',
        ],
        category: 'special',
        rating: 4.7,
        reviews: 156,
        inStock: true,
    },
];

