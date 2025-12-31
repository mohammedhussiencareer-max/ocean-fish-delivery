import { useState, useEffect } from 'react';
import { useRoute, useLocation } from 'wouter';
import { useTranslation } from 'react-i18next';
import { Loader2, CheckCircle, XCircle, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCustomerData } from '@/hooks/useCustomerData';

export default function VerifyMagicLink() {
    const { i18n } = useTranslation();
    const [, params] = useRoute('/verify/:token');
    const [, setLocation] = useLocation();
    const isRtl = i18n.language === 'ar';

    const { saveCustomerData } = useCustomerData();
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
    const [customerName, setCustomerName] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        const verifyToken = async () => {
            if (!params?.token) {
                setStatus('error');
                setErrorMessage(isRtl ? 'رابط غير صالح' : 'Invalid link');
                return;
            }

            try {
                const response = await fetch(`/api/customer/verify/${params.token}`);
                const data = await response.json();

                if (data.success) {
                    // Save customer data to localStorage
                    saveCustomerData({
                        name: data.customer.name,
                        phone: data.customer.phone,
                        email: data.customer.email,
                        addresses: data.customer.addresses.map((a: any) => ({
                            id: a.id,
                            label: a.label,
                            address_text: a.address_text,
                            is_default: a.is_default === 1
                        }))
                    });

                    setCustomerName(data.customer.name);
                    setStatus('success');
                } else {
                    setStatus('error');
                    setErrorMessage(data.error_ar || data.error);
                }
            } catch (err) {
                setStatus('error');
                setErrorMessage(isRtl ? 'خطأ في التحقق من الرابط' : 'Error verifying link');
            }
        };

        verifyToken();
    }, [params?.token, isRtl, saveCustomerData]);

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6" dir={isRtl ? 'rtl' : 'ltr'}>
            <div className="max-w-md w-full text-center space-y-6">
                {status === 'loading' && (
                    <>
                        <Loader2 className="w-16 h-16 animate-spin text-primary mx-auto" />
                        <h1 className="text-xl font-bold">
                            {isRtl ? 'جاري التحقق...' : 'Verifying...'}
                        </h1>
                        <p className="text-muted-foreground">
                            {isRtl ? 'انتظر لحظة...' : 'Please wait...'}
                        </p>
                    </>
                )}

                {status === 'success' && (
                    <>
                        <div className="w-20 h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center">
                            <CheckCircle className="w-12 h-12 text-green-600" />
                        </div>
                        <h1 className="text-2xl font-bold text-green-600">
                            {isRtl ? 'تم التحقق بنجاح!' : 'Verified!'}
                        </h1>
                        <p className="text-muted-foreground">
                            {isRtl
                                ? `مرحباً بك يا ${customerName}! تم حفظ بياناتك.`
                                : `Welcome back, ${customerName}! Your data has been saved.`
                            }
                        </p>
                        <div className="flex flex-col gap-3 pt-4">
                            <Button
                                onClick={() => setLocation('/my-orders')}
                                className="btn-gradient py-6"
                            >
                                <ShoppingBag className="w-5 h-5 ml-2" />
                                {isRtl ? 'عرض طلباتي' : 'View My Orders'}
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => setLocation('/menu')}
                            >
                                {isRtl ? 'تصفح المنتجات' : 'Browse Menu'}
                            </Button>
                        </div>
                    </>
                )}

                {status === 'error' && (
                    <>
                        <div className="w-20 h-20 mx-auto bg-red-100 rounded-full flex items-center justify-center">
                            <XCircle className="w-12 h-12 text-red-600" />
                        </div>
                        <h1 className="text-2xl font-bold text-destructive">
                            {isRtl ? 'فشل التحقق' : 'Verification Failed'}
                        </h1>
                        <p className="text-muted-foreground">
                            {errorMessage}
                        </p>
                        <div className="flex flex-col gap-3 pt-4">
                            <Button
                                onClick={() => setLocation('/my-orders')}
                                className="btn-gradient py-6"
                            >
                                {isRtl ? 'حاول مرة أخرى' : 'Try Again'}
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => setLocation('/')}
                            >
                                {isRtl ? 'الصفحة الرئيسية' : 'Home'}
                            </Button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
