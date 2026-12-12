'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User, Briefcase, Shield, ChevronRight, ArrowLeft, Sun, Moon } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { useTheme } from '@/context/ThemeContext';

export default function LoginSelectPage() {
  const { language, setLanguage } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();

  const isGj = language === 'GJ';

  const roles = [
    {
      id: 'student',
      title: isGj ? 'વિદ્યાર્થી' : 'Student',
      icon: User,
      color: 'from-blue-500 to-indigo-600',
      target: '/login',
    },
    {
      id: 'teacher',
      title: isGj ? 'શિક્ષક' : 'Teacher',
      icon: Briefcase,
      color: 'from-purple-500 to-indigo-600',
      target: '/login?role=teacher',
    },
  ];

  return (
    <div className="min-h-[100dvh] app-bg text-slate-900 dark:text-white flex flex-col px-4 py-4">
      {/* Top Row: Icon-only Back + Language Pill & Theme Toggle */}
      <div className="flex items-center justify-between w-full max-w-md mx-auto">
        <Link
          href="/"
          aria-label={isGj ? 'પાછળ' : 'Back'}
          className="w-9 h-9 rounded-full glass flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-[#8B5CF6] shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <div className="flex items-center gap-2">
          <div className="flex items-center glass p-1 rounded-full shadow-sm px-1">
            <button
              type="button"
              onClick={() => setLanguage('EN')}
              className={`text-[10px] font-black px-2 py-0.5 rounded-full transition-all cursor-pointer ${
                language === 'EN'
                  ? 'bg-[#8B5CF6] text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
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
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              ગુજરાતી
            </button>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle Theme"
            className="w-9 h-9 rounded-full glass flex items-center justify-center text-slate-700 dark:text-slate-200 shadow-sm cursor-pointer"
          >
            {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4 text-amber-400" />}
          </button>
        </div>
      </div>

      {/* Vertically Centered Card */}
      <div className="flex-1 flex flex-col items-center justify-center py-6">
        <div className="glass glass-liquid rounded-3xl p-5 w-full max-w-sm mx-auto space-y-5">
          <div className="text-center">
            <Link href="/" className="inline-block">
              <span className="text-2xl font-black text-slate-900 dark:text-white tracking-tight block">VINAYAK</span>
              <span className="text-[10px] font-bold text-accentCyan tracking-[0.25em] uppercase -mt-1 block">
                Tuition Classes
              </span>
            </Link>
            <h1 className="mt-4 text-lg font-black text-slate-900 dark:text-white">
              {isGj ? 'કોણ લૉગિન કરે છે?' : "Who's logging in?"}
            </h1>
          </div>

          <div className="space-y-2.5">
            {roles.map((role) => {
              const Icon = role.icon;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => router.push(role.target)}
                  className="w-full p-3.5 rounded-2xl bg-white/70 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between active:scale-[0.98] transition-transform cursor-pointer group"
                >
                  <div className="flex items-center gap-3.5">
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${role.color} text-white shadow-sm shrink-0`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-base font-black text-slate-900 dark:text-white">
                      {role.title}
                    </span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-[#8B5CF6] transition-colors shrink-0" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Muted Admin Login Link */}
        <Link
          href="/login?role=admin"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#8B5CF6] transition-colors"
        >
          <Shield className="w-3.5 h-3.5" />
          <span>{isGj ? 'એડમિન લૉગિન' : 'Admin login'}</span>
        </Link>
      </div>
    </div>
  );
}
