'use client';

import { Languages } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function Medium() {
  const { t } = useLanguage();

  return (
    <section className="py-6 bg-slate-50 dark:bg-darkObsidian border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-4xl mx-auto px-4 flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">
        <span className="inline-flex items-center gap-1.5 text-[#8B5CF6]">
          <Languages className="w-4 h-4" />
          <span>{t('mediumTitle')}:</span>
        </span>
        <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {t('mediumEnglishTitle')}
        </span>
        <span className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {t('mediumGujaratiTitle')}
        </span>
      </div>
    </section>
  );
}
