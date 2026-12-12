'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { Globe, Menu, X, Sun, Moon, User, LogOut, GraduationCap } from 'lucide-react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';

export default function Header() {
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const handleHeaderLogout = () => {
    logout();
    window.location.href = '/login-select';
  };
  const [isOpen, setIsOpen] = useState(false);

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
      <header className="sticky top-0 left-0 w-full z-40 glass border-b border-white/40 dark:border-white/10 py-2.5 shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 flex justify-between items-center">
          {/* Logo / Brand Name */}
          <Link href="/" className="flex items-center gap-2 group">
            <span className="w-8 h-8 rounded-xl bg-[#8B5CF6]/10 text-[#8B5CF6] flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4" />
            </span>
            <div>
              <span className="text-lg font-black text-slate-900 dark:text-white tracking-tight block leading-none">VINAYAK</span>
              <span className="text-[9px] font-bold text-accentCyan tracking-[0.2em] uppercase mt-0.5 block leading-none">
                Tuition Classes
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-bold text-slate-700 dark:text-slate-200 hover:text-[#8B5CF6] dark:hover:text-[#8B5CF6] transition-colors tracking-wide"
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Desktop Right Controls */}
          <div className="hidden lg:flex items-center space-x-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="w-9 h-9 rounded-full border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors flex items-center justify-center cursor-pointer"
              aria-label="Toggle Theme"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {/* EN / GJ Pill */}
            <div className="flex items-center bg-white/70 dark:bg-slate-900/60 p-1 rounded-full border border-slate-200/80 dark:border-slate-800">
              <button
                onClick={() => setLanguage('EN')}
                className={`text-xs font-black px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                  language === 'EN' ? 'bg-[#8B5CF6] text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage('GJ')}
                className={`text-xs font-black px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                  language === 'GJ' ? 'bg-[#8B5CF6] text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                GJ
              </button>
            </div>

            {user ? (
              <div className="flex items-center space-x-2">
                <Link
                  href={dashboardHref}
                  className="w-9 h-9 rounded-full bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-black text-xs flex items-center justify-center shadow-sm transition-colors"
                  aria-label="Dashboard"
                >
                  {user.name.charAt(0).toUpperCase()}
                </Link>
                <button
                  onClick={handleHeaderLogout}
                  className="w-9 h-9 rounded-full bg-red-500/10 hover:bg-red-500/20 text-red-500 transition-colors flex items-center justify-center cursor-pointer"
                  aria-label="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login-select"
                aria-label={language === 'GJ' ? 'લૉગિન' : 'Login'}
                className="w-9 h-9 rounded-full bg-[#8B5CF6] hover:bg-[#7C3AED] text-white flex items-center justify-center shadow-sm transition-colors cursor-pointer"
              >
                <User className="w-4 h-4" />
              </Link>
            )}
          </div>

          {/* Mobile Right Controls (below lg) */}
          <div className="flex items-center gap-1.5 lg:hidden">
            {/* Round EN | GJ Pill */}
            <div className="flex items-center bg-white/70 dark:bg-slate-900/60 p-0.5 rounded-full border border-slate-200/80 dark:border-slate-800">
              <button
                onClick={() => setLanguage('EN')}
                className={`text-[10px] font-black px-2 py-1 rounded-full transition-colors cursor-pointer ${
                  language === 'EN' ? 'bg-[#8B5CF6] text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage('GJ')}
                className={`text-[10px] font-black px-2 py-1 rounded-full transition-colors cursor-pointer ${
                  language === 'GJ' ? 'bg-[#8B5CF6] text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                GJ
              </button>
            </div>

            {/* Round Login Icon Button */}
            {user ? (
              <Link
                href={dashboardHref}
                className="w-9 h-9 rounded-full bg-[#8B5CF6] text-white font-black text-xs flex items-center justify-center shadow-sm"
                aria-label="Dashboard"
              >
                {user.name.charAt(0).toUpperCase()}
              </Link>
            ) : (
              <Link
                href="/login-select"
                aria-label={language === 'GJ' ? 'લૉગિન' : 'Login'}
                className="w-9 h-9 rounded-full bg-white/70 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center shadow-sm"
              >
                <User className="w-4 h-4" />
              </Link>
            )}

            {/* Purple Round Menu Button */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Menu"
              className="w-9 h-9 rounded-full bg-[#8B5CF6] text-white flex items-center justify-center shadow-sm cursor-pointer"
            >
              {isOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-slate-950/50 z-[9998] lg:hidden"
            />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', ease: 'easeInOut', duration: 0.25 }}
              className="fixed top-0 right-0 bottom-0 h-[100dvh] w-[290px] sm:w-[330px] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl z-[9999] p-6 flex flex-col justify-between overflow-y-auto lg:hidden"
            >
              <div>
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <Link href="/" onClick={() => setIsOpen(false)} className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-[#8B5CF6]/10 text-[#8B5CF6] flex items-center justify-center">
                      <GraduationCap className="w-4 h-4" />
                    </span>
                    <div>
                      <span className="text-lg font-black text-slate-900 dark:text-white tracking-tight block leading-none">VINAYAK</span>
                      <span className="text-[9px] font-bold text-accentCyan tracking-[0.2em] uppercase mt-0.5 block leading-none">Tuition Classes</span>
                    </div>
                  </Link>
                  <button
                    onClick={() => setIsOpen(false)}
                    aria-label="Close"
                    className="w-9 h-9 rounded-full border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-white flex items-center justify-center"
                  >
                    <X size={18} />
                  </button>
                </div>

                <nav className="flex flex-col space-y-3">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className="block text-base font-bold text-slate-700 dark:text-slate-300 hover:text-[#8B5CF6] transition-colors py-2 border-b border-slate-100 dark:border-slate-800"
                    >
                      {item.name}
                    </Link>
                  ))}
                </nav>
              </div>

              <div className="space-y-4 mt-8">
                {/* Theme & Language Controls */}
                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={toggleTheme}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200"
                  >
                    {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                    <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-slate-400" />
                    <button
                      onClick={() => { setLanguage('EN'); setIsOpen(false); }}
                      className={`text-xs font-bold px-2.5 py-1.5 rounded-lg border ${
                        language === 'EN' ? 'bg-[#8B5CF6] text-white border-[#8B5CF6]' : 'border-slate-200 dark:border-slate-800 text-slate-500'
                      }`}
                    >
                      EN
                    </button>
                    <button
                      onClick={() => { setLanguage('GJ'); setIsOpen(false); }}
                      className={`text-xs font-bold px-2.5 py-1.5 rounded-lg border ${
                        language === 'GJ' ? 'bg-[#8B5CF6] text-white border-[#8B5CF6]' : 'border-slate-200 dark:border-slate-800 text-slate-500'
                      }`}
                    >
                      ગુજરાતી
                    </button>
                  </div>
                </div>

                {user ? (
                  <div className="space-y-2">
                    <Link
                      href={dashboardHref}
                      onClick={() => setIsOpen(false)}
                      className="w-full text-center py-3 rounded-xl bg-[#8B5CF6]/10 text-[#8B5CF6] font-bold block text-sm"
                    >
                      {user.name}
                    </Link>
                    <button
                      onClick={() => { setIsOpen(false); handleHeaderLogout(); }}
                      className="w-full text-center py-3 rounded-xl border border-red-200 dark:border-red-900/50 text-red-500 font-bold block text-sm cursor-pointer"
                    >
                      {t('authLogoutBtn')}
                    </button>
                  </div>
                ) : (
                  <Link
                    href="/login-select"
                    onClick={() => setIsOpen(false)}
                    className="w-full text-center py-3 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold block text-sm"
                  >
                    {t('authLoginBtn')}
                  </Link>
                )}

                <a
                  href="#admission"
                  onClick={() => setIsOpen(false)}
                  className="bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-black text-center py-3.5 rounded-xl block shadow-md shadow-[#8B5CF6]/20 text-sm"
                >
                  {t('navAdmission')}
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
