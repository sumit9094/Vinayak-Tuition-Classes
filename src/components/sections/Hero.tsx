'use client';

import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function Hero() {
  const { t } = useLanguage();

  return (
    <section
      id="home"
      className="pt-24 pb-16 sm:pt-32 sm:pb-24 bg-slate-50 dark:bg-darkObsidian transition-colors duration-300"
    >
      <div className="max-w-5xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
        {/* Left Content: One clear headline, short subtitle, ONE primary action */}
        <div className="space-y-6 text-left">
          <h1 className="text-3xl sm:text-5xl font-black leading-tight text-slate-900 dark:text-white tracking-tight">
            {t('heroTitlePart1')}{' '}
            <span className="text-[#8B5CF6]">{t('heroTitlePart2')}</span>{' '}
            {t('heroTitlePart3')}
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
            {t('heroSubtitle')}
          </p>

          <div>
            <a
              href="#admission"
              className="inline-flex items-center justify-center gap-2 min-h-[52px] px-8 rounded-2xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-bold text-base shadow-sm transition-colors w-full sm:w-auto"
            >
              <span>{t('heroJoinNow')}</span>
              <ArrowRight className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Right Image */}
        <div className="flex justify-center">
          <Image
            src="/hero-main.jpg"
            alt="Vinayak Tuition Classes"
            width={480}
            height={560}
            priority
            className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm object-cover"
          />
        </div>
      </div>
    </section>
  );
}
