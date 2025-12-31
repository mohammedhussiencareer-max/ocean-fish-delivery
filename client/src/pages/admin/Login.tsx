import { useState } from 'react';
import { useLocation } from 'wouter';
import { Fish, Lock, Phone, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAdmin } from '@/contexts/AdminContext';
import { toast } from 'sonner';

export default function AdminLogin() {
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const { login, isAuthenticated } = useAdmin();
    const [, setLocation] = useLocation();

    // Redirect if already authenticated
    if (isAuthenticated) {
        setLocation('/admin');
        return null;
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        const result = await login(phone, password);

        if (result.success) {
            toast.success('تم تسجيل الدخول بنجاح 🔐');
            setLocation('/admin');
        } else {
            setError(result.error || 'فشل تسجيل الدخول');
            toast.error(result.error || 'فشل تسجيل الدخول');
        }

        setIsLoading(false);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#003D5C] to-[#17A2B8] flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                        <Fish className="w-12 h-12 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-white">OCEAN</h1>
                    <p className="text-blue-200">لوحة التحكم الآمنة 🔒</p>
                </div>

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-8 shadow-xl">
                    <h2 className="text-xl font-bold text-center text-foreground mb-6">
                        تسجيل الدخول
                    </h2>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-600">
                            <ShieldAlert className="w-5 h-5" />
                            <span className="text-sm">{error}</span>
                        </div>
                    )}

                    <div className="space-y-4">
                        {/* Phone Input */}
                        <div>
                            <label className="block text-sm font-medium text-foreground mb-2">
                                رقم الهاتف
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                    <Phone className="w-5 h-5 text-muted-foreground" />
                                </div>
                                <input
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="01xxxxxxxxx"
                                    className="w-full py-3 pr-10 pl-4 bg-muted border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                                    required
                                    pattern="01[0-9]{9}"
                                    maxLength={11}
                                />
                            </div>
                        </div>

                        {/* Password Input */}
                        <div>
                            <label className="block text-sm font-medium text-foreground mb-2">
                                كلمة المرور
                            </label>
                            <div className="relative">
                                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                    <Lock className="w-5 h-5 text-muted-foreground" />
                                </div>
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="أدخل كلمة المرور"
                                    className="w-full py-3 pr-10 pl-4 bg-muted border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                                    required
                                />
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="w-full btn-gradient py-6 text-lg"
                        >
                            {isLoading ? 'جاري الدخول...' : 'دخول آمن 🔐'}
                        </Button>
                    </div>

                    <div className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <p className="text-center text-sm text-blue-700">
                            <strong>للتجربة:</strong><br />
                            الهاتف: <code className="bg-blue-100 px-2 py-0.5 rounded">01000000000</code><br />
                            كلمة السر: <code className="bg-blue-100 px-2 py-0.5 rounded">admin123</code>
                        </p>
                    </div>

                    <p className="text-center text-xs text-muted-foreground mt-4">
                        ⚠️ 5 محاولات فقط ثم سيتم قفل الحساب لمدة 15 دقيقة
                    </p>
                </form>

                {/* Back to site */}
                <div className="text-center mt-6">
                    <button
                        onClick={() => setLocation('/')}
                        className="text-blue-200 hover:text-white transition-colors"
                    >
                        الرجوع للموقع
                    </button>
                </div>
            </div>
        </div>
    );
}

