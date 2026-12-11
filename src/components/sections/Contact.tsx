'use client';

import { useState, useEffect } from 'react';
import SectionHeading from '../ui/SectionHeading';
import { MapPin, Phone, Mail, Navigation } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { Skeleton } from '../ui/Skeleton';

export default function Contact() {
  const { language, t } = useLanguage();
  const [mapActive, setMapActive] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <section id="contact" className="py-16 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-5xl mx-auto px-4">
        <SectionHeading title={t('contactTitle')} subtitle={t('contactSubtitle')} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-6 flex items-start gap-4">
              <MapPin className="w-6 h-6 text-[#8B5CF6] shrink-0 mt-0.5" />
              <div className="space-y-2 min-w-0">
                <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                  {t('contactLocDesc')}
                </p>
                <a
                  href="https://maps.app.goo.gl/8mbaXz4kcm9KJocp6"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-bold text-[#8B5CF6] hover:underline"
                >
                  <span>{t('contactLocLink')}</span>
                  <Navigation className="w-4 h-4 shrink-0" />
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-6 flex items-center gap-4">
              <Phone className="w-6 h-6 text-[#8B5CF6] shrink-0" />
              <a
                href="tel:+919228174188"
                className="min-h-[44px] flex items-center text-lg font-black text-slate-900 dark:text-white hover:text-[#8B5CF6] transition-colors"
              >
                +91 92281 74188
              </a>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-6 flex items-center gap-4">
              <Mail className="w-6 h-6 text-[#8B5CF6] shrink-0" />
              <a
                href="mailto:vinayaktuitionclasses76@gmail.com"
                className="min-h-[44px] flex items-center text-sm sm:text-base font-bold text-slate-900 dark:text-white hover:text-[#8B5CF6] transition-colors break-all"
              >
                vinayaktuitionclasses76@gmail.com
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-2 overflow-hidden">
            <div
              className="relative w-full h-[360px] rounded-xl overflow-hidden cursor-pointer"
              onClick={() => setMapActive(true)}
              onMouseLeave={() => setMapActive(false)}
            >
              {mounted ? (
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3667.15456201594!2d72.484111!3d23.247981!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395c259edfae65af%3A0x467808bcd7514c44!2sVinayak%20Tuition%20Classes!5e0!3m2!1sen!2sin!4v1717336000000!5m2!1sen!2sin"
                  width="100%"
                  height="100%"
                  style={{ border: 0, minHeight: '360px' }}
                  className={`w-full h-full ${mapActive ? 'pointer-events-auto' : 'pointer-events-none'}`}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <Skeleton className="w-full h-[360px]" />
              )}

              {!mapActive && (
                <div className="absolute inset-0 bg-slate-950/20 flex items-center justify-center md:hidden">
                  <span className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold px-4 py-3 rounded-xl shadow-md text-sm">
                    {language === 'EN' ? 'Tap to Use Map' : 'નકશો વાપરવા ટેપ કરો'}
                  </span>
                </div>
              )}

              {mapActive && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMapActive(false);
                  }}
                  className="absolute top-4 right-4 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold px-4 py-2 rounded-xl shadow-md text-xs z-20 md:hidden"
                >
                  {language === 'EN' ? 'Lock Map' : 'લોક કરો'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
