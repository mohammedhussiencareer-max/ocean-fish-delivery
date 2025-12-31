import { X, ShoppingCart, Star, Plus, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { FishType, categoryLabels, categoryLabelsEn } from '@/data/fishData';
import { Button } from '@/components/ui/button';

interface QuickViewModalProps {
    fish: FishType | null;
    isOpen: boolean;
    onClose: () => void;
}

export default function QuickViewModal({ fish, isOpen, onClose }: QuickViewModalProps) {
    const { addItem } = useCart();
    const { i18n } = useTranslation();
    const isArabic = i18n.language === 'ar' || i18n.language?.startsWith('ar');
    const [quantity, setQuantity] = useState(1);
    const [selectedCooking, setSelectedCooking] = useState(0);

    if (!fish) return null;

    const fishName = isArabic ? fish.nameAr : fish.nameEn;
    const fishCategory = isArabic ? categoryLabels[fish.category] : categoryLabelsEn[fish.category];
    const totalPrice = fish.basePrice * quantity + (fish.cookingOptions[selectedCooking]?.price || 0);

    const handleAddToCart = () => {
        const cookingMethod = fish.cookingOptions[selectedCooking]?.label || 'طازة';
        addItem({
            id: fish.id.charCodeAt(0) * 1000 + fish.id.length + selectedCooking,
            name: `${fishName} (${cookingMethod})`,
            price: totalPrice,
            image: fish.image,
        });
        toast.success(isArabic ? `تم إضافة ${fishName} للسلة!` : `${fishName} added to cart!`);
        onClose();
        setQuantity(1);
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-3xl md:max-h-[85vh] bg-background dark:bg-[#1F3240] rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col"
                    >
                        {/* Close Button */}
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-background/80 dark:bg-[#0F1E2A]/80 backdrop-blur-sm flex items-center justify-center text-foreground hover:bg-primary hover:text-primary-foreground transition-all"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="flex flex-col md:flex-row overflow-auto">
                            {/* Image */}
                            <div className="relative w-full md:w-1/2 aspect-[4/3] md:aspect-[4/3] flex-shrink-0">
                                <img
                                    src={fish.image}
                                    alt={fishName}
                                    className="w-full h-full object-cover"
                                />
                                {/* Badge */}
                                {fish.badge && (
                                    <div className="absolute top-4 left-4 bg-primary text-primary-foreground text-sm font-bold px-3 py-1 rounded-full">
                                        {fish.badge}
                                    </div>
                                )}
                            </div>

                            {/* Content */}
                            <div className="flex-1 p-6 flex flex-col">
                                {/* Category */}
                                <span className="text-xs text-primary font-medium uppercase tracking-wide">
                                    {fishCategory}
                                </span>

                                {/* Name */}
                                <h2 className="text-2xl md:text-3xl font-black text-foreground mt-2 mb-2">
                                    {fishName}
                                </h2>

                                {/* Rating */}
                                <div className="flex items-center gap-2 mb-4">
                                    <div className="flex gap-0.5">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                        ))}
                                    </div>
                                    <span className="text-sm text-muted-foreground">(4.8)</span>
                                </div>

                                {/* Description */}
                                <p className="text-muted-foreground text-sm leading-relaxed mb-6">
                                    {isArabic ? fish.description : (fish.descriptionEn || fish.description)}
                                </p>

                                {/* Cooking Options */}
                                <div className="mb-6">
                                    <h4 className="text-sm font-bold text-foreground mb-3">
                                        {isArabic ? 'طريقة الطهي' : 'Cooking Method'}
                                    </h4>
                                    <div className="grid grid-cols-2 gap-2">
                                        {fish.cookingOptions.map((option, index) => (
                                            <button
                                                key={index}
                                                onClick={() => setSelectedCooking(index)}
                                                className={`px-3 py-2.5 rounded-xl text-sm font-medium transition-all flex items-center justify-between group ${selectedCooking === index
                                                    ? 'bg-primary text-primary-foreground shadow-md'
                                                    : 'bg-muted dark:bg-[#283639] text-foreground hover:bg-primary/10 hover:border-primary/50 border border-transparent'
                                                    }`}
                                            >
                                                <span className="truncate">{option.label}</span>
                                                {option.price > 0 && (
                                                    <span className={`text-xs px-1.5 py-0.5 rounded text-center min-w-[3rem] ${selectedCooking === index ? 'bg-white/20' : 'bg-background/50'}`}>
                                                        +{option.price}
                                                    </span>
                                                )}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Quantity */}
                                <div className="flex items-center gap-4 mb-6">
                                    <span className="text-sm font-bold text-foreground">
                                        {isArabic ? 'الكمية' : 'Quantity'}
                                    </span>
                                    <div className="flex items-center gap-2 bg-muted dark:bg-[#283639] rounded-xl p-1">
                                        <button
                                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                            className="w-8 h-8 rounded-lg bg-background dark:bg-[#1F3240] flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                                        >
                                            <Minus className="w-4 h-4" />
                                        </button>
                                        <span className="w-8 text-center font-bold text-foreground">{quantity}</span>
                                        <button
                                            onClick={() => setQuantity(quantity + 1)}
                                            className="w-8 h-8 rounded-lg bg-background dark:bg-[#1F3240] flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                                        >
                                            <Plus className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <span className="text-sm text-muted-foreground">
                                        {isArabic ? 'كيلو' : 'kg'}
                                    </span>
                                </div>

                                {/* Price & Add to Cart */}
                                <div className="mt-auto flex items-center gap-4 pt-4 border-t border-border">
                                    <div className="flex-1">
                                        <span className="text-sm text-muted-foreground">
                                            {isArabic ? 'الإجمالي' : 'Total'}
                                        </span>
                                        <div className="text-2xl font-black text-primary">
                                            {totalPrice} <span className="text-sm">{isArabic ? 'جنيه' : 'EGP'}</span>
                                        </div>
                                    </div>
                                    <Button
                                        onClick={handleAddToCart}
                                        size="lg"
                                        className="gap-2 px-8"
                                    >
                                        <ShoppingCart className="w-5 h-5" />
                                        {isArabic ? 'أضف للسلة' : 'Add to Cart'}
                                    </Button>
                                </div>

                                {/* View Full Details Link */}
                                <a
                                    href={`/product/${fish.id}`}
                                    className="text-center text-sm text-primary hover:underline mt-4"
                                >
                                    {isArabic ? 'عرض كل التفاصيل ←' : 'View Full Details →'}
                                </a>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
