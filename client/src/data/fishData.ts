// Fish Master Database - All fish types with cooking methods and cleaning options
// This data links cooking methods to appropriate cleaning options

export type FishCategory = 'popular' | 'fried' | 'premium' | 'seafood' | 'special';

export interface CookingOption {
    id: string;
    label: string;
    labelEn?: string;
    price: number; // Additional price for this cooking method
    image?: string; // Image for this cooking method
}

export interface CleaningOption {
    id: string;
    label: string;
}

export interface FishType {
    id: string;
    nameAr: string;
    nameEn: string;
    category: FishCategory;
    description: string;
    descriptionEn?: string;
    basePrice: number; // Price per kilo
    image: string;
    cookingOptions: CookingOption[];
    cleaningOptions: CleaningOption[];
    // Maps cooking method ID to allowed cleaning option IDs
    cookingToCleaningMap: Record<string, string[]>;
    popular?: boolean;
    badge?: string;
    // Per-piece ordering
    allowPerPiece?: boolean;  // false for small fish (sardine, barboni, etc.)
    avgPieceWeight?: number;  // Average weight per piece in kg (e.g. 0.3 for tilapia)
}

// ========================
// القسم الأول: الأسماك الشعبية
// ========================

const tilapiaLarge: FishType = {
    id: 'tilapia-large',
    nameAr: 'بلطي (أحجام كبيرة)',
    nameEn: 'Tilapia Large',
    category: 'popular',
    description: 'سمك بلطي طازة من مزارع مصر، أحجام كبيرة مثالية للشوي',
    descriptionEn: 'Fresh tilapia from Egyptian farms, large sizes ideal for grilling',
    basePrice: 80,
    image: '/images/generated/tilapia_grilled.webp',
    popular: true,
    badge: 'الأكتر مبيعاً',
    cookingOptions: [
        { id: 'grilled-radda', label: 'مشوي ردة (بالخلطة)', labelEn: 'Grilled Radda', price: 20 },
        { id: 'grilled-oil-lemon', label: 'مشوي زيت وليمون', labelEn: 'Oil & Lemon Grilled', price: 20 },
        { id: 'fried', label: 'مقلي (مقرمش)', labelEn: 'Fried (Crispy)', price: 15 },
        { id: 'sengari', label: 'سنجاري (بالخضروات)', labelEn: 'Sengari', price: 25 },
        { id: 'tray-sauce', label: 'صينية بالصلصة', labelEn: 'Tray with Sauce', price: 30 },
        { id: 'raw', label: 'نيئ (بدون طهي)', labelEn: 'Raw', price: 0 },
    ],
    cleaningOptions: [
        { id: 'closed', label: 'مقفول (للشوي ردة)' },
        { id: 'open-belly', label: 'مفتوح بطن (للقلي)' },
        { id: 'open-sengari', label: 'مفتوح سنجاري (من الظهر)' },
    ],
    cookingToCleaningMap: {
        'grilled-radda': ['closed'],
        'grilled-oil-lemon': ['open-belly', 'open-sengari'],
        'fried': ['open-belly'],
        'sengari': ['open-sengari'],
        'tray-sauce': ['open-belly', 'open-sengari'],
        'raw': ['closed', 'open-belly', 'open-sengari'],
    },
    allowPerPiece: true,
    avgPieceWeight: 0.4,  // 400g average per fish
};

const tilapiaMedium: FishType = {
    id: 'tilapia-medium',
    nameAr: 'بلطي (أحجام متوسطة)',
    nameEn: 'Tilapia Medium',
    category: 'popular',
    description: 'سمك بلطي طازة، أحجام متوسطة للقلي والشوي',
    descriptionEn: 'Fresh tilapia, medium sizes for frying and grilling',
    basePrice: 65,
    image: '/images/generated/tilapia_grilled.webp',
    cookingOptions: [
        { id: 'grilled-radda', label: 'مشوي ردة', labelEn: 'Grilled Radda', price: 20 },
        { id: 'fried', label: 'مقلي', labelEn: 'Fried', price: 15 },
        { id: 'raw', label: 'نيئ (بدون طهي)', labelEn: 'Raw', price: 0 },
    ],
    cleaningOptions: [
        { id: 'closed', label: 'مقفول' },
        { id: 'open-belly', label: 'مفتوح بطن' },
    ],
    cookingToCleaningMap: {
        'grilled-radda': ['closed'],
        'fried': ['open-belly'],
        'raw': ['closed', 'open-belly'],
    },
    allowPerPiece: true,
    avgPieceWeight: 0.25,  // 250g average per fish
};

