'use client';

import { useState } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import SectionHeader from '@/components/home/SectionHeader';
import Toppers from '@/components/home/Toppers';

export default function About() {
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <section id="about-us" className="app-bg py-10 sm:py-14 scroll-mt-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 text-left">
          <SectionHeader title={t('aboutShortTitle')} />

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm p-5 space-y-3">
            <h3 className="text-lg font-black text-slate-900 dark:text-white">
              {t('aboutHeading')}
            </h3>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
              {t('aboutP1')}
            </p>
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
              {t('aboutP2')}
            </p>
            {expanded && (
              <p className="text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
                {t('aboutP3')}
              </p>
            )}
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="text-xs font-black text-[#8B5CF6] hover:underline cursor-pointer"
            >
              {expanded ? t('readLess') : t('readMore')}
            </button>
          </div>
        </div>
      </section>

      <Toppers />
    </>
  );
}
