'use client';

import React, { useState } from 'react';
import { GraduationCap, Users, Languages, LineChart, Info } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import SectionHeader from '@/components/home/SectionHeader';

export default function WhyChooseUs() {
  const { language, t } = useLanguage();
  const isGj = language === 'GJ';
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  const features = [
    {
      icon: GraduationCap,
      color: 'bg-[#8B5CF6]/10 text-[#8B5CF6]',
      titleEN: 'Experienced Faculty',
      titleGJ: 'અનુભવી શિક્ષકો',
      shortEN: 'Subject experts with proven teaching methods.',
      shortGJ: 'અનુભવી અને વિષય નિષ્ણાત શિક્ષકો.',
      descEN: 'Qualified teachers with deep subject expertise and years of proven teaching methodology.',
      descGJ: 'વિષયના ગહન જ્ઞાન અને અનુભવ સાથે લાયક શિક્ષકોનું સચોટ માર્ગદર્શન.',
    },
    {
      icon: Users,
      color: 'bg-emerald-500/10 text-emerald-500',
      titleEN: 'Small Batches',
      titleGJ: 'નાની બેચ',
      shortEN: 'Personal attention and clear doubt solving.',
      shortGJ: 'દરેક વિદ્યાર્થી પર વ્યક્તિગત ધ્યાન.',
      descEN: 'Small batch sizes to ensure individual attention and clear doubt resolution for every student.',
      descGJ: 'દરેક વિદ્યાર્થીને વ્યક્તિગત માર્ગદર્શન અને પ્રશ્નોના નિવારણ માટે મર્યાદિત સંખ્યા.',
    },
    {
      icon: Languages,
      color: 'bg-blue-500/10 text-blue-500',
      titleEN: 'Bilingual Teaching',
      titleGJ: 'બંને માધ્યમ',
      shortEN: 'Dedicated English and Gujarati medium batches.',
      shortGJ: 'અંગ્રેજી અને ગુજરાતી માધ્યમની અલગ બેચ.',
      descEN: 'Dedicated English & Gujarati Medium batches tailored to respective curriculum requirements.',
      descGJ: 'અંગ્રેજી અને ગુજરાતી માધ્યમના વિદ્યાર્થીઓ માટે અલગ અનુકૂળ બેચ.',
    },
    {
      icon: LineChart,
      color: 'bg-amber-500/10 text-amber-500',
      titleEN: 'Result Focused',
      titleGJ: 'પરિણામલક્ષી',
      shortEN: 'Regular weekly tests and parent updates.',
      shortGJ: 'નિયમિત સાપ્તાહિક ટેસ્ટ અને પ્રગતિ રિપોર્ટ.',
      descEN: 'Regular chapter-wise unit tests, performance analysis, and transparent parent reporting.',
      descGJ: 'નિયમિત પ્રકરણ મુજબ ટેસ્ટ, પ્રગતિ પત્રક અને વાલીઓ સાથે પારદર્શક સંવાદ.',
    },
  ];

  return (
    <section className="py-10 sm:py-14 bg-white dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 text-left">
        <SectionHeader eyebrow={t('whyEyebrow')} title={t('whySectionTitle')} />

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {features.map((item, idx) => {
            const IconComp = item.icon;
            const isOpen = expandedIdx === idx;
            return (
              <div
                key={idx}
                onClick={() => setExpandedIdx(isOpen ? null : idx)}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm p-4 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2.5">
                    <div className={`p-2 rounded-xl ${item.color} shrink-0`}>
                      <IconComp className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    <Info className={`w-3.5 h-3.5 shrink-0 mt-1 ${isOpen ? 'text-[#8B5CF6]' : 'text-slate-400'}`} />
                  </div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white leading-snug">
                    {isGj ? item.titleGJ : item.titleEN}
                  </h3>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                    {isGj ? item.shortGJ : item.shortEN}
                  </p>
                  {isOpen && (
                    <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300 mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 leading-relaxed">
                      {isGj ? item.descGJ : item.descEN}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