const bouri: FishType = {
    id: 'bouri',
    nameAr: 'سمك بوري',
    nameEn: 'Mullet',
    category: 'popular',
    description: 'بوري طازة بالبطارخ، مثالي للشوي والسنجاري',
    descriptionEn: 'Fresh mullet with roe, ideal for grilling and sengari',
    basePrice: 120,
    image: '/images/generated/bouri_fish.webp',
    popular: true,
    cookingOptions: [
        { id: 'grilled-radda', label: 'مشوي ردة (للحفاظ على البطروخ)', labelEn: 'Grilled Radda', price: 20 },
        { id: 'sengari', label: 'سنجاري إسكندراني', labelEn: 'Sengari', price: 25 },
        { id: 'grilled-oil-lemon', label: 'زيت وليمون (دفتر)', labelEn: 'Oil & Lemon', price: 20 },
        { id: 'raw', label: 'نيئ (بدون طهي)', labelEn: 'Raw', price: 0 },
    ],
    cleaningOptions: [
        { id: 'closed-no-scale', label: 'مقفول (بدون قشر)' },
        { id: 'closed-with-scale', label: 'مقفول (بقشر)' },
        { id: 'open-sengari', label: 'مفتوح سنجاري' },
        { id: 'open-butterfly', label: 'مفتوح دفتر (فراشة)' },
    ],
    cookingToCleaningMap: {
        'grilled-radda': ['closed-no-scale', 'closed-with-scale'],
        'sengari': ['open-sengari'],
        'grilled-oil-lemon': ['open-butterfly'],
        'raw': ['closed-no-scale', 'closed-with-scale', 'open-sengari', 'open-butterfly'],
    },
    allowPerPiece: true,
    avgPieceWeight: 0.5,  // 500g average per fish
};

const mackerel: FishType = {
    id: 'mackerel',
    nameAr: 'سمك ماكريل',
    nameEn: 'Mackerel',
    category: 'popular',
    description: 'ماكريل طازة غني بالأوميجا 3',
    descriptionEn: 'Fresh mackerel rich in Omega 3',
    basePrice: 90,
    image: '/images/generated/seabream_baked.webp',
    cookingOptions: [
        { id: 'sengari', label: 'سنجاري (الأفضل)', labelEn: 'Sengari', price: 25 },
        { id: 'potato-tray', label: 'صينية بطاطس', labelEn: 'Potato Tray', price: 35 },
        { id: 'grilled-radda', label: 'مشوي ردة', labelEn: 'Grilled Radda', price: 20 },
        { id: 'fried-pieces', label: 'مقلي (جزل/حلقات)', labelEn: 'Fried Pieces', price: 15 },
        { id: 'raw', label: 'نيئ (بدون طهي)', labelEn: 'Raw', price: 0 },
    ],
    cleaningOptions: [
        { id: 'open-sengari', label: 'مفتوح سنجاري' },
        { id: 'head-removed', label: 'تنظيف وقص الرأس' },
        { id: 'pieces', label: 'تقطيع جزل' },
    ],
    cookingToCleaningMap: {
        'sengari': ['open-sengari'],
        'potato-tray': ['open-sengari', 'pieces'],
        'grilled-radda': ['open-sengari', 'head-removed'],
        'fried-pieces': ['pieces'],
        'raw': ['open-sengari', 'head-removed', 'pieces'],
    },
    allowPerPiece: true,
    avgPieceWeight: 0.35,  // 350g average per fish
};

const shabbar: FishType = {
    id: 'shabbar',
    nameAr: 'سمك شبار (بلطي صغير)',
    nameEn: 'Small Tilapia',
    category: 'popular',
    description: 'شبار طازة للمزاج، أكلة شعبية مصرية',
    basePrice: 50,
    image: '/images/generated/shabbar_fish.webp',
    cookingOptions: [
        { id: 'grilled-radda', label: 'مشوي ردة فقط (أكلة المزاج)', labelEn: 'Grilled Radda', price: 15 },
    ],
    cleaningOptions: [
        { id: 'wash-only', label: 'غسيل فقط (بدون تنظيف)' },
    ],
    cookingToCleaningMap: {
        'grilled-radda': ['wash-only'],
    },
    allowPerPiece: false,  // Too small to sell per piece
};

