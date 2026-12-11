'use client';

import SectionHeading from '../ui/SectionHeading';
import { useLanguage } from '@/context/LanguageContext';

export default function Medium() {
  const { t } = useLanguage();

  return (
    <section className="py-16 bg-slate-50 dark:bg-darkObsidian">
      <div className="max-w-5xl mx-auto px-4">
        <SectionHeading title={t('mediumTitle')} subtitle={t('mediumSubtitle')} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 text-center space-y-2">
            <h3 className="text-2xl font-black text-[#8B5CF6]">{t('mediumEnglishTitle')}</h3>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              {t('mediumEnglishDesc')}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 text-center space-y-2">
            <h3 className="text-2xl font-black text-[#8B5CF6]">{t('mediumGujaratiTitle')}</h3>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              {t('mediumGujaratiDesc')}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
