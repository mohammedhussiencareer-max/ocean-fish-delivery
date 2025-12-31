import { ShoppingCart } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCart } from '@/contexts/CartContext';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';

const productsData = [
  {
    id: 1,
    nameAr: 'سمك بوري بالبطارخ',
    nameEn: 'Mullet with Roe',
    descriptionAr: 'بوري طازة مع البطارخ',
    descriptionEn: 'Fresh mullet with fish roe',
    price: 120,
    image: '/images/generated/bouri_fish.webp',
    isBestSeller: true,
  },
  {
    id: 2,
    nameAr: 'جمبري جامبو',
    nameEn: 'Jumbo Shrimp',
    descriptionAr: 'جمبري كبير طازج، ١ كيلو',
    descriptionEn: 'Fresh jumbo shrimp, 1 kilo',
    price: 200,
    image: '/images/generated/shrimp_grilled.webp',
    isBestSeller: false,
  },
  {
    id: 3,
    nameAr: 'كابوريا طازة',
    nameEn: 'Fresh Crab',
    descriptionAr: 'كابوريا بحرية، ٤ حبات',
    descriptionEn: 'Sea crab, 4 pieces',
    price: 150,
    image: '/images/generated/crab_fish.webp',
    isBestSeller: false,
  },
  {
    id: 4,
    nameAr: 'سمك قاروص',
    nameEn: 'Sea Bass',
    descriptionAr: 'قاروص طازة للشوي أو الفرن',
    descriptionEn: 'Fresh sea bass for grilling or baking',
    price: 180,
    image: '/images/generated/seabass_grilled.webp',
    isBestSeller: false,
  },
];

export default function BestSellersSection() {
  const { addItem } = useCart();
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar' || i18n.language?.startsWith('ar');

  const handleAddToCart = (product: typeof productsData[0]) => {
    const name = isArabic ? product.nameAr : product.nameEn;
    addItem({
      id: product.id,
      name: name,
      price: product.price,
      image: product.image,
    });
    toast.success(t('product.addedToCart', { name }));
  };

  return (
    <section className="py-10 bg-muted dark:bg-[#1F3240] border-y border-border dark:border-[#283639]">
      <div className="max-w-[1440px] mx-auto px-4 md:px-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-foreground text-2xl md:text-3xl font-bold">
            {t('home.sections.featured')}
          </h2>
          <a href="/menu" className="text-primary text-sm font-bold hover:underline">
            {t('common.viewAll')}
          </a>
        </div>

        {/* Horizontal Scroll Carousel */}
        <motion.div
          className="flex overflow-x-auto gap-6 pb-8 no-scrollbar snap-x snap-mandatory"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.1,
              },
            },
          }}
        >
          {productsData.map((product) => (
            <motion.div
              key={product.id}
              className="flex-none w-[280px] md:w-[320px] snap-center bg-background dark:bg-[#0F1E2A] rounded-2xl overflow-hidden border border-border dark:border-[#1F3240] hover:shadow-lg transition-shadow group"
              variants={{
                hidden: { opacity: 0, x: 30 },
                visible: {
                  opacity: 1,
                  x: 0,
                  transition: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] as const }
                },
              }}
              whileHover={{ y: -8, transition: { duration: 0.2 } }}
            >
              {/* Product Image */}
              <div className="relative w-full aspect-[4/3] bg-muted dark:bg-gray-800">
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                  style={{ backgroundImage: `url('${product.image}')` }}
                />
                {/* Best Seller Badge */}
                {product.isBestSeller && (
                  <motion.div
                    className="absolute top-3 right-3 bg-primary text-white text-xs font-bold px-2 py-1 rounded-md"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring' as const, stiffness: 300, delay: 0.5 }}
                  >
                    {isArabic ? 'الأكثر مبيعاً' : 'Best Seller'}
                  </motion.div>
                )}
              </div>

              {/* Product Info */}
              <div className="p-5 flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-foreground text-lg font-bold">
                      {isArabic ? product.nameAr : product.nameEn}
                    </h3>
                    <p className="text-muted-foreground text-sm">
                      {isArabic ? product.descriptionAr : product.descriptionEn}
                    </p>
                  </div>
                  <span className="text-[#B8860B] font-bold text-lg">
                    {product.price} {t('common.currency')}
                  </span>
                </div>

                {/* Add to Cart Button */}
                <motion.button
                  onClick={() => handleAddToCart(product)}
                  className="mt-2 w-full h-10 bg-primary text-white hover:bg-primary/80 rounded-xl text-sm font-bold transition-colors flex items-center justify-center gap-2"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <ShoppingCart className="w-4 h-4" />
                  {t('common.addToCart')}
                </motion.button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