// ========================
// القسم الثاني: أسماك القلي (النواعم)
// ========================

const makarona: FishType = {
    id: 'makarona',
    nameAr: 'سمك مكرونة',
    nameEn: 'Lizardfish',
    category: 'fried',
    description: 'مكرونة بلدي طازة، مثالية للقلي الذهبي',
    basePrice: 70,
    image: '/images/generated/makrona_fish.webp',
    cookingOptions: [
        { id: 'fried', label: 'مقلي (ذهبي)', labelEn: 'Fried (Golden)', price: 15 },
        { id: 'tagine', label: 'طاجن (نادر)', labelEn: 'Tagine', price: 30 },
        { id: 'raw', label: 'نيئ (بدون طهي)', labelEn: 'Raw', price: 0 },
    ],
    cleaningOptions: [
        { id: 'belly-head-removed', label: 'تنظيف بطن وإزالة الرأس' },
    ],
    cookingToCleaningMap: {
        'fried': ['belly-head-removed'],
        'tagine': ['belly-head-removed'],
        'raw': ['belly-head-removed'],
    },
    allowPerPiece: false,  // Small fish, sold by weight only
};

const barboni: FishType = {
    id: 'barboni',
    nameAr: 'سمك بربوني',
    nameEn: 'Red Mullet',
    category: 'fried',
    description: 'بربوني طازة، طعم مميز ومقرمش',
    descriptionEn: 'Fresh red mullet, distinctive crispy taste',
    basePrice: 150,
    image: '/images/generated/barboni_fish.webp',
    popular: true,
    cookingOptions: [
        { id: 'fried', label: 'مقلي (أفضل شيء)', labelEn: 'Fried (Best)', price: 15 },
        { id: 'grilled', label: 'مشوي (جامبو فقط)', labelEn: 'Grilled (Jumbo)', price: 25 },
        { id: 'raw', label: 'نيئ (بدون طهي)', labelEn: 'Raw', price: 0 },
    ],
    cleaningOptions: [
        { id: 'belly-clean', label: 'تنظيف بطن' },
    ],
    cookingToCleaningMap: {
        'fried': ['belly-clean'],
        'grilled': ['belly-clean'],
        'raw': ['belly-clean'],
    },
    allowPerPiece: false,  // Small fish
};

const moussa: FishType = {
    id: 'moussa',
    nameAr: 'سمك موسى',
    nameEn: 'Sole Fish',
    category: 'fried',
    description: 'سمك موسى فاخر، لحم أبيض ناعم',
    basePrice: 180,
    image: '/images/generated/moussa_fish.webp',
    cookingOptions: [
        { id: 'fried-whole', label: 'مقلي (كامل)', labelEn: 'Fried Whole', price: 15 },
        { id: 'fried-fillet', label: 'مقلي (فيليه)', labelEn: 'Fried Fillet', price: 20 },
        { id: 'grilled-butter', label: 'مشوي زبدة وليمون (Meunière)', labelEn: 'Butter Lemon Grilled', price: 30 },
        { id: 'raw', label: 'نيئ (بدون طهي)', labelEn: 'Raw', price: 0 },
    ],
    cleaningOptions: [
        { id: 'skinned-clean', label: 'سلخ (إزالة الجلد) وتنظيف' },
    ],
    cookingToCleaningMap: {
        'fried-whole': ['skinned-clean'],
        'fried-fillet': ['skinned-clean'],
        'grilled-butter': ['skinned-clean'],
        'raw': ['skinned-clean'],
    },
    allowPerPiece: true,
    avgPieceWeight: 0.3,  // 300g average per fish
};

