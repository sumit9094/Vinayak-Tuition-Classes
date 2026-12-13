'use client';

import { useState } from 'react';
import { Languages, BookOpen } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import SectionHeader from '@/components/home/SectionHeader';

export default function Medium() {
  const { language, t } = useLanguage();
  const isGj = language === 'GJ';
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="py-10 sm:py-14 bg-white dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 text-left">
        <SectionHeader title={t('mediumShortTitle')} />

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm p-4">
            <div className="p-2 rounded-xl bg-[#8B5CF6]/10 text-[#8B5CF6] inline-flex mb-2.5">
              <Languages className="w-5 h-5" />
            </div>
            <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
              {t('mediumEnglishTitle')}
            </h3>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
              {isGj ? 'GSEB અને CBSE માટે સંપૂર્ણ તૈયારી.' : 'Latest syllabus & board prep.'}
            </p>
            {expanded && (
              <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300 mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 leading-relaxed">
                {t('mediumEnglishDesc')}
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm p-4">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500 inline-flex mb-2.5">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
              {t('mediumGujaratiTitle')}
            </h3>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">
              {isGj ? 'સરળ અને ઊંડાણપૂર્વક સમજૂતી.' : 'Clear concepts in Gujarati.'}
            </p>
            {expanded && (
              <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300 mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 leading-relaxed">
                {t('mediumGujaratiDesc')}
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-3 text-xs font-black text-[#8B5CF6] hover:underline cursor-pointer"
        >
          {expanded ? t('readLess') : t('readMore')}
        </button>
      </div>
    </section>
  );
}
