'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  Sun,
  Moon,
  GraduationCap,
  Home,
  Info,
  BookOpen,
  Image as ImageIcon,
  Phone,
  ChevronRight,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import AuthSlot from '@/components/home/AuthSlot';

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: '-40% 0px -55% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids.join(',')]);
  return active;
}

export default function Header() {
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const isGj = language === 'GJ';

  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const activeSection = useActiveSection(['home', 'about-us', 'courses', 'contact']);
  const currentActive = pathname === '/gallery' ? 'gallery' : pathname === '/' ? activeSection : '';

  // Passive scroll listener throttled with requestAnimationFrame
  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        setScrolled(window.scrollY > 8);
        rafId = 0;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Close drawer on route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Lock body scroll & Escape listener while drawer is open
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  const navItems = [
    { id: 'home', name: t('navHome'), href: '/', icon: Home },
    { id: 'about-us', name: t('navAbout'), href: '/#about-us', icon: Info },
    { id: 'courses', name: t('navCourses'), href: '/#courses', icon: BookOpen },
    { id: 'gallery', name: t('navGallery'), href: '/gallery', icon: ImageIcon },
    { id: 'contact', name: t('navContact'), href: '/#contact', icon: Phone },
  ];

  const getDashboardHref = (u: any) =>
    u?.type === 'student'
      ? '/student/dashboard'
      : u?.role === 'teacher'
      ? '/teacher/dashboard'
      : '/admin/dashboard';

  const applyHref = pathname === '/' ? '#admission' : '/#admission';

  return (
    <>
      <header
        className={`sticky top-0 z-40 h-14 lg:h-16 w-full transition-colors duration-150 ${
          scrolled
            ? 'glass border-b border-white/40 dark:border-white/10 shadow-sm'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="container mx-auto h-full max-w-6xl px-4 sm:px-6 flex justify-between items-center gap-3">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] text-white flex items-center justify-center shadow-sm">
              <GraduationCap className="w-5 h-5" />
            </span>
            <div>
              <span className="text-lg font-black text-slate-900 dark:text-white tracking-tight block leading-none">
                VINAYAK
              </span>
              <span className="text-[9px] font-bold text-accentCyan tracking-[0.2em] uppercase mt-0.5 block leading-none">
                TUITION CLASSES
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links (lg+) */}
          <nav className="hidden lg:flex items-center gap-7">
            {navItems.map((item) => {
              const isActive = currentActive === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={`relative py-1 text-sm font-bold transition-colors ${
                    isActive
                      ? 'text-[#8B5CF6]'
                      : 'text-slate-700 dark:text-slate-200 hover:text-[#8B5CF6]'
                  }`}
                >
                  {item.name}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#8B5CF6]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Right Controls (lg+) */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            {/* Compact EN|GJ Pill */}
            <div className="flex items-center bg-white/70 dark:bg-slate-900/60 p-0.5 rounded-full border border-slate-200/80 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setLanguage('EN')}
                className={`text-[11px] font-black px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                  language === 'EN' ? 'bg-[#8B5CF6] text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('GJ')}
                className={`text-[11px] font-black px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                  language === 'GJ' ? 'bg-[#8B5CF6] text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                GJ
              </button>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Theme"
              className="w-9 h-9 rounded-full border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            <AuthSlot loginHref="/login-select" getDashboardHref={getDashboardHref} isGj={isGj} />

            <Link
              href={applyHref}
              className="rounded-xl px-4 py-2 text-xs font-black bg-[#8B5CF6] hover:bg-[#7C3AED] text-white shadow-sm transition-colors"
            >
              {t('navApplyNow')}
            </Link>
          </div>

          {/* Mobile Right Controls (<lg) */}
          <div className="flex items-center gap-1.5 lg:hidden">
            <div className="flex items-center bg-white/70 dark:bg-slate-900/60 p-0.5 rounded-full border border-slate-200/80 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setLanguage('EN')}
                className={`text-[10px] font-black px-2 py-1 rounded-full transition-colors cursor-pointer ${
                  language === 'EN' ? 'bg-[#8B5CF6] text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('GJ')}
                className={`text-[10px] font-black px-2 py-1 rounded-full transition-colors cursor-pointer ${
                  language === 'GJ' ? 'bg-[#8B5CF6] text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                GJ
              </button>
            </div>

            <AuthSlot loginHref="/login-select" getDashboardHref={getDashboardHref} isGj={isGj} />

            <button
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label="Menu"
              className="w-9 h-9 rounded-full bg-[#8B5CF6] text-white flex items-center justify-center shadow-sm cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Right-Side Sheet (CSS transform 200ms, no framer-motion) */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/40 z-40 lg:hidden"
        />
      )}
      <aside
        aria-hidden={!isOpen}
        className={`fixed right-0 top-0 bottom-0 w-[84%] max-w-sm z-50 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-l border-slate-200 dark:border-slate-800 p-5 flex flex-col justify-between overflow-y-auto transition-transform duration-200 ease-out lg:hidden ${
          isOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none'
        }`}
      >
        <div className="space-y-5">
          {/* Sheet Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
            <Link href="/" onClick={() => setIsOpen(false)} className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] text-white flex items-center justify-center">
                <GraduationCap className="w-5 h-5" />
              </span>
              <div>
                <span className="text-base font-black text-slate-900 dark:text-white tracking-tight block leading-none">
                  VINAYAK
                </span>
                <span className="text-[9px] font-bold text-accentCyan tracking-[0.2em] uppercase mt-0.5 block leading-none">
                  TUITION CLASSES
                </span>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close"
              className="w-9 h-9 rounded-full border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* 5 Big Rows */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const IconComp = item.icon;
              const isActive = currentActive === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-3 rounded-2xl text-sm font-bold transition-colors ${
                    isActive
                      ? 'bg-[#8B5CF6]/10 text-[#8B5CF6]'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <IconComp className="w-4 h-4" />
                    <span>{item.name}</span>
                  </span>
                  <ChevronRight className="w-4 h-4 opacity-60" />
                </Link>
              );
            })}
          </nav>

          {/* Full-width Primary Apply Now */}
          <Link
            href={applyHref}
            onClick={() => setIsOpen(false)}
            className="w-full py-3.5 rounded-2xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-black text-sm text-center block shadow-md shadow-[#8B5CF6]/20"
          >
            {t('navApplyNow')}
          </Link>

          <div className="border-t border-slate-200 dark:border-slate-800 pt-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              <span>{theme === 'light' ? (isGj ? 'ડાર્ક' : 'Dark') : (isGj ? 'લાઇટ' : 'Light')}</span>
            </button>

            <div className="flex items-center bg-slate-100 dark:bg-slate-900 p-0.5 rounded-full border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setLanguage('EN')}
                className={`text-xs font-black px-2.5 py-1 rounded-full cursor-pointer ${
                  language === 'EN' ? 'bg-[#8B5CF6] text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('GJ')}
                className={`text-xs font-black px-2.5 py-1 rounded-full cursor-pointer ${
                  language === 'GJ' ? 'bg-[#8B5CF6] text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                GJ
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Outline Call Button */}
        <a
          href="tel:+919228174188"
          className="mt-6 w-full py-3 rounded-2xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold text-sm flex items-center justify-center gap-2"
        >
          <Phone className="w-4 h-4 text-[#8B5CF6]" />
          <span>{t('navCallBtn')}</span>
        </a>
      </aside>
    </>
  );
}
