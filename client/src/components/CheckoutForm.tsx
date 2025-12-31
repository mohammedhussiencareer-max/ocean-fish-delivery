import { useState, useEffect } from 'react';
import { User, Phone, MapPin, MessageSquare, Sparkles, X, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCustomerData } from '@/hooks/useCustomerData';

interface CheckoutFormData {
    name: string;
    phone: string;
    email: string;
    address: string;
    notes: string;
}

interface CheckoutFormProps {
    onSubmit: (data: CheckoutFormData) => void;
    isLoading?: boolean;
}

export default function CheckoutForm({ onSubmit, isLoading }: CheckoutFormProps) {
    const { customerData, isReturningUser, getDefaultAddress, clearCustomerData } = useCustomerData();

    const [formData, setFormData] = useState<CheckoutFormData>({
        name: '',
        phone: '',
        email: '',
        address: '',
        notes: '',
    });

    const [errors, setErrors] = useState<Partial<CheckoutFormData>>({});
    const [showWelcome, setShowWelcome] = useState(false);

    // Auto-fill from localStorage on mount
    useEffect(() => {
        if (customerData && isReturningUser) {
            const defaultAddress = getDefaultAddress();
            setFormData({
                name: customerData.name || '',
                phone: customerData.phone || '',
                email: customerData.email || '',
                address: defaultAddress?.address_text || '',
                notes: '',
            });
            setShowWelcome(true);
        }
    }, [customerData, isReturningUser, getDefaultAddress]);

    const handleClearData = () => {
        clearCustomerData();
        setFormData({
            name: '',
            phone: '',
            email: '',
            address: '',
            notes: '',
        });
        setShowWelcome(false);
    };

    const validate = (): boolean => {
        const newErrors: Partial<CheckoutFormData> = {};

        if (!formData.name.trim()) {
            newErrors.name = 'الاسم مطلوب';
        }

        if (!formData.phone.trim()) {
            newErrors.phone = 'رقم الموبايل مطلوب';
        } else if (!/^(01)[0-9]{9}$/.test(formData.phone.replace(/\s/g, ''))) {
            newErrors.phone = 'رقم الموبايل غير صحيح';
        }

        if (!formData.address.trim()) {
            newErrors.address = 'العنوان مطلوب';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (validate()) {
            onSubmit(formData);
        }
    };

    const handleChange = (field: keyof CheckoutFormData, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: undefined }));
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            {/* Welcome Back Message */}
            {showWelcome && customerData?.name && (
                <div className="bg-gradient-to-l from-primary/10 to-primary/5 border border-primary/20 rounded-xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
                            <Sparkles className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <p className="font-medium text-primary">
                                مرحباً بك تاني يا {customerData.name.split(' ')[0]}! 👋
                            </p>
                            <p className="text-xs text-muted-foreground">
                                بياناتك محفوظة من الطلب السابق
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={handleClearData}
                        className="text-muted-foreground hover:text-foreground p-1"
                        title="مش أنا"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Name */}
            <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                    الاسم الكامل
                </label>
                <div className="relative">
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <User className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        placeholder="أدخل اسمك الكامل"
                        className={`w-full py-3 pr-10 pl-4 bg-muted border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all ${errors.name ? 'border-destructive' : 'border-border'
                            }`}
                    />
                </div>
                {errors.name && (
                    <p className="mt-1 text-sm text-destructive">{errors.name}</p>
                )}
            </div>

            {/* Phone */}
            <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                    رقم الموبايل
                </label>
                <div className="relative">
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <Phone className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleChange('phone', e.target.value)}
                        placeholder="01xxxxxxxxx"
                        className={`w-full py-3 pr-10 pl-4 bg-muted border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all ${errors.phone ? 'border-destructive' : 'border-border'
                            }`}
                    />
                </div>
                {errors.phone && (
                    <p className="mt-1 text-sm text-destructive">{errors.phone}</p>
                )}
            </div>

            {/* Email (Optional - for Magic Link) */}
            <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                    البريد الإلكتروني <span className="text-muted-foreground font-normal">(اختياري - للدخول من أجهزة تانية)</span>
                </label>
                <div className="relative">
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                        <Mail className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleChange('email', e.target.value)}
                        placeholder="example@email.com"
                        className="w-full py-3 pr-10 pl-4 bg-muted border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                        dir="ltr"
                    />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                    🔐 هيمكنك تشوف طلباتك من أي جهاز باستخدام Magic Link
                </p>
            </div>

            {/* Address */}
            <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                    عنوان التوصيل
                </label>
                <div className="relative">
                    <div className="absolute top-3 right-0 flex items-start pr-3 pointer-events-none">
                        <MapPin className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <textarea
                        value={formData.address}
                        onChange={(e) => handleChange('address', e.target.value)}
                        placeholder="أدخل عنوانك بالتفصيل (الشارع، المنطقة، علامة مميزة)"
                        rows={3}
                        className={`w-full py-3 pr-10 pl-4 bg-muted border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all resize-none ${errors.address ? 'border-destructive' : 'border-border'
                            }`}
                    />
                </div>
                {errors.address && (
                    <p className="mt-1 text-sm text-destructive">{errors.address}</p>
                )}
            </div>

            {/* Notes */}
            <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                    ملاحظات إضافية (اختياري)
                </label>
                <div className="relative">
                    <div className="absolute top-3 right-0 flex items-start pr-3 pointer-events-none">
                        <MessageSquare className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <textarea
                        value={formData.notes}
                        onChange={(e) => handleChange('notes', e.target.value)}
                        placeholder="أي تعليمات خاصة للتوصيل أو الطلب..."
                        rows={2}
                        className="w-full py-3 pr-10 pl-4 bg-muted border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all resize-none"
                    />
                </div>
            </div>

            {/* Submit */}
            <Button
                type="submit"
                disabled={isLoading}
                className="w-full btn-gradient text-lg py-6"
            >
                {isLoading ? 'جاري تأكيد الطلب...' : 'تأكيد الطلب'}
            </Button>

            {/* Payment Note */}
            <p className="text-center text-sm text-muted-foreground">
                💵 الدفع عند الاستلام
            </p>
        </form>
    );
}
