'use client';

import { ArrowRight, Phone, GraduationCap, Users, LineChart } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function Hero() {
  const { language, t } = useLanguage();
  const isGj = language === 'GJ';

  const highlights = [
    { icon: GraduationCap, label: isGj ? 'અનુભવી શિક્ષકો' : 'Expert Faculty' },
    { icon: Users, label: isGj ? 'નાની બેચ' : 'Small Batches' },
    { icon: LineChart, label: isGj ? 'નિયમિત ટેસ્ટ' : 'Regular Tests' },
  ];

  return (
    <section
      id="home"
      className="pt-20 pb-10 sm:pt-24 sm:pb-14 bg-slate-50 dark:bg-darkObsidian transition-colors duration-300"
    >
      <div className="max-w-4xl mx-auto px-4 space-y-6 text-left sm:text-center">
        <div className="space-y-3">
          <h1 className="text-3xl sm:text-5xl font-black leading-tight text-slate-900 dark:text-white tracking-tight">
            {t('heroTitlePart1')}{' '}
            <span className="text-[#8B5CF6]">{t('heroTitlePart2')}</span>{' '}
            {t('heroTitlePart3')}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-lg sm:mx-auto leading-relaxed">
            {t('heroSubtitle')}
          </p>
        </div>

        {/* Best 3 points from Why Choose Us as small icons */}
        <div className="flex flex-wrap sm:justify-center gap-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
          {highlights.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="inline-flex items-center gap-1.5">
                <Icon className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                <span>{item.label}</span>
              </div>
            );
          })}
        </div>

        {/* Call Now + Apply Now buttons */}
        <div className="flex flex-col sm:flex-row sm:justify-center gap-3">
          <a
            href="#admission"
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-bold text-sm transition-colors"
          >
            <span>{isGj ? 'હવે અરજી કરો' : 'Apply Now'}</span>
            <ArrowRight className="w-4 h-4" />
          </a>

          <a
            href="tel:+919228174188"
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold text-sm hover:border-[#8B5CF6] transition-colors"
          >
            <Phone className="w-4 h-4 text-[#8B5CF6]" />
            <span>{isGj ? 'કોલ કરો' : 'Call Now'}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
