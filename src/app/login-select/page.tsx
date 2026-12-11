'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { User, Briefcase, ShieldCheck, ChevronRight } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import AuthCard from '@/components/auth/AuthCard';

export default function LoginSelectPage() {
  const { language } = useLanguage();
  const router = useRouter();
  const isGj = language === 'GJ';

  const roles = [
    {
      id: 'student',
      title: isGj ? 'વિદ્યાર્થી' : 'Student',
      icon: User,
      target: '/login',
      primary: true,
    },
    {
      id: 'teacher',
      title: isGj ? 'શિક્ષક' : 'Teacher',
      icon: Briefcase,
      target: '/login?role=teacher',
      primary: false,
    },
    {
      id: 'admin',
      title: isGj ? 'એડમિનિસ્ટ્રેટર' : 'Administrator',
      icon: ShieldCheck,
      target: '/login?role=admin',
      primary: false,
    },
  ];

  return (
    <AuthCard title={isGj ? 'પોર્ટલ પસંદ કરો' : 'Select Portal'}>
      <div className="space-y-3">
        {roles.map((role) => {
          const Icon = role.icon;
          return (
            <button
              key={role.id}
              onClick={() => router.push(role.target)}
              className={`w-full min-h-[52px] px-4 py-3 rounded-xl text-left flex items-center justify-between gap-3 transition-colors ${
                role.primary
                  ? 'bg-[#8B5CF6] text-white hover:bg-[#7C3AED]'
                  : 'bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white hover:border-[#8B5CF6]'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-5 h-5 shrink-0 ${
                    role.primary ? 'text-white' : 'text-[#8B5CF6]'
                  }`}
                />
                <span className="text-sm font-bold">{role.title}</span>
              </div>
              <ChevronRight className="w-4 h-4 shrink-0 opacity-75" />
            </button>
          );
        })}
      </div>
    </AuthCard>
  );
}
