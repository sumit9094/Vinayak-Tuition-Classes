'use client';

import Image from 'next/image';
import { Phone, ArrowRight, BookOpen, Briefcase, MapPin, GraduationCap } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function Hero() {
  const { t } = useLanguage();

  return (
    <section id="home" className="app-bg pt-5 pb-8 scroll-mt-20">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 items-center gap-5 md:gap-10">
        {/* Text Column */}
        <div className="text-left space-y-4">
          {/* 1. Admissions Pill */}
          <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-black bg-[#8B5CF6]/10 text-[#8B5CF6] border border-[#8B5CF6]/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>{t('heroAdmissionsPill')}</span>
          </div>

          {/* 2. 3-line H1 */}
          <h1 className="text-5xl sm:text-6xl font-black tracking-tight leading-[1.05] text-slate-900 dark:text-white">
            {t('heroTitleLine1')}
            <br />
            {t('heroTitleLine2')}
            <br />
            <span className="text-[#8B5CF6]">{t('heroTitleLine3')}</span>
          </h1>

          {/* 3. One gray line */}
          <p className="text-sm sm:text-base font-semibold text-slate-500 dark:text-slate-400">
            {t('heroOneLine')}
          </p>

          {/* 4. Buttons row */}
          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href="#admission"
              className="inline-flex items-center gap-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-black rounded-2xl px-6 py-3.5 shadow-lg shadow-[#8B5CF6]/30 text-sm sm:text-base transition-colors"
            >
              <span>{t('heroApplyNow')}</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <a
              href="tel:+919228174188"
              className="inline-flex items-center gap-2 border border-slate-300 dark:border-slate-700 rounded-2xl px-4 py-3.5 font-bold text-slate-800 dark:text-slate-200 hover:border-[#8B5CF6] text-sm sm:text-base transition-colors"
            >
              <Phone className="w-4 h-4 text-[#8B5CF6]" />
              <span>{t('heroCallBtn')}</span>
            </a>
          </div>

          {/* 5. 3 Glass Chips */}
          <div className="flex flex-wrap gap-2 pt-1">
            <span className="glass rounded-full px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#8B5CF6]" />
              <span>{t('heroChipStd')}</span>
            </span>
            <span className="glass rounded-full px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-[#8B5CF6]" />
              <span>{t('heroChipCommerce')}</span>
            </span>
            <span className="glass rounded-full px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#8B5CF6]" />
              <span>{t('heroChipBranches')}</span>
            </span>
          </div>
        </div>

        {/* Photo Column (Compact) */}
        <div className="relative mx-auto w-[56%] max-w-[220px] aspect-[4/5] max-h-[280px] rounded-3xl overflow-hidden border border-white/60 dark:border-white/10 shadow-xl shadow-[#8B5CF6]/15 md:w-full md:max-w-[380px] md:max-h-[460px]">
          <Image
            src="/hero-main.jpg"
            alt="Chirag Sir, Vinayak Tuition Classes"
            fill
            priority
            sizes="(max-width: 768px) 60vw, 380px"
            className="object-cover object-top"
          />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#4C1D95]/45 to-transparent" />
          <div className="absolute left-3 bottom-3 glass rounded-2xl px-2.5 py-1.5 flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-[#8B5CF6] text-white flex items-center justify-center shrink-0">
              <GraduationCap className="w-3.5 h-3.5" />
            </div>
            <div className="text-left">
              <p className="font-black text-xs text-slate-900 dark:text-white leading-tight">
                {t('heroFacultyName')}
              </p>
              <p className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 leading-tight">
                {t('heroFacultyRole')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
