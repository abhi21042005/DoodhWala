'use client';

// shared navigation header
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/features/auth/AuthContext';
import { useState, useSyncExternalStore } from 'react';
import { getSavedLanguage, labels, setSavedLanguage, subscribeToLanguage } from '@/lib/i18n';
import ThemeToggle from '@/components/ThemeToggle';

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout, isAdmin } = useAuth();
  const lang = useSyncExternalStore(subscribeToLanguage, getSavedLanguage, () => 'en');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const t = labels[lang];

  const changeLanguage = (event) => {
    setSavedLanguage(event.target.value);
  };

  const dashboardHref = user?.role === 'ADMIN' ? '/admin' : user?.role === 'DELIVERY_PARTNER' ? '/delivery-partner' : '/dashboard';
  const dashboardLabel = user?.role === 'ADMIN' ? t.admin : user?.role === 'DELIVERY_PARTNER' ? 'Delivery route' : t.dashboard;

  const navLinks = [
    { href: '/plans', label: t.plans },
    { href: '/products', label: t.products },
    { href: '/how-it-works', label: t.howItWorks },
  ];

  return (
    <header className="dw-navbar">
      <div className="dw-navbar-inner flex items-center justify-between">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2" aria-label="DoodhWala home">
          <div className="dw-brand-mark">
            D
          </div>
          <div className="flex flex-col">
            <span className="font-serif font-bold text-lg text-green-deep tracking-tight">
              {t.appName}
            </span>
            <span className="text-[10px] text-gray-500 hidden sm:block">
              Punjab Dairy Network
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? 'page' : undefined}
              className={`dw-nav-link text-sm font-medium transition-colors ${
                pathname === link.href ? 'text-green-deep font-semibold' : 'text-gray-600 hover:text-green-deep'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right side controls */}
        <div className="flex items-center gap-3">
          {/* Language toggle */}
          <label className="sr-only" htmlFor="doodhwala-language">Language</label>
          <select
            id="doodhwala-language"
            value={lang}
            onChange={changeLanguage}
            className="dw-button-secondary text-xs px-3 py-2 rounded-full border border-gray-300 bg-white font-medium text-gray-700"
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="pa">ਪੰਜਾਬੀ</option>
          </select>

          <ThemeToggle />

          {user ? (
            <div className="dw-navbar-auth flex items-center gap-2">
              <Link
                href={dashboardHref}
                className="dw-button dw-button-primary text-xs sm:text-sm font-medium px-4 py-2 rounded-full bg-green-deep text-white hover:bg-green-mid transition-colors"
              >
                {dashboardLabel}
              </Link>
              {user.role !== 'ADMIN' && (
                <Link
                  href="/admin-login"
                  className="dw-button dw-button-secondary hidden px-3 py-2 text-xs font-medium text-green-deep transition-colors sm:inline-flex"
                >
                  Admin Login
                </Link>
              )}
              <button
                onClick={logout}
                className="dw-button dw-button-secondary text-xs sm:text-sm font-medium px-4 py-2 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors"
              >
                {t.logout}
              </button>
            </div>
          ) : (
            <div className="dw-navbar-auth flex items-center gap-2">
              <Link
                href="/login"
                className="dw-button dw-button-secondary text-xs sm:text-sm font-medium px-4 py-2 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors"
              >
                {t.login}
              </Link>
              <Link
                href="/register"
                className="dw-button dw-button-primary text-xs sm:text-sm font-medium px-4 py-2 rounded-full bg-green-deep text-white hover:bg-green-mid transition-colors"
              >
                {t.register}
              </Link>
              <Link
                href="/admin-login"
                className="dw-button dw-button-secondary hidden px-3 py-2 text-xs font-medium text-green-deep transition-colors sm:inline-flex"
              >
                Admin Login
              </Link>
            </div>
          )}

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile nav dropdown */}
      {mobileMenuOpen && (
        <div className="dw-mobile-nav md:hidden border-t border-gray-200 bg-cream px-4 py-3 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              aria-current={pathname === link.href ? 'page' : undefined}
              className="block py-2 text-sm font-medium text-gray-700 hover:text-green-deep"
            >
              {link.label}
            </Link>
          ))}
          <div className="dw-mobile-auth">
            {user ? (
              <>
                <Link href={dashboardHref} onClick={() => setMobileMenuOpen(false)} className="dw-mobile-primary">
                  {dashboardLabel}
                </Link>
                <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="dw-mobile-secondary">
                  {t.logout}
                </button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileMenuOpen(false)} className="dw-mobile-secondary">{t.login}</Link>
                <Link href="/register" onClick={() => setMobileMenuOpen(false)} className="dw-mobile-primary">{t.register}</Link>
                <Link href="/admin-login" onClick={() => setMobileMenuOpen(false)} className="dw-mobile-secondary">Admin Login</Link>
              </>
            )}
            {user && user.role !== 'ADMIN' && (
              <Link href="/admin-login" onClick={() => setMobileMenuOpen(false)} className="dw-mobile-secondary">Admin Login</Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

