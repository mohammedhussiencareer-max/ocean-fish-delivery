import { X, ShoppingBag } from 'lucide-react';
import { useLocation } from 'wouter';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import CartItem from './CartItem';

export default function CartDrawer() {
    const { items, isOpen, closeCart, totalItems, totalPrice, clearCart } = useCart();
    const [, setLocation] = useLocation();

    // Lock body scroll when cart is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isOpen]);

    const handleCheckout = () => {
        closeCart();
        setLocation('/checkout');
    };

    if (!isOpen) return null;

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 z-50 transition-opacity"
                onClick={closeCart}
            />

            {/* Drawer */}
            <div className="fixed top-0 left-0 h-full w-full max-w-md bg-background z-50 shadow-xl flex flex-col animate-in slide-in-from-left duration-300">
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-border">
                    <div className="flex items-center gap-2">
                        <ShoppingBag className="w-5 h-5 text-primary" />
                        <h2 className="text-lg font-bold">سلة المشتريات</h2>
                        <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
                            {totalItems}
                        </span>
                    </div>
                    <Button variant="ghost" size="icon" onClick={closeCart}>
                        <X className="w-5 h-5" />
                    </Button>
                </div>

                {/* Free Delivery Progress Bar */}
                {items.length > 0 && (
                    <div className="px-4 py-3 bg-gradient-to-r from-primary/5 to-primary/10 border-b border-border">
                        {totalPrice >= 200 ? (
                            <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                                <span className="text-xl">🚚✨</span>
                                <span className="font-bold text-sm">مبروك! التوصيل مجاني!</span>
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center justify-between mb-2">
                                    <span className="text-xs text-muted-foreground">
                                        ضيف <span className="font-bold text-primary">{200 - totalPrice} جنيه</span> للتوصيل المجاني! 🎁
                                    </span>
                                    <span className="text-xs text-muted-foreground">{Math.round((totalPrice / 200) * 100)}%</span>
                                </div>
                                <div className="h-2 bg-muted rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-gradient-to-r from-primary to-primary/80 rounded-full transition-all duration-500 ease-out"
                                        style={{ width: `${Math.min((totalPrice / 200) * 100, 100)}%` }}
                                    />
                                </div>
                            </>
                        )}
                    </div>
                )}

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-4">
                    {items.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center">
                            <ShoppingBag className="w-16 h-16 text-muted-foreground mb-4" />
                            <h3 className="text-lg font-semibold text-foreground mb-2">
                                السلة فاضية
                            </h3>
                            <p className="text-muted-foreground">
                                أضف منتجات للسلة عشان تكمل الطلب
                            </p>
                        </div>
                    ) : (
                        <div>
                            {items.map((item) => (
                                <CartItem key={item.id} item={item} />
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                {items.length > 0 && (
                    <div className="border-t border-border p-4 space-y-4">
                        {/* Total */}
                        <div className="flex items-center justify-between text-lg font-bold">
                            <span>المجموع</span>
                            <span className="text-primary">{totalPrice} جنيه</span>
                        </div>

                        {/* Actions */}
                        <div className="space-y-2">
                            <Button className="w-full btn-gradient text-lg py-6" onClick={handleCheckout}>
                                إتمام الطلب
                            </Button>
                            <Button
                                variant="outline"
                                className="w-full"
                                onClick={clearCart}
                            >
                                تفريغ السلة
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