const morgan: FishType = {
    id: 'morgan',
    nameAr: 'سمك مرجان',
    nameEn: 'Red Snapper',
    category: 'fried',
    description: 'مرجان طازة، لون أحمر جميل',
    basePrice: 160,
    image: '/images/generated/morgan_fish.webp',
    cookingOptions: [
        { id: 'fried', label: 'مقلي', labelEn: 'Fried', price: 15 },
        { id: 'grilled-radda', label: 'مشوي ردة (أحجام كبيرة)', labelEn: 'Grilled Radda', price: 20 },
        { id: 'raw', label: 'نيئ (بدون طهي)', labelEn: 'Raw', price: 0 },
    ],
    cleaningOptions: [
        { id: 'belly-scale', label: 'تنظيف بطن وقشر' },
    ],
    cookingToCleaningMap: {
        'fried': ['belly-scale'],
        'grilled-radda': ['belly-scale'],
        'raw': ['belly-scale'],
    },
    allowPerPiece: true,
    avgPieceWeight: 0.35,  // 350g average per fish
};

const sardine: FishType = {
    id: 'sardine',
    nameAr: 'سردين بلدي',
    nameEn: 'Sardines',
    category: 'fried',
    description: 'سردين بلدي طازة من البحر المتوسط',
    basePrice: 60,
    image: '/images/generated/sardine_fish.webp',
    cookingOptions: [
        { id: 'tray', label: 'صينية (زيت وليمون وشطة)', labelEn: 'Tray', price: 25 },
        { id: 'fried', label: 'مقلي', labelEn: 'Fried', price: 15 },
        { id: 'raw', label: 'نيئ (بدون طهي)', labelEn: 'Raw', price: 0 },
    ],
    cleaningOptions: [
        { id: 'head-belly-removed', label: 'إزالة الرأس والبطن' },
    ],
    cookingToCleaningMap: {
        'tray': ['head-belly-removed'],
        'fried': ['head-belly-removed'],
        'raw': ['head-belly-removed'],
    },
    allowPerPiece: false,  // Very small fish
};

const bayad: FishType = {
    id: 'bayad',
    nameAr: 'سمك بياض / قشر بياض',
    nameEn: 'Nile Perch',
    category: 'fried',
    description: 'بياض نيلي طازة، لحم أبيض سميك',
    basePrice: 140,
    image: '/images/generated/bayad_fish.webp',
    cookingOptions: [
        { id: 'tagine-sauce', label: 'طاجن (بالصلصة)', labelEn: 'Tagine (Sauce)', price: 30 },
        { id: 'tagine-cream', label: 'طاجن (بالكريمة)', labelEn: 'Tagine (Cream)', price: 35 },
        { id: 'fried-pieces', label: 'مقلي (جزل/مكعبات)', labelEn: 'Fried Pieces', price: 15 },
        { id: 'grilled-shish', label: 'مشوي شيش (مكعبات)', labelEn: 'Grilled Shish', price: 25 },
        { id: 'raw', label: 'نيئ (بدون طهي)', labelEn: 'Raw', price: 0 },
    ],
    cleaningOptions: [
        { id: 'fillet', label: 'فيليه (مخلي)' },
        { id: 'pieces', label: 'جزل (بالعضم)' },
    ],
    cookingToCleaningMap: {
        'tagine-sauce': ['fillet', 'pieces'],
        'tagine-cream': ['fillet'],
        'fried-pieces': ['pieces', 'fillet'],
        'grilled-shish': ['fillet'],
        'raw': ['fillet', 'pieces'],
    },
    allowPerPiece: true,  // Sold as fillets/pieces, can also be per piece
    avgPieceWeight: 0.5,  // 500g average fillet
};

// ========================
// القسم الثالث: الأسماك الفاخرة
// ========================

