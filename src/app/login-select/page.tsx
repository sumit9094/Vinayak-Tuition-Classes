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
      title: isGj ? 'વિદ્યાર્થી પોર્ટલ' : 'Student Portal',
      subtitle: isGj ? 'હાજરી, ગુણ અને ફી જુઓ' : 'Attendance, marks & fees',
      icon: User,
      target: '/login',
      primary: true,
    },
    {
      id: 'teacher',
      title: isGj ? 'શિક્ષક / ફેકલ્ટી' : 'Teacher',
      subtitle: isGj ? 'હાજરી અને ગુણ ઉમેરો' : 'Record attendance & marks',
      icon: Briefcase,
      target: '/login?role=teacher',
      primary: false,
    },
    {
      id: 'admin',
      title: isGj ? 'એડમિન પોર્ટલ' : 'Admin',
      subtitle: isGj ? 'વિદ્યાર્થી, ફી અને સેટિંગ્સ' : 'Manage students, fees & settings',
      icon: ShieldCheck,
      target: '/login?role=admin',
      primary: false,
    },
  ];

  return (
    <AuthCard title={isGj ? 'કોણ લોગિન કરી રહ્યું છે?' : 'Choose Portal'}>
      <div className="space-y-4">
        {roles.map((role) => {
          const Icon = role.icon;
          return (
            <button
              key={role.id}
              onClick={() => router.push(role.target)}
              className={`w-full min-h-[72px] p-4 rounded-2xl text-left flex items-center justify-between gap-4 transition-colors ${
                role.primary
                  ? 'bg-[#8B5CF6] text-white hover:bg-[#7C3AED]'
                  : 'bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white hover:border-[#8B5CF6]'
              }`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                    role.primary
                      ? 'bg-white/20 text-white'
                      : 'bg-[#8B5CF6]/10 text-[#8B5CF6]'
                  }`}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-base font-bold">{role.title}</div>
                  <div
                    className={`text-xs mt-0.5 ${
                      role.primary ? 'text-white/80' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {role.subtitle}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 shrink-0 opacity-75" />
            </button>
          );
        })}
      </div>
    </AuthCard>
  );
}
