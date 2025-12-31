import { ReactNode } from 'react';
import { useLocation } from 'wouter';
import {
    LayoutDashboard,
    UtensilsCrossed,
    ShoppingCart,
    Settings,
    LogOut,
    Fish,
    Users,
    UserCircle,
    Bell,
    BarChart3,
    MessageSquare
} from 'lucide-react';
import { useAdmin } from '@/contexts/AdminContext';
import { Button } from '@/components/ui/button';

interface AdminLayoutProps {
    children: ReactNode;
}

const navItems = [
    { label: 'لوحة التحكم', href: '/admin', icon: LayoutDashboard },
    { label: 'إدارة الأسماك', href: '/admin/fish', icon: Fish },
    { label: 'أطباق جانبية', href: '/admin/products', icon: UtensilsCrossed },
    { label: 'العملاء', href: '/admin/customers', icon: UserCircle },
    { label: 'المتابعات', href: '/admin/follow-ups', icon: Bell },
    { label: 'التحليلات', href: '/admin/analytics', icon: BarChart3 },
    { label: 'قوالب الرسائل', href: '/admin/templates', icon: MessageSquare },
    { label: 'السائقين', href: '/admin/drivers', icon: Users },
    { label: 'الطلبات', href: '/admin/orders', icon: ShoppingCart },
    { label: 'الإعدادات', href: '/admin/settings', icon: Settings },
];

export default function AdminLayout({ children }: AdminLayoutProps) {
    const [location, setLocation] = useLocation();
    const { logout } = useAdmin();

    const handleLogout = () => {
        logout();
        setLocation('/admin/login');
    };

    return (
        <div className="min-h-screen flex bg-background">
            {/* Sidebar */}
            <aside className="w-64 bg-[#003D5C] text-white flex flex-col">
                {/* Logo */}
                <div className="p-4 border-b border-white/10">
                    <a href="/">
                        <img
                            src="/images/ocean-logo.webp"
                            alt="OCEAN"
                            className="h-12 w-auto brightness-0 invert"
                        />
                    </a>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-2">
                    {navItems.map((item) => {
                        const isActive = location === item.href ||
                            (item.href !== '/admin' && location.startsWith(item.href));
                        return (
                            <button
                                key={item.href}
                                onClick={() => setLocation(item.href)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                    ? 'bg-white/20 text-white'
                                    : 'text-blue-100 hover:bg-white/10'
                                    }`}
                            >
                                <item.icon className="w-5 h-5" />
                                <span>{item.label}</span>
                            </button>
                        );
                    })}
                </nav>

                {/* Logout */}
                <div className="p-4 border-t border-white/10">
                    <Button
                        variant="ghost"
                        className="w-full justify-start text-blue-100 hover:text-white hover:bg-white/10"
                        onClick={handleLogout}
                    >
                        <LogOut className="w-5 h-5 ml-3" />
                        تسجيل الخروج
                    </Button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto">
                {children}
            </main>
        </div>
    );
}

