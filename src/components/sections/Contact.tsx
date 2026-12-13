'use client';

import { useState } from 'react';
import { MapPin, Phone, Mail, Navigation, ExternalLink } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import SectionHeader from '@/components/home/SectionHeader';

// TODO(owner): replace address and mapUrl with each branch's real details
const MAPS_URL = 'https://maps.app.goo.gl/8mbaXz4kcm9KJocp6';
const BRANCHES = [
  { id: 1, name: 'Vinayak 1', area: 'Shivam', areaGj: 'શિવમ', address: 'Kalol, Gandhinagar, Gujarat', mapUrl: MAPS_URL },
  { id: 2, name: 'Vinayak 2', area: 'Railway East', areaGj: 'રેલવે ઇસ્ટ', address: 'Kalol, Gandhinagar, Gujarat', mapUrl: MAPS_URL },
];

export default function Contact() {
  const { language, t } = useLanguage();
  const isGj = language === 'GJ';
  const [showMap, setShowMap] = useState(false);

  return (
    <section id="contact" className="app-bg py-10 sm:py-14 scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 text-left space-y-5">
        <SectionHeader title={t('branchesTitle')} />

        {/* Two Solid Branch Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {BRANCHES.map((branch) => (
            <div
              key={branch.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="p-2.5 rounded-xl bg-[#8B5CF6]/10 text-[#8B5CF6] shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate">
                    {branch.name} • {isGj ? branch.areaGj : branch.area}
                  </h3>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {branch.address}
                  </p>
                </div>
              </div>
              <a
                href={branch.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-[#8B5CF6] transition-colors"
              >
                <span>{t('directionsBtn')}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          ))}
        </div>

        {/* Row of 3 Equal Solid Contact Tiles */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          <a
            href="tel:+919228174188"
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm p-3.5 flex flex-col items-center text-center gap-1.5 hover:border-[#8B5CF6]/50 transition-colors"
          >
            <div className="p-2 rounded-xl bg-[#8B5CF6]/10 text-[#8B5CF6]">
              <Phone className="w-4 h-4" />
            </div>
            <span className="text-xs font-black text-slate-900 dark:text-white">{t('callShort')}</span>
          </a>

          <a
            href="mailto:vinayaktuitionclasses76@gmail.com"
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm p-3.5 flex flex-col items-center text-center gap-1.5 hover:border-[#8B5CF6]/50 transition-colors"
          >
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400">
              <Mail className="w-4 h-4" />
            </div>
            <span className="text-xs font-black text-slate-900 dark:text-white">{t('emailShort')}</span>
          </a>

          <a
            href={MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm p-3.5 flex flex-col items-center text-center gap-1.5 hover:border-[#8B5CF6]/50 transition-colors"
          >
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-500">
              <Navigation className="w-4 h-4" />
            </div>
            <span className="text-xs font-black text-slate-900 dark:text-white">{t('directionsBtn')}</span>
          </a>
        </div>

        {/* Small Phone & Email Text + View on Google Maps */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 px-1">
          <div className="flex flex-wrap items-center gap-3">
            <a href="tel:+919228174188" className="hover:text-[#8B5CF6]">+91 92281 74188</a>
            <span>•</span>
            <a href="mailto:vinayaktuitionclasses76@gmail.com" className="hover:text-[#8B5CF6] break-all">
              vinayaktuitionclasses76@gmail.com
            </a>
          </div>
          <a
            href={MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#8B5CF6] font-bold hover:underline inline-flex items-center gap-1"
          >
            <span>{t('contactLocLink')}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        {/* Lazy-Mounted Google Map (Placeholder until tapped) */}
        {showMap ? (
          <div className="rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800 shadow-sm bg-white dark:bg-slate-900">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3667.15456201594!2d72.484111!3d23.247981!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x395c259edfae65af%3A0x467808bcd7514c44!2sVinayak%20Tuition%20Classes!5e0!3m2!1sen!2sin!4v1717336000000!5m2!1sen!2sin"
              width="100%"
              height="320"
              style={{ border: 0 }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Vinayak Tuition Classes Map"
            />
          </div>
        ) : (
          <div className="rounded-2xl bg-gradient-to-br from-[#F5F3FF] to-[#EDE9FE] dark:from-slate-900 dark:to-slate-800 border border-[#8B5CF6]/20 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#8B5CF6] text-white flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-black text-slate-900 dark:text-white">
                  Vinayak Tuition Classes
                </p>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {t('contactLocDesc')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowMap(true)}
              className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-black shadow-md shadow-[#8B5CF6]/25 cursor-pointer transition-colors"
            >
              {t('viewMapBtn')}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
