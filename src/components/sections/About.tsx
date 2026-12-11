'use client';

import Image from 'next/image';
import SectionHeading from '../ui/SectionHeading';
import { useLanguage } from '@/context/LanguageContext';

export default function About() {
  const { language } = useLanguage();
  const isGj = language === 'GJ';

  const toppers = [
    { src: '/img/std-12-2025.jpeg', label: isGj ? 'ધોરણ ૧૨ પરિણામ' : 'Std. 12 Toppers' },
    { src: '/img/std-10-2025.jpeg', label: isGj ? 'ધોરણ ૧૦ પરિણામ' : 'Std. 10 Toppers' },
  ];

  return (
    <section id="about-us" className="py-10 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-4xl mx-auto px-4">
        <SectionHeading title={isGj ? 'અમારા ટોપર્સ' : 'Our Toppers'} />

        {/* Horizontal swipe carousel */}
        <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2">
          {toppers.map((item, idx) => (
            <div
              key={idx}
              className="snap-center shrink-0 w-[82%] sm:w-[48%] rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3 space-y-2"
            >
              <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-white dark:bg-slate-950 flex items-center justify-center">
                <Image
                  src={item.src}
                  alt={item.label}
                  width={500}
                  height={375}
                  className="w-full h-full object-contain"
                />
              </div>
              <p className="text-xs font-bold text-center text-slate-700 dark:text-slate-300">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
