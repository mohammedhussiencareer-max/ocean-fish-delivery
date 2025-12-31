import { useCart } from '@/contexts/CartContext';

interface OrderSummaryProps {
    discount?: number;
    couponCode?: string;
}

export default function OrderSummary({ discount = 0, couponCode }: OrderSummaryProps) {
    const { items, totalPrice } = useCart();

    const deliveryFee = 25;
    const finalTotal = totalPrice + deliveryFee - discount;

    return (
        <div className="bg-card dark:bg-[#1F3240] rounded-2xl p-6 border border-border">
            <h3 className="text-lg font-bold text-foreground mb-4">ملخص الطلب</h3>

            {/* Items */}
            <div className="space-y-3 mb-4">
                {items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3">
                        <img
                            src={item.image}
                            alt={item.name}
                            className="w-12 h-12 rounded-lg object-cover"
                        />
                        <div className="flex-1 min-w-0">
                            <p className="font-medium text-foreground truncate">{item.name}</p>
                            <p className="text-sm text-muted-foreground">
                                {item.quantity} × {item.price} جنيه
                            </p>
                        </div>
                        <span className="font-semibold text-foreground">
                            {item.quantity * item.price} جنيه
                        </span>
                    </div>
                ))}
            </div>

            {/* Divider */}
            <div className="border-t border-border my-4" />

            {/* Subtotal */}
            <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">المجموع الفرعي</span>
                <span className="text-foreground">{totalPrice} جنيه</span>
            </div>

            {/* Delivery */}
            <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">رسوم التوصيل</span>
                <span className="text-foreground">{deliveryFee} جنيه</span>
            </div>

            {/* Discount */}
            {discount > 0 && (
                <div className="flex justify-between text-sm mb-2 text-green-600">
                    <span className="flex items-center gap-1">
                        الخصم
                        {couponCode && (
                            <span className="text-xs bg-green-100 dark:bg-green-900/30 px-2 py-0.5 rounded">
                                {couponCode}
                            </span>
                        )}
                    </span>
                    <span>-{discount} جنيه</span>
                </div>
            )}

            {/* Divider */}
            <div className="border-t border-border my-4" />

            {/* Total */}
            <div className="flex justify-between text-lg font-bold">
                <span className="text-foreground">الإجمالي</span>
                <span className="text-primary">{finalTotal} جنيه</span>
            </div>
        </div>
    );
}