const denis: FishType = {
    id: 'denis',
    nameAr: 'سمك دنيس',
    nameEn: 'Sea Bream',
    category: 'premium',
    description: 'دنيس بحري فاخر، لحم أبيض ناعم',
    descriptionEn: 'Premium sea bream, tender white meat',
    basePrice: 180,
    image: '/images/generated/seabream_baked.webp',
    popular: true,
    badge: 'فاخر',
    cookingOptions: [
        { id: 'grilled-oil-lemon', label: 'زيت وليمون (الأشهر)', labelEn: 'Oil & Lemon', price: 20 },
        { id: 'sengari', label: 'سنجاري', labelEn: 'Sengari', price: 25 },
        { id: 'grilled-radda', label: 'مشوي ردة', labelEn: 'Grilled Radda', price: 20 },
        { id: 'raw', label: 'نيئ (بدون طهي)', labelEn: 'Raw', price: 0 },
    ],
    cleaningOptions: [
        { id: 'open-butterfly', label: 'مفتوح دفتر' },
        { id: 'open-sengari', label: 'مفتوح سنجاري' },
        { id: 'closed', label: 'مقفول' },
    ],
    cookingToCleaningMap: {
        'grilled-oil-lemon': ['open-butterfly'],
        'sengari': ['open-sengari'],
        'grilled-radda': ['closed'],
        'raw': ['open-butterfly', 'open-sengari', 'closed'],
    },
    allowPerPiece: true,
    avgPieceWeight: 0.4,  // 400g average per fish
};

const qarous: FishType = {
    id: 'qarous',
    nameAr: 'سمك قاروص',
    nameEn: 'Sea Bass',
    category: 'premium',
    description: 'قاروص بحري طازة، ملك الأسماك',
    descriptionEn: 'Fresh sea bass, the king of fish',
    basePrice: 220,
    image: '/images/generated/seabass_grilled.webp',
    popular: true,
    badge: 'فاخر',
    cookingOptions: [
        { id: 'grilled-oil-lemon', label: 'زيت وليمون', labelEn: 'Oil & Lemon', price: 20 },
        { id: 'sengari', label: 'سنجاري', labelEn: 'Sengari', price: 25 },
        { id: 'salt-baked', label: 'مدفون في الملح', labelEn: 'Salt Baked', price: 35 },
        { id: 'raw', label: 'نيئ (بدون طهي)', labelEn: 'Raw', price: 0 },
    ],
    cleaningOptions: [
        { id: 'open-butterfly', label: 'مفتوح دفتر' },
        { id: 'open-sengari', label: 'مفتوح سنجاري' },
    ],
    cookingToCleaningMap: {
        'grilled-oil-lemon': ['open-butterfly'],
        'sengari': ['open-sengari'],
        'salt-baked': ['open-butterfly', 'open-sengari'],
        'raw': ['open-butterfly', 'open-sengari'],
    },
    allowPerPiece: true,
    avgPieceWeight: 0.5,  // 500g average per fish
};

const lout: FishType = {
    id: 'lout',
    nameAr: 'سمك لوت',
    nameEn: 'Grouper',
    category: 'premium',
    description: 'لوت بحري فاخر، لحم سميك ولذيذ',
    basePrice: 200,
    image: '/images/generated/seabream_baked.webp',
    cookingOptions: [
        { id: 'sengari', label: 'سنجاري', labelEn: 'Sengari', price: 25 },
        { id: 'fried-pieces', label: 'مقلي (جزل)', labelEn: 'Fried Pieces', price: 15 },
        { id: 'potato-tray', label: 'صينية بالبطاطس', labelEn: 'Potato Tray', price: 35 },
        { id: 'raw', label: 'نيئ (بدون طهي)', labelEn: 'Raw', price: 0 },
    ],
    cleaningOptions: [
        { id: 'pieces', label: 'جزل' },
        { id: 'open-sengari', label: 'سنجاري' },
    ],
    cookingToCleaningMap: {
        'sengari': ['open-sengari'],
        'fried-pieces': ['pieces'],
        'potato-tray': ['open-sengari', 'pieces'],
        'raw': ['pieces', 'open-sengari'],
    },
    allowPerPiece: true,
    avgPieceWeight: 0.8,  // 800g average per fish
};

