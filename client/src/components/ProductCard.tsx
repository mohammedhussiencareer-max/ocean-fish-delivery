import { Plus, Flame, Wheat, Fish, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCart } from '@/contexts/CartContext';
import { Product } from '@/data/products';
import { toast } from 'sonner';

interface ProductCardProps {
    product: Product;
}

// Product info badges based on category
const getProductBadges = (product: Product) => {
    const badges: { icon: React.ElementType; label: string; color: string }[] = [];

    // All fish products are rich in Omega-3
    badges.push({ icon: Fish, label: 'غني بأوميجا 3', color: 'text-blue-500' });

    // Seafood items can be spicy
    if (product.category === 'special' || product.name.includes('حار')) {
        badges.push({ icon: Flame, label: 'حار', color: 'text-red-500' });
    }

    // Fish is naturally gluten-free
    badges.push({ icon: Wheat, label: 'خالي من الجلوتين', color: 'text-green-500' });

    return badges.slice(0, 3); // Max 3 badges
};

export default function ProductCard({ product }: ProductCardProps) {
    const { addItem } = useCart();
    const badges = getProductBadges(product);

    const handleAddToCart = () => {
        addItem({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
        });
        toast.success(`تم إضافة ${product.name} للصندوق`);
    };

    return (
        <motion.div
            className="group flex flex-col bg-card dark:bg-[#1F3240] rounded-xl overflow-hidden border border-border dark:border-none shadow-sm hover:shadow-xl transition-shadow duration-300"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            whileHover={{ y: -5 }}
        >
            {/* Image Container */}
            <a href={`/product/${product.id}`} className="relative aspect-[4/3] overflow-hidden bg-muted dark:bg-[#283639]">
                <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />

                {/* Badge */}
                {product.badge && (
                    <div className="absolute top-3 right-3 bg-primary text-primary-foreground px-3 py-1 rounded-md text-xs font-bold shadow-lg">
                        {product.badge}
                    </div>
                )}

                {/* Rating */}
                <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-sm text-white px-2 py-1 rounded-lg text-xs flex items-center gap-1">
                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    <span>{product.rating}</span>
                </div>

                {/* Out of stock overlay */}
                {!product.inStock && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm">
                        <span className="text-white font-bold text-lg">غير متوفر</span>
                    </div>
                )}
            </a>

            {/* Content */}
            <div className="p-4 flex flex-col flex-1">
                {/* Info Badges */}
                <div className="flex gap-1 mb-2">
                    {badges.map((badge, index) => {
                        const Icon = badge.icon;
                        return (
                            <div
                                key={index}
                                className="group/badge relative"
                                title={badge.label}
                            >
                                <Icon className={`w-4 h-4 ${badge.color}`} />
                                {/* Tooltip */}
                                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-foreground text-background text-[10px] rounded opacity-0 group-hover/badge:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                                    {badge.label}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Title & Price Row */}
                <div className="flex justify-between items-start mb-2">
                    <a href={`/product/${product.id}`} className="text-foreground font-bold text-lg leading-tight hover:text-primary transition-colors">
                        {product.name}
                    </a>
                    <span className="text-primary font-bold text-lg whitespace-nowrap mr-2">
                        {product.price} ج
                    </span>
                </div>

                {/* Description */}
                <p className="text-muted-foreground text-sm mb-4 line-clamp-2 leading-relaxed">
                    {product.description}
                </p>

                {/* Add to Cart Button */}
                <motion.button
                    onClick={handleAddToCart}
                    disabled={!product.inStock}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="mt-auto w-full flex items-center justify-center gap-2 py-3 px-4 bg-muted dark:bg-[#283639] hover:bg-primary hover:text-primary-foreground text-foreground rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <Plus className="w-4 h-4" />
                    أضف إلى صندوقي
                </motion.button>
            </div>
        </motion.div>
    );
}
