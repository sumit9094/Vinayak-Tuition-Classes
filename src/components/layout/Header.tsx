'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { Menu, X, Sun, Moon, User, LogOut } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';

export default function Header() {
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const handleHeaderLogout = () => {
    logout();
    window.location.href = '/login-select';
  };

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const navItems = [
    { name: t('navHome'), href: '/#home' },
    { name: t('navAbout'), href: '/#about-us' },
    { name: t('navCourses'), href: '/#courses' },
    { name: t('navGallery'), href: '/gallery' },
    { name: t('navContact'), href: '/#contact' },
  ];

  const dashboardHref = user
    ? user.type === 'student'
      ? '/student/dashboard'
      : user.role === 'teacher'
      ? '/teacher/dashboard'
      : '/admin/dashboard'
    : '/login-select';

  return (
    <>
      {/* Strictly max 3 header elements: Brand, EN/GJ Toggle, Menu */}
      <header className="fixed top-0 left-0 w-full z-40 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto h-full px-4 flex justify-between items-center gap-4">
          {/* Element 1: Brand */}
          <Link href="/" className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
            VINAYAK
          </Link>

          {/* Element 2: EN / GJ Toggle */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLanguage(language === 'EN' ? 'GJ' : 'EN')}
              className="min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-white hover:bg-[#8B5CF6] hover:text-white transition-colors"
              aria-label="Toggle Language"
            >
              {language === 'EN' ? 'EN / ગુજરાતી' : 'ગુજરાતી / EN'}
            </button>

            {/* Element 3: Menu Trigger */}
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#8B5CF6] text-white hover:bg-[#7C3AED] transition-colors"
              aria-label={isOpen ? 'Close Menu' : 'Open Menu'}
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-slate-950/60 z-[9998]"
            />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', ease: 'easeInOut', duration: 0.25 }}
              className="fixed top-0 right-0 bottom-0 h-[100dvh] w-full max-w-xs bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl z-[9999] p-6 flex flex-col justify-between overflow-y-auto"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                  <span className="text-lg font-black text-slate-900 dark:text-white">VINAYAK</span>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                    aria-label="Close Menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="flex flex-col space-y-2">
                  {navItems.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className="min-h-[48px] px-4 flex items-center rounded-xl text-base font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#8B5CF6] transition-colors"
                    >
                      {item.name}
                    </Link>
                  ))}
                </nav>
              </div>

              <div className="space-y-4 pt-6 border-t border-slate-200 dark:border-slate-800">
                {/* Dark Mode Toggle */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
                  {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5 text-amber-400" />}
                </button>

                {/* Portal Login / Dashboard */}
                {user ? (
                  <div className="space-y-2">
                    <Link
                      href={dashboardHref}
                      onClick={() => setIsOpen(false)}
                      className="w-full min-h-[48px] px-4 rounded-xl bg-[#8B5CF6] text-white font-bold flex items-center justify-center gap-2 text-sm hover:bg-[#7C3AED] transition-colors"
                    >
                      <User className="w-4 h-4" />
                      <span>{user.name}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        handleHeaderLogout();
                      }}
                      className="w-full min-h-[48px] px-4 rounded-xl border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 font-bold flex items-center justify-center gap-2 text-sm hover:bg-red-500/10 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t('authLogoutBtn')}</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Link
                      href="/login-select"
                      onClick={() => setIsOpen(false)}
                      className="w-full min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-white font-bold flex items-center justify-center gap-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <User className="w-4 h-4" />
                      <span>{t('authLoginBtn')}</span>
                    </Link>
                    <a
                      href="/#admission"
                      onClick={() => setIsOpen(false)}
                      className="w-full min-h-[48px] px-4 rounded-xl bg-[#8B5CF6] text-white font-bold flex items-center justify-center text-sm hover:bg-[#7C3AED] transition-colors"
                    >
                      {t('navAdmission')}
                    </a>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