const waqar: FishType = {
    id: 'waqar',
    nameAr: 'سمك وقار',
    nameEn: 'Giant Grouper',
    category: 'premium',
    description: 'وقار ضخم فاخر، للعزومات الكبيرة',
    basePrice: 280,
    image: '/images/generated/waqar_fish.webp',
    badge: 'VIP',
    cookingOptions: [
        { id: 'tagine-freek', label: 'طاجن (فريك)', labelEn: 'Tagine (Freek)', price: 40 },
        { id: 'tagine-potato', label: 'طاجن (بطاطس)', labelEn: 'Tagine (Potato)', price: 35 },
        { id: 'fried-pieces', label: 'مقلي (جزل)', labelEn: 'Fried Pieces', price: 15 },
        { id: 'soup', label: 'شوربة (للرأس والجذع)', labelEn: 'Soup', price: 30 },
        { id: 'raw', label: 'نيئ (بدون طهي)', labelEn: 'Raw', price: 0 },
    ],
    cleaningOptions: [
        { id: 'pieces', label: 'تقطيع جزل' },
        { id: 'full-clean', label: 'تنظيف كامل' },
    ],
    cookingToCleaningMap: {
        'tagine-freek': ['pieces', 'full-clean'],
        'tagine-potato': ['pieces', 'full-clean'],
        'fried-pieces': ['pieces'],
        'soup': ['full-clean'],
        'raw': ['pieces', 'full-clean'],
    },
    allowPerPiece: true,
    avgPieceWeight: 2.0,  // 2kg average - giant fish!
};

// ========================
// القسم الرابع: القشريات وفواكه البحر
// ========================

const shrimp: FishType = {
    id: 'shrimp',
    nameAr: 'جمبري',
    nameEn: 'Shrimp',
    category: 'seafood',
    description: 'جمبري جامبو طازة',
    descriptionEn: 'Fresh jumbo shrimp',
    basePrice: 250,
    image: '/images/generated/shrimp_grilled.webp',
    popular: true,
    badge: 'الأكثر مبيعاً',
    cookingOptions: [
        { id: 'grilled-butterfly', label: 'مشوي (Butterfly)', labelEn: 'Grilled Butterfly', price: 25 },
        { id: 'fried-panko', label: 'مقلي (بانيه/Tempura)', labelEn: 'Fried Panko', price: 20 },
        { id: 'tagine-white', label: 'طاجن (أبيض/كريمة)', labelEn: 'White Tagine', price: 35 },
        { id: 'tagine-red', label: 'طاجن (أحمر/صلصة)', labelEn: 'Red Tagine', price: 30 },
        { id: 'boiled', label: 'مسلوق (بخلطة الأعشاب)', labelEn: 'Boiled', price: 15 },
        { id: 'fajita', label: 'فاهيتا (مع خضار)', labelEn: 'Fajita', price: 30 },
        { id: 'raw', label: 'نيئ (بدون طهي)', labelEn: 'Raw', price: 0 },
    ],
    cleaningOptions: [
        { id: 'with-shell', label: 'بقشره (كامل)' },
        { id: 'peeled', label: 'مقشر (لحم فقط)' },
        { id: 'peeled-tail', label: 'مقشر مع ترك الذيل' },
        { id: 'butterfly', label: 'مفتوح ظهر (Butterfly)' },
    ],
    cookingToCleaningMap: {
        'grilled-butterfly': ['butterfly', 'peeled-tail'],
        'fried-panko': ['peeled', 'peeled-tail', 'butterfly'],
        'tagine-white': ['peeled', 'peeled-tail'],
        'tagine-red': ['peeled', 'peeled-tail'],
        'boiled': ['with-shell', 'peeled-tail'],
        'fajita': ['peeled'],
        'raw': ['with-shell', 'peeled', 'peeled-tail', 'butterfly'],
    },
    allowPerPiece: true,  // Sold by piece (count)
    avgPieceWeight: 0.03,  // 30g average per shrimp (jumbo)
};

const calamari: FishType = {
    id: 'calamari',
    nameAr: 'سبيط / كاليماري',
    nameEn: 'Calamari',
    category: 'seafood',
    description: 'كاليماري طازة، مقرمش ولذيذ',
    descriptionEn: 'Fresh calamari, crispy and delicious',
    basePrice: 180,
    image: '/images/generated/calamari_fried.webp',
    popular: true,
    cookingOptions: [
        { id: 'fried-rings', label: 'مقلي (حلقات)', labelEn: 'Fried Rings', price: 15 },
        { id: 'fried-strips', label: 'مقلي (أصابع)', labelEn: 'Fried Strips', price: 15 },
        { id: 'tagine', label: 'طاجن', labelEn: 'Tagine', price: 30 },
        { id: 'grilled', label: 'مشوي جريل', labelEn: 'Grilled', price: 25 },
        { id: 'raw', label: 'نيئ (بدون طهي)', labelEn: 'Raw', price: 0 },
    ],
    cleaningOptions: [
        { id: 'rings', label: 'تقطيع حلقات' },
        { id: 'strips', label: 'تقطيع أصابع' },
    ],
    cookingToCleaningMap: {
        'fried-rings': ['rings'],
        'fried-strips': ['strips'],
        'tagine': ['rings', 'strips'],
        'grilled': ['rings', 'strips'],
        'raw': ['rings', 'strips'],
    },
    allowPerPiece: true,  // Sold by piece (whole squid)
    avgPieceWeight: 0.25,  // 250g average per calamari
};

