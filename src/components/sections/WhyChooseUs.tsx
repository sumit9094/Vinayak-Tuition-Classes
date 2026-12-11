'use client';

import React from 'react';
import { GraduationCap, Users, Languages, LineChart } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import SectionHeading from '../ui/SectionHeading';

export default function WhyChooseUs() {
  const { language } = useLanguage();
  const isGj = language === 'GJ';

  const features = [
    {
      icon: GraduationCap,
      titleEN: 'Experienced Faculty',
      titleGJ: 'અનુભવી શિક્ષકો',
      descEN: 'Qualified teachers with deep subject expertise.',
      descGJ: 'વિષયના ગહન જ્ઞાન અને અનુભવ સાથે લાયક શિક્ષકો.',
    },
    {
      icon: Users,
      titleEN: 'Small Batches',
      titleGJ: 'નાની બેચ',
      descEN: 'Individual attention and clear doubt resolution.',
      descGJ: 'દરેક વિદ્યાર્થીને વ્યક્તિગત માર્ગદર્શન.',
    },
    {
      icon: Languages,
      titleEN: 'English & Gujarati',
      titleGJ: 'બંને માધ્યમ',
      descEN: 'Dedicated batches for both mediums.',
      descGJ: 'અંગ્રેજી અને ગુજરાતી માધ્યમ માટે અલગ બેચ.',
    },
    {
      icon: LineChart,
      titleEN: 'Regular Tests',
      titleGJ: 'નિયમિત ટેસ્ટ',
      descEN: 'Chapter-wise tests and parent progress reports.',
      descGJ: 'નિયમિત પ્રકરણ મુજબ ટેસ્ટ અને પ્રગતિ પત્રક.',
    },
  ];

  return (
    <section className="py-16 bg-white dark:bg-slate-950 border-y border-slate-200 dark:border-slate-800">
      <div className="max-w-5xl mx-auto px-4">
        <SectionHeading
          title={isGj ? 'શા માટે વિનાયક ટ્યુશન ક્લાસીસ?' : 'Why Choose Vinayak?'}
          subtitle={
            isGj
              ? 'ધોરણ ૧ થી ૧૨ ના વિદ્યાર્થીઓ માટે ગુણવત્તાયુક્ત શિક્ષણ.'
              : 'Systematic coaching for Std. 1 to 12 students.'
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-6 flex items-start gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-[#8B5CF6]/10 text-[#8B5CF6] flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {isGj ? item.titleGJ : item.titleEN}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {isGj ? item.descGJ : item.descEN}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
