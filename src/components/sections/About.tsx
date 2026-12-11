'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import SectionHeading from '../ui/SectionHeading';
import { useLanguage } from '@/context/LanguageContext';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function About() {
  const { t } = useLanguage();
  const [currentSlide, setCurrentSlide] = useState(0);
  const slides = ['/img/std-12-2025.jpeg', '/img/std-10-2025.jpeg'];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <section id="about-us" className="py-16 bg-slate-50 dark:bg-darkObsidian">
      <div className="max-w-5xl mx-auto px-4">
        <SectionHeading title={t('aboutTitle')} subtitle={t('aboutSubtitle')} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4">
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
              {t('aboutHeading')}
            </h3>
            <div className="space-y-4 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              <p>{t('aboutP1')}</p>
              <p>{t('aboutP2')}</p>
              <p>{t('aboutP3')}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-950 flex items-center justify-center">
              <Image
                src={slides[currentSlide]}
                alt="Vinayak Tuition Academic Achievements"
                width={600}
                height={450}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-[#8B5CF6] transition-colors"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {currentSlide + 1} / {slides.length}
              </span>

              <button
                type="button"
                onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-[#8B5CF6] transition-colors"
                aria-label="Next slide"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
