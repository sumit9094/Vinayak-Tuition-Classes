'use client';

import { useState } from 'react';
import SectionHeading from '../ui/SectionHeading';
import { MapPin, Phone, Mail, Navigation, X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function Contact() {
  const { language, t } = useLanguage();
  const [showMap, setShowMap] = useState(false);

  return (
    <section id="contact" className="py-10 bg-slate-50 dark:bg-darkObsidian border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-4xl mx-auto px-4 space-y-4">
        <SectionHeading title={t('contactTitle')} />

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex items-start gap-3">
            <MapPin className="w-5 h-5 text-[#8B5CF6] shrink-0 mt-0.5" />
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 leading-snug">
              {t('contactLocDesc')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm">
            <a
              href="tel:+919228174188"
              className="inline-flex items-center gap-2 min-h-[44px] font-bold text-slate-900 dark:text-white hover:text-[#8B5CF6]"
            >
              <Phone className="w-4 h-4 text-[#8B5CF6]" />
              <span>+91 92281 74188</span>
            </a>

            <a
              href="mailto:vinayaktuitionclasses76@gmail.com"
              className="inline-flex items-center gap-2 min-h-[44px] font-semibold text-slate-700 dark:text-slate-300 hover:text-[#8B5CF6] break-all"
            >
              <Mail className="w-4 h-4 text-[#8B5CF6] shrink-0" />
              <span>vinayaktuitionclasses76@gmail.com</span>
            </a>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => setShowMap(!showMap)}
              className="min-h-[44px] px-5 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-bold text-xs inline-flex items-center gap-2 transition-colors"
            >
              {showMap ? <X className="w-4 h-4" /> : <MapPin className="w-4 h-4" />}
              <span>
                {showMap
                  ? language === 'GJ'
                    ? 'નકશો બંધ કરો'
                    : 'Hide Map'
                  : language === 'GJ'
                  ? 'નકશા પર જુઓ'
                  : 'View on Map'}
              </span>
            </button>

            <a
              href="https://maps.app.goo.gl/8mbaXz4kcm9KJocp6"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 hover:border-[#8B5CF6]"
            >
              <span>{t('contactLocLink')}</span>
              <Navigation className="w-3.5 h-3.5" />
            </a>
          </div>

          {showMap && (
            <div className="pt-2">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3667.15456201594!2d72.484111!3d23.247981!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395c259edfae65af%3A0x467808bcd7514c44!2sVinayak%20Tuition%20Classes!5e0!3m2!1sen!2sin!4v1717336000000!5m2!1sen!2sin"
                width="100%"
                height="280"
                style={{ border: 0, borderRadius: '0.75rem' }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
