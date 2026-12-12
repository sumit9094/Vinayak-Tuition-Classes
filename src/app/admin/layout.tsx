'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { LogOut, Sun, Moon, Globe, Shield, Menu, GraduationCap } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';
import NotificationOptIn from '@/components/NotificationOptIn';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, logout, isLoading } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && (!user || user.type !== 'staff' || user.role !== 'admin')) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  // Render a full-page loading spinner while verification is happening
  if (isLoading || !user || user.type !== 'staff' || user.role !== 'admin') {
    return (
      <div className="min-h-screen w-full flex flex-col justify-center items-center bg-slate-50 dark:bg-darkObsidian transition-colors duration-300">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#8B5CF6]"></div>
        <p className="mt-4 text-xs font-semibold text-slate-500 dark:text-slate-400 font-mono">Verifying admin session...</p>
      </div>
    );
  }

  const handleSignOut = () => {
    logout();
    router.push('/login-select');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-darkObsidian dark:text-white transition-colors duration-300">
      {/* Protected Dashboard Header */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-950/60 backdrop-blur-md border-b border-slate-200 dark:border-slate-850 py-3 shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 flex justify-between items-center">
          {/* Left: Logo */}
          <div className="flex items-center space-x-3">
            <Link href="/" className="flex items-center gap-2 group">
              <span className="w-8 h-8 rounded-xl bg-[#8B5CF6]/10 text-[#8B5CF6] flex items-center justify-center"><GraduationCap className="w-4 h-4" /></span>
              <div>
                <span className="text-lg font-black text-slate-900 dark:text-white tracking-tight block">VINAYAK</span>
                <span className="text-[9px] font-bold text-accentCyan tracking-[0.2em] uppercase -mt-1 block">
                  Tuition Classes
                </span>
              </div>
              <div className="hidden md:flex bg-[#8B5CF6]/10 text-[#8B5CF6] text-[9px] font-black uppercase px-2 py-0.5 rounded-full items-center border border-[#8B5CF6]/20">
                <Shield className="w-2.5 h-2.5 mr-1" />
                {language === 'GJ' ? 'એડમિન પોર્ટલ' : 'Admin Portal'}
              </div>
            </Link>
          </div>

          {/* Right: Quick Controls & Menu Drawer Trigger */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Language Selector */}
            <div className="flex items-center bg-slate-100/80 dark:bg-slate-900/60 p-1 rounded-full border border-slate-200 dark:border-slate-800 px-1.5">
              <button
                onClick={() => setLanguage('EN')}
                className={`text-[10px] font-black px-2 py-0.5 rounded-full transition-all ${
                  language === 'EN' ? 'bg-[#8B5CF6] text-white' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage('GJ')}
                className={`text-[10px] font-black px-2 py-0.5 rounded-full transition-all ${
                  language === 'GJ' ? 'bg-[#8B5CF6] text-white' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                GJ
              </button>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-1.5 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900/60 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800/50 transition-colors focus:outline-none cursor-pointer"
              aria-label="Toggle Theme"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            </button>

            {/* User display badge */}
            <span className="hidden sm:inline-block text-xs font-bold text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              {user?.name} ({user?.role})
            </span>

            {/* Menu Drawer Trigger (Right Side) */}
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('toggle-admin-drawer'))}
              className="p-2 rounded-full sm:rounded-xl bg-[#8B5CF6] text-white hover:bg-[#7C3AED] transition-colors shadow-sm flex items-center space-x-1.5 cursor-pointer shrink-0 ml-1"
              title="Open Navigation Drawer"
            >
              <Menu className="w-4 h-4" />
              <span className="text-xs font-black hidden sm:inline-block">{language === 'GJ' ? 'મેનુ' : 'Menu'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow flex flex-col">
        {children}
      </main>
      <NotificationOptIn />
    </div>
  );
}
