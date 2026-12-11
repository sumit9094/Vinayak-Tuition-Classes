'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Menu } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import NotificationOptIn from '@/components/NotificationOptIn';
import { DashboardSkeleton } from '@/components/ui/Skeleton';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const { language, setLanguage } = useLanguage();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && (!user || user.type !== 'staff' || user.role !== 'admin')) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  if (isLoading || !user || user.type !== 'staff' || user.role !== 'admin') {
    return <DashboardSkeleton />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-darkObsidian dark:text-white transition-colors duration-300">
      {/* Strictly max 3 header elements: Brand, EN/GJ Toggle, Menu */}
      <header className="sticky top-0 z-40 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-5xl mx-auto h-full px-4 flex justify-between items-center gap-4">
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
              onClick={() => window.dispatchEvent(new CustomEvent('toggle-admin-drawer'))}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#8B5CF6] text-white hover:bg-[#7C3AED] transition-colors"
              aria-label="Open Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-grow flex flex-col">{children}</main>
      <NotificationOptIn />
    </div>
  );
}
