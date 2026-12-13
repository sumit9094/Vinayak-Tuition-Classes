'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import SectionHeader from '@/components/home/SectionHeader';

const SLIDES = [
  { src: '/img/std-12-2025.jpeg', label: 'Std. 12' },
  { src: '/img/std-10-2025.jpeg', label: 'Std. 10' },
];

export default function Toppers() {
  const { t } = useLanguage();
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen]);

  return (
    <section className="py-10 sm:py-14 bg-white dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 text-left">
        <div className="flex items-end justify-between gap-3 mb-6">
          <div className="[&>div]:mb-0">
            <SectionHeader eyebrow={t('toppersEyebrow')} title={t('toppersTitle')} />
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {SLIDES.map((slide, idx) => (
              <button
                key={slide.src}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`px-3 py-1 rounded-full text-xs font-black transition-colors cursor-pointer ${
                  activeIdx === idx
                    ? 'bg-[#8B5CF6] text-white'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
                }`}
              >
                {slide.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          className="w-full rounded-2xl bg-[#F5F3FF] dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden p-3 sm:p-4 cursor-pointer block"
        >
          <div className="relative w-full h-[260px] sm:h-[380px]">
            <Image
              src={SLIDES[activeIdx].src}
              alt={`${SLIDES[activeIdx].label} Toppers - Vinayak Tuition Classes`}
              fill
              sizes="(max-width: 768px) 100vw, 960px"
              className="object-contain"
            />
          </div>
        </button>
      </div>

      {lightboxOpen && (
        <div
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div onClick={(e) => e.stopPropagation()} className="relative w-full max-w-4xl h-[85vh]">
            <Image
              src={SLIDES[activeIdx].src}
              alt={`${SLIDES[activeIdx].label} Toppers - Vinayak Tuition Classes`}
              fill
              sizes="100vw"
              className="object-contain max-h-[90vh]"
            />
          </div>
        </div>
      )}
    </section>
  );
}