const crab: FishType = {
    id: 'crab',
    nameAr: 'كابوريا',
    nameEn: 'Crab',
    category: 'seafood',
    description: 'كابوريا طازة بحرية',
    basePrice: 200,
    image: '/images/generated/crab_fish.webp',
    cookingOptions: [
        { id: 'boiled', label: 'مسلوقة (إسكندراني)', labelEn: 'Boiled', price: 15 },
        { id: 'grilled-charcoal', label: 'مشوية على الفحم', labelEn: 'Charcoal Grilled', price: 25 },
        { id: 'tagine', label: 'طاجن (مخلية)', labelEn: 'Tagine', price: 35 },
        { id: 'raw', label: 'نيئ (بدون طهي)', labelEn: 'Raw', price: 0 },
    ],
    cleaningOptions: [
        { id: 'whole', label: 'سليمة' },
        { id: 'halves', label: 'نصفين' },
    ],
    cookingToCleaningMap: {
        'boiled': ['whole'],
        'grilled-charcoal': ['whole', 'halves'],
        'tagine': ['halves'],
        'raw': ['whole', 'halves'],
    },
    allowPerPiece: true,  // Sold by piece (crab)
    avgPieceWeight: 0.3,  // 300g average per crab
};

const mussels: FishType = {
    id: 'mussels',
    nameAr: 'جندوفلي / بلح بحر',
    nameEn: 'Mussels',
    category: 'seafood',
    description: 'جندوفلي طازة من البحر',
    basePrice: 120,
    image: '/images/generated/crab_mussels.webp',
    cookingOptions: [
        { id: 'soup', label: 'شوربة (سوتيه بالثوم والكرفس)', labelEn: 'Soup', price: 25 },
        { id: 'raw', label: 'نيئ (بدون طهي)', labelEn: 'Raw', price: 0 },
    ],
    cleaningOptions: [
        { id: 'washed', label: 'غسيل جيد فقط' },
    ],
    cookingToCleaningMap: {
        'soup': ['washed'],
        'raw': ['washed'],
    },
    allowPerPiece: false,  // Too small, sold by weight only
};

const roe: FishType = {
    id: 'roe',
    nameAr: 'بطارخ (بوري)',
    nameEn: 'Fish Roe',
    category: 'seafood',
    description: 'بطارخ بوري طازة، طعم مميز',
    basePrice: 400,
    image: '/images/generated/roe_fish.webp',
    badge: 'أكلة فاخرة',
    cookingOptions: [
        { id: 'fried-butter', label: 'مقلية (بالزبدة)', labelEn: 'Fried (Butter)', price: 20 },
        { id: 'fried-oil', label: 'مقلية (بالزيت)', labelEn: 'Fried (Oil)', price: 15 },
        { id: 'tagine', label: 'طاجن', labelEn: 'Tagine', price: 30 },
        { id: 'grilled-foil', label: 'مشوية (بالفويل)', labelEn: 'Foil Grilled', price: 25 },
        { id: 'raw', label: 'نيئ (بدون طهي)', labelEn: 'Raw', price: 0 },
    ],
    cleaningOptions: [
        { id: 'as-is', label: 'كما هي' },
    ],
    cookingToCleaningMap: {
        'fried-butter': ['as-is'],
        'fried-oil': ['as-is'],
        'tagine': ['as-is'],
        'grilled-foil': ['as-is'],
        'raw': ['as-is'],
    },
    allowPerPiece: true,  // Roe sacs sold per piece
    avgPieceWeight: 0.15,  // 150g average per roe sac
};

// ========================
// القسم الخامس: الأسماك الحرشة
// ========================

