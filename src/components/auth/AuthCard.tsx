'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import { Sun, Moon, ArrowLeft } from 'lucide-react';

interface AuthCardProps {
  children: React.ReactNode;
  title: string;
  floatingHeader?: boolean;
}

export default function AuthCard({ children, title }: AuthCardProps) {
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-[100dvh] w-full flex flex-col justify-center items-center py-4 px-4 bg-slate-50 text-slate-900 dark:bg-darkObsidian dark:text-white transition-colors duration-300">
      <div className="w-full max-w-md space-y-4">
        {/* Top Bar: strictly 3 elements (Back, EN/GJ, Theme) */}
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="min-h-[44px] px-4 inline-flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-200 hover:text-[#8B5CF6] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t('authBackHome')}</span>
          </Link>

          <button
            type="button"
            onClick={() => setLanguage(language === 'EN' ? 'GJ' : 'EN')}
            className="min-h-[44px] px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm font-bold text-slate-800 dark:text-white hover:border-[#8B5CF6] transition-colors"
          >
            {language === 'EN' ? 'EN / ગુજરાતી' : 'ગુજરાતી / EN'}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-[#8B5CF6] transition-colors"
            aria-label="Toggle Theme"
          >
            {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5 text-amber-400" />}
          </button>
        </div>

        {/* Main Card */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 bg-white dark:bg-slate-900 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <Link href="/" className="text-xl font-black text-[#8B5CF6] tracking-tight inline-block">
              VINAYAK
            </Link>
            {title && (
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                {title}
              </h1>
            )}
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
