import { ShoppingCart, Menu, X, Search, Ship, Moon, Sun, Globe } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import { useTheme } from '@/contexts/ThemeContext';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { totalItems, toggleCart } = useCart();
  const { t, i18n } = useTranslation();
  const cartControls = useAnimation();
  const prevItemsRef = useRef(totalItems);
  const { isDark, toggleTheme } = useTheme();

  const currentLang = i18n.language || 'ar';
  const isArabic = currentLang === 'ar' || currentLang.startsWith('ar');

  const toggleLanguage = () => {
    const newLang = isArabic ? 'en' : 'ar';
    i18n.changeLanguage(newLang);
  };

  // Cart shake animation when items added
  useEffect(() => {
    if (totalItems > prevItemsRef.current) {
      // Items were added - trigger shake animation
      cartControls.start({
        scale: [1, 1.2, 0.95, 1.1, 1],
        rotate: [0, -10, 10, -5, 0],
        transition: { duration: 0.5, ease: 'easeInOut' }
      });
    }
    prevItemsRef.current = totalItems;
  }, [totalItems, cartControls]);

  const navItems = [
    { label: t('common.menu'), href: '/menu' },
    { label: t('common.sides'), href: '/sides' },
    { label: t('common.track'), href: '/track' },
    { label: t('common.profile'), href: '/profile' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/90 backdrop-blur-md dark:bg-[#0F1E2A]/90 dark:border-[#283639]">
      <div className="px-4 md:px-10 py-3 flex items-center justify-between max-w-[1440px] mx-auto">
        {/* Logo & Navigation */}
        <div className="flex items-center gap-8">
          <a href="/" className="flex items-center gap-2 text-foreground hover:text-primary transition-colors">
            <Ship className="w-8 h-8 text-primary" />
            <h2 className="text-xl font-bold tracking-tight">OCEAN</h2>
          </a>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="text-sm font-medium text-foreground hover:text-primary transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        {/* Right Side Actions */}
        <div className="flex flex-1 justify-end gap-2 sm:gap-4 md:gap-6 items-center">
          {/* Search Bar - Desktop */}
          <label className="hidden md:flex flex-col w-64 h-10">
            <div className="flex w-full h-full items-stretch rounded-xl overflow-hidden shadow-sm">
              <div className="flex items-center justify-center bg-muted dark:bg-[#1F3240] pr-3 pl-1 text-muted-foreground">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                className="w-full bg-muted dark:bg-[#1F3240] border-none text-foreground placeholder:text-muted-foreground focus:ring-0 focus:outline-none text-sm px-2"
                placeholder={t('common.search')}
              />
            </div>
          </label>

          {/* Theme Toggle - Hidden on very small screens */}
          <button
            onClick={toggleTheme}
            className="hidden sm:flex items-center justify-center w-9 h-9 md:w-10 md:h-10 bg-muted dark:bg-[#1F3240] hover:bg-primary/20 text-foreground rounded-xl transition-all"
            aria-label={isDark ? t('common.lightMode') : t('common.darkMode')}
          >
            {isDark ? <Sun className="w-4 h-4 md:w-5 md:h-5" /> : <Moon className="w-4 h-4 md:w-5 md:h-5" />}
          </button>

          {/* Language Toggle - Desktop only */}
          <button
            onClick={toggleLanguage}
            className="hidden md:flex items-center justify-center gap-1 h-10 px-3 bg-muted dark:bg-[#1F3240] hover:bg-primary/20 text-foreground rounded-xl transition-all text-sm font-medium"
            aria-label="Toggle Language"
          >
            <Globe className="w-4 h-4" />
            <span>{isArabic ? 'EN' : 'عربي'}</span>
          </button>

          {/* Cart Button */}
          <motion.button
            onClick={toggleCart}
            animate={cartControls}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center justify-center h-9 px-3 sm:h-10 sm:px-4 bg-muted dark:bg-[#1F3240] hover:bg-primary/20 text-foreground rounded-xl gap-1 sm:gap-2 transition-colors relative"
          >
            <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="hidden sm:inline text-sm font-bold">{t('common.cart')}</span>
            {totalItems > 0 && (
              <motion.span
                key={totalItems}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center font-semibold"
              >
                {totalItems}
              </motion.span>
            )}
          </motion.button>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden text-foreground p-1.5 sm:p-2 hover:bg-muted rounded-lg transition-colors"
          >
            {isMenuOpen ? (
              <X className="w-5 h-5 sm:w-6 sm:h-6" />
            ) : (
              <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <nav className="md:hidden border-t border-border dark:border-[#283639] bg-muted dark:bg-[#1F3240]">
          <div className="px-4 py-4 space-y-3">
            {/* Mobile Search */}
            <div className="flex w-full h-10 items-stretch rounded-xl overflow-hidden shadow-sm mb-4">
              <div className="flex items-center justify-center bg-background dark:bg-[#0F1E2A] pr-3 pl-1 text-muted-foreground">
                <Search className="w-5 h-5" />
              </div>
              <input
                type="text"
                className="w-full bg-background dark:bg-[#0F1E2A] border-none text-foreground placeholder:text-muted-foreground focus:ring-0 focus:outline-none text-sm px-2"
                placeholder="ابحث عن منتج..."
              />
            </div>

            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="block px-4 py-2 text-foreground hover:bg-background dark:hover:bg-[#0F1E2A] rounded-lg transition-colors font-medium"
              >
                {item.label}
              </a>
            ))}

            {/* Mobile Settings Row */}
            <div className="flex items-center justify-between px-4 py-3 mt-2 border-t border-border dark:border-[#283639]">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="flex items-center gap-2 px-3 py-2 bg-background dark:bg-[#0F1E2A] text-foreground rounded-lg hover:bg-primary/20 transition-colors"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                <span className="text-sm">{isDark ? (isArabic ? 'فاتح' : 'Light') : (isArabic ? 'داكن' : 'Dark')}</span>
              </button>

              {/* Language Toggle */}
              <button
                onClick={toggleLanguage}
                className="flex items-center gap-2 px-3 py-2 bg-background dark:bg-[#0F1E2A] text-foreground rounded-lg hover:bg-primary/20 transition-colors"
              >
                <Globe className="w-4 h-4" />
                <span className="text-sm">{isArabic ? 'English' : 'عربي'}</span>
              </button>
            </div>

            {/* WhatsApp & Social Links */}
            <div className="px-4 py-3 border-t border-border dark:border-[#283639]">
              {/* WhatsApp Button */}
              <a
                href="https://wa.me/201234567890"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-3 w-full py-3 bg-[#25D366] hover:bg-[#20BD5A] text-white rounded-xl font-bold transition-all shadow-lg mb-4"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                {isArabic ? 'تواصل معنا على واتساب' : 'Contact us on WhatsApp'}
              </a>

              {/* Social Links */}
              <div className="flex items-center justify-center gap-4">
                <a
                  href="https://instagram.com/ocean_fish"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center text-white hover:scale-110 transition-transform"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>
                <a
                  href="https://facebook.com/oceanfish"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full bg-[#1877F2] flex items-center justify-center text-white hover:scale-110 transition-transform"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
