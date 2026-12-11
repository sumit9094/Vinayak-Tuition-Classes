'use client';

import { MapPin, Phone, Mail } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

export default function Footer() {
  const { t } = useLanguage();
  const pathname = usePathname();

  if (pathname?.startsWith('/dashboard')) {
    return null;
  }

  return (
    <footer className="bg-white dark:bg-slate-950 py-12 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-5xl mx-auto px-4 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              Vinayak Tuition Classes
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-md">
              {t('footerBrandDesc')}
            </p>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h4 className="text-base font-bold text-slate-900 dark:text-white">
              {t('footerContactUs')}
            </h4>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#8B5CF6] shrink-0 mt-0.5" />
                <span>{t('footerAddress')}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                <a href="tel:+919228174188" className="hover:text-[#8B5CF6] transition-colors">
                  +91 92281 74188
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#8B5CF6] shrink-0" />
                <a href="mailto:vinayaktuitionclasses76@gmail.com" className="hover:text-[#8B5CF6] transition-colors break-all">
                  vinayaktuitionclasses76@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Vinayak Tuition Classes. {t('footerCopyright')}</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy-policy" className="py-2 hover:text-[#8B5CF6] transition-colors">
              {t('footerPrivacy')}
            </Link>
            <Link href="/terms-of-service" className="py-2 hover:text-[#8B5CF6] transition-colors">
              {t('footerTerms')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
