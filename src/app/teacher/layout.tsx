'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LogOut, Sun, Moon, Menu, X, Home, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import NotificationOptIn from '@/components/NotificationOptIn';
import { DashboardSkeleton } from '@/components/ui/Skeleton';

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  const { user, logout, isLoading } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && (!user || user.type !== 'staff' || (user.role !== 'teacher' && user.role !== 'admin'))) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  if (isLoading || !user || user.type !== 'staff' || (user.role !== 'teacher' && user.role !== 'admin')) {
    return <DashboardSkeleton />;
  }

  const handleSignOut = () => {
    setMenuOpen(false);
    logout();
    router.push('/login-select');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-darkObsidian dark:text-white transition-colors duration-300">
      {/* Strictly max 3 header elements: Brand, EN/GJ Toggle, Menu */}
      <header className="sticky top-0 z-40 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-3xl mx-auto h-full px-4 flex justify-between items-center gap-4">
          <Link href="/" className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
            VINAYAK
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLanguage(language === 'EN' ? 'GJ' : 'EN')}
              className="min-h-[44px] px-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-white hover:bg-[#8B5CF6] hover:text-white transition-colors"
              aria-label="Toggle Language"
            >
              {language === 'EN' ? 'EN / GJ' : 'GJ / EN'}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#8B5CF6] text-white hover:bg-[#7C3AED] transition-colors"
              aria-label="Open Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-over Menu Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-[9998] bg-slate-950/60 flex justify-end">
          <div className="w-full max-w-xs bg-white dark:bg-slate-900 h-full p-6 flex flex-col justify-between border-l border-slate-200 dark:border-slate-800">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <p className="text-base font-bold text-slate-900 dark:text-white">{user.name}</p>
                  <p className="text-xs text-slate-500">{user.subject || 'Faculty'}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800"
                  aria-label="Close Menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2">
                {user.role === 'admin' && (
                  <Link
                    href="/admin/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="w-full min-h-[48px] px-4 rounded-xl flex items-center gap-3 text-sm font-bold text-[#8B5CF6] hover:bg-[#8B5CF6]/10"
                  >
                    <ShieldCheck className="w-5 h-5" />
                    <span>{language === 'GJ' ? 'એડમિન ડેશબોર્ડ' : 'Admin Dashboard'}</span>
                  </Link>
                )}

                <Link
                  href="/"
                  onClick={() => setMenuOpen(false)}
                  className="w-full min-h-[48px] px-4 rounded-xl flex items-center gap-3 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Home className="w-5 h-5 text-[#8B5CF6]" />
                  <span>{language === 'GJ' ? 'હોમ પેજ' : 'Public Website'}</span>
                </Link>

                <button
                  type="button"
                  onClick={toggleTheme}
                  className="w-full min-h-[48px] px-4 rounded-xl flex items-center justify-between text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
                  {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5 text-amber-400" />}
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="w-full min-h-[48px] px-4 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 font-bold text-sm flex items-center justify-center gap-2 hover:bg-red-500/20"
            >
              <LogOut className="w-4 h-4" />
              <span>{t('authLogoutBtn')}</span>
            </button>
          </div>
        </div>
      )}

      <main className="flex-grow flex flex-col">{children}</main>
      <NotificationOptIn />
    </div>
  );
}
