import { useState } from 'react';
import { useLocation } from 'wouter';
import { Truck, Phone, Lock, Loader2, Fish } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function DriverLogin() {
    const [, setLocation] = useLocation();
    const [phone, setPhone] = useState('');
    const [pin, setPin] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!phone || !pin) {
            toast.error('رقم التليفون والـ PIN مطلوبين');
            return;
        }

        if (pin.length !== 4) {
            toast.error('PIN يجب أن يكون 4 أرقام');
            return;
        }

        setLoading(true);

        try {
            const res = await fetch('/api/driver/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone, pin_code: pin }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'فشل تسجيل الدخول');
            }

            // Store driver info
            localStorage.setItem('driver', JSON.stringify(data.driver));

            toast.success(`أهلاً ${data.driver.name}!`);
            setLocation('/driver');
        } catch (error: any) {
            toast.error(error.message || 'حدث خطأ');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#003D5C] to-[#00566E] flex flex-col items-center justify-center p-6">
            {/* Logo */}
            <div className="mb-8 text-center">
                <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Truck className="w-10 h-10 text-white" />
                </div>
                <h1 className="text-2xl font-bold text-white">تسجيل دخول السائق</h1>
                <p className="text-blue-200">Ocean Fish Delivery</p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleLogin} className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-xl">
                <div className="space-y-4">
                    {/* Phone */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            رقم التليفون
                        </label>
                        <div className="relative">
                            <Phone className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="01xxxxxxxxx"
                                className="w-full py-3 pr-10 pl-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-lg"
                                dir="ltr"
                            />
                        </div>
                    </div>

                    {/* PIN */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            الـ PIN (4 أرقام)
                        </label>
                        <div className="relative">
                            <Lock className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="password"
                                maxLength={4}
                                value={pin}
                                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                                placeholder="••••"
                                className="w-full py-3 pr-10 pl-4 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-center text-2xl tracking-[0.5em] font-mono"
                                dir="ltr"
                            />
                        </div>
                    </div>
                </div>

                <Button
                    type="submit"
                    className="w-full mt-6 py-3 text-lg btn-gradient"
                    disabled={loading}
                >
                    {loading ? (
                        <>
                            <Loader2 className="w-5 h-5 animate-spin ml-2" />
                            جاري الدخول...
                        </>
                    ) : (
                        'دخول'
                    )}
                </Button>
            </form>

            {/* Footer */}
            <div className="mt-8 flex items-center gap-2 text-blue-200 text-sm">
                <Fish className="w-4 h-4" />
                <span>Ocean Fish Delivery © 2024</span>
            </div>
        </div>
    );
}
