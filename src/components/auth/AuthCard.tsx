'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import { Sun, Moon, ArrowLeft } from 'lucide-react';

interface AuthCardProps {
  children: React.ReactNode;
  title: string;
  floatingHeader?: boolean;
}

export default function AuthCard({ children, title, floatingHeader = false }: AuthCardProps) {
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-[100dvh] w-full flex flex-col justify-center items-center py-6 sm:py-10 px-4 sm:px-6 lg:px-8 relative overflow-x-hidden app-bg text-slate-900 dark:text-white transition-colors duration-300">

      {/* Floating Header Mode (Used on Login Page) */}
      {floatingHeader && (
        <>
          {/* Floating Settings Panel */}
          <div className="absolute top-4 sm:top-6 right-4 sm:right-6 flex items-center space-x-2 z-50">
            {/* Language selector */}
            <div className="flex items-center glass p-1 rounded-full shadow-sm px-1">
              <button
                type="button"
                onClick={() => setLanguage('EN')}
                className={`text-[10px] font-black px-2 py-0.5 rounded-full transition-all cursor-pointer ${
                  language === 'EN'
                    ? 'bg-[#8B5CF6] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('GJ')}
                className={`text-[10px] font-black px-2 py-0.5 rounded-full transition-all cursor-pointer ${
                  language === 'GJ'
                    ? 'bg-[#8B5CF6] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                ગુજરાતી
              </button>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="w-9 h-9 rounded-full glass flex items-center justify-center text-slate-700 dark:text-slate-200 shadow-sm focus:outline-none cursor-pointer"
              aria-label="Toggle Theme"
            >
              {theme === 'light' ? <Moon className="w-4 h-4 text-slate-700" /> : <Sun className="w-4 h-4 text-amber-400" />}
            </button>
          </div>

          {/* Floating Back Button (icon-only) */}
          <div className="absolute top-4 sm:top-6 left-4 sm:left-6 z-50">
            <Link
              href="/"
              aria-label={language === 'GJ' ? 'પાછળ' : 'Back'}
              className="w-9 h-9 rounded-full glass inline-flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-[#8B5CF6] shadow-sm cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>
        </>
      )}

      <div className="w-full max-w-md relative z-10 my-auto space-y-4 sm:space-y-5">
        {/* Stacked Header Bar Mode (Used on Register Page & tall forms) */}
        {!floatingHeader && (
          <div className="flex items-center justify-between w-full gap-2 px-1">
            {/* Back Button (icon-only) */}
            <Link
              href="/"
              aria-label={language === 'GJ' ? 'પાછળ' : 'Back'}
              className="w-9 h-9 rounded-full glass inline-flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-[#8B5CF6] shadow-sm cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>

            {/* Right Panel: Language Selector & Theme Toggle */}
            <div className="flex items-center space-x-2 shrink-0">
              {/* Language selector */}
              <div className="flex items-center glass p-1 rounded-full shadow-sm px-1">
                <button
                  type="button"
                  onClick={() => setLanguage('EN')}
                  className={`text-[10px] font-black px-2 py-0.5 rounded-full transition-all cursor-pointer ${
                    language === 'EN'
                      ? 'bg-[#8B5CF6] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('GJ')}
                  className={`text-[10px] font-black px-2 py-0.5 rounded-full transition-all cursor-pointer ${
                    language === 'GJ'
                      ? 'bg-[#8B5CF6] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  ગુજરાતી
                </button>
              </div>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                className="w-9 h-9 rounded-full glass flex items-center justify-center text-slate-700 dark:text-slate-200 shadow-sm focus:outline-none cursor-pointer"
                aria-label="Toggle Theme"
              >
                {theme === 'light' ? <Moon className="w-4 h-4 text-slate-700" /> : <Sun className="w-4 h-4 text-amber-400" />}
              </button>
            </div>
          </div>
        )}

        {/* Main Form Card Container */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="glass glass-liquid rounded-3xl p-6 sm:p-8 shadow-2xl"
        >
          {/* Logo / Brand Header */}
          <div className="flex flex-col items-center mb-6 sm:mb-8">
            <Link href="/" className="text-center group">
              <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight block">VINAYAK</span>
              <span className="text-[10px] sm:text-[11px] font-bold text-accentCyan tracking-[0.25em] uppercase -mt-1 block">
                Tuition Classes
              </span>
            </Link>
            <h2 className="mt-4 sm:mt-6 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white text-center">
              {title}
            </h2>
          </div>

          {/* Form Content */}
          {children}
        </motion.div>
      </div>
    </div>
  );
}