const catfish: FishType = {
    id: 'catfish',
    nameAr: 'قراميط',
    nameEn: 'Catfish',
    category: 'special',
    description: 'قراميط نيلية طازة للمزاج',
    basePrice: 80,
    image: '/images/generated/catfish_fried.webp',
    cookingOptions: [
        { id: 'fried-pieces', label: 'مقلي (جزل)', labelEn: 'Fried Pieces', price: 15 },
        { id: 'tagine-freek', label: 'طاجن بالفريك (صيادية)', labelEn: 'Freek Tagine', price: 35 },
        { id: 'tray-sauce', label: 'صينية بالصلصة', labelEn: 'Tray with Sauce', price: 30 },
        { id: 'raw', label: 'نيئ (بدون طهي)', labelEn: 'Raw', price: 0 },
    ],
    cleaningOptions: [
        { id: 'skinned-pieces', label: 'سلخ وتقطيع جزل' },
    ],
    cookingToCleaningMap: {
        'fried-pieces': ['skinned-pieces'],
        'tagine-freek': ['skinned-pieces'],
        'tray-sauce': ['skinned-pieces'],
        'raw': ['skinned-pieces'],
    },
    allowPerPiece: true,
    avgPieceWeight: 0.6,  // 600g average per catfish
};

const eel: FishType = {
    id: 'eel',
    nameAr: 'ثعابين البحر (الحنش)',
    nameEn: 'Sea Eel',
    category: 'special',
    description: 'حنش بحري للذواقة',
    basePrice: 150,
    image: '/images/generated/eel_fish.webp',
    badge: 'أكلة خاصة',
    cookingOptions: [
        { id: 'tagine-rice', label: 'طاجن أرز معمر (الأشهر)', labelEn: 'Rice Tagine', price: 40 },
        { id: 'stuffed-rice', label: 'مدفونة في الأرز', labelEn: 'Stuffed Rice', price: 45 },
        { id: 'fried', label: 'مقلية', labelEn: 'Fried', price: 20 },
        { id: 'raw', label: 'نيئ (بدون طهي)', labelEn: 'Raw', price: 0 },
    ],
    cleaningOptions: [
        { id: 'skinned-pieces', label: 'سلخ وتقطيع جزل' },
    ],
    cookingToCleaningMap: {
        'tagine-rice': ['skinned-pieces'],
        'stuffed-rice': ['skinned-pieces'],
        'fried': ['skinned-pieces'],
        'raw': ['skinned-pieces'],
    },
    allowPerPiece: true,
    avgPieceWeight: 0.5,  // 500g average per eel
};

// ========================
// تصدير كل البيانات
// ========================

export const allFishTypes: FishType[] = [
    // Popular
    tilapiaLarge,
    tilapiaMedium,
    bouri,
    mackerel,
    shabbar,
    // Fried
    makarona,
    barboni,
    moussa,
    morgan,
    sardine,
    bayad,
    // Premium
    denis,
    qarous,
    lout,
    waqar,
    // Seafood
    shrimp,
    calamari,
    crab,
    mussels,
    roe,
    // Special
    catfish,
    eel,
];

// Helper function to get fish by ID
export function getFishById(id: string): FishType | undefined {
    return allFishTypes.find(fish => fish.id === id);
}

// Helper function to get allowed cleaning options for a cooking method
export function getAllowedCleaningOptions(fish: FishType, cookingId: string): CleaningOption[] {
    const allowedIds = fish.cookingToCleaningMap[cookingId] || [];
    return fish.cleaningOptions.filter(opt => allowedIds.includes(opt.id));
}

// Helper to get fish by category
export function getFishByCategory(category: FishCategory): FishType[] {
    return allFishTypes.filter(fish => fish.category === category);
}

// Category labels
export const categoryLabels: Record<FishCategory, string> = {
    'popular': 'الأسماك الشعبية',
    'fried': 'أسماك القلي (النواعم)',
    'premium': 'الأسماك الفاخرة',
    'seafood': 'القشريات وفواكه البحر',
    'special': 'الأسماك الحرشة',
};

export const categoryLabelsEn: Record<FishCategory, string> = {
    'popular': 'Popular Fish',
    'fried': 'Fried Fish',
    'premium': 'Premium Fish',
    'seafood': 'Seafood & Shellfish',
    'special': 'Special Fish',
};

