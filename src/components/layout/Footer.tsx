'use client';

import { MapPin, Phone, Mail, Facebook, Instagram, GraduationCap } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

export default function Footer() {
  const { language, t } = useLanguage();
  const isGj = language === 'GJ';
  const pathname = usePathname();

  if (pathname?.startsWith('/dashboard')) {
    return null;
  }

  const quickLinks = [
    { name: t('navHome'), href: '/#home' },
    { name: t('navAbout'), href: '/#about-us' },
    { name: t('navCourses'), href: '/#courses' },
    { name: t('navGallery'), href: '/gallery' },
    { name: t('navContact'), href: '/#contact' },
  ];

  return (
    <footer className="bg-slate-950 text-slate-300 pt-10 pb-24 lg:pb-8 border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 text-left">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-8">
          {/* Brand + Tagline + Socials */}
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-[#8B5CF6] text-white flex items-center justify-center shrink-0">
                <GraduationCap className="w-4 h-4" />
              </span>
              <div>
                <span className="text-base font-black text-white tracking-tight block leading-none">VINAYAK</span>
                <span className="text-[9px] font-bold text-accentCyan tracking-[0.2em] uppercase mt-0.5 block leading-none">
                  TUITION CLASSES
                </span>
              </div>
            </Link>
            <p className="text-xs font-medium text-slate-400 leading-relaxed">
              {t('footerTagline')}
            </p>
            <div className="flex items-center gap-2 pt-1">
              <a
                href="https://www.facebook.com/profile.php?id=100007169921798"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-9 h-9 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-300 hover:text-white hover:border-[#8B5CF6] transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="https://www.instagram.com/vinayak_tuition_kalol?igsh=MXF6Z3V0dGpraW12dQ=="
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-9 h-9 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-300 hover:text-white hover:border-[#8B5CF6] transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links (2-column list) */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-white mb-3">
              {t('footerQuickLinks')}
            </h4>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs font-medium">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-slate-400 hover:text-[#8B5CF6] transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Branches Mini List */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-white mb-3">
              {t('branchesTitle')}
            </h4>
            <ul className="space-y-2 text-xs font-medium text-slate-400">
              <li>Vinayak 1 • {isGj ? 'શિવમ' : 'Shivam'}</li>
              <li>Vinayak 2 • {isGj ? 'રેલવે ઇસ્ટ' : 'Railway East'}</li>
            </ul>
          </div>

          {/* Contact Block */}
          <div>
            <h4 className="text-xs font-black uppercase tracking-wider text-white mb-3">
              {t('footerContactUs')}
            </h4>
            <ul className="space-y-2 text-xs font-medium text-slate-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0 mt-0.5" />
                <span>{t('footerAddress')}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-accentCyan shrink-0" />
                <a href="tel:+919228174188" className="hover:text-white">+91 92281 74188</a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
                <a href="mailto:vinayaktuitionclasses76@gmail.com" className="hover:text-white break-all">
                  vinayaktuitionclasses76@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 font-medium">
          <p>© 2026 Vinayak Tuition Classes</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy-policy" className="hover:text-[#8B5CF6] transition-colors">
              {t('footerPrivacy')}
            </Link>
            <Link href="/terms-of-service" className="hover:text-[#8B5CF6] transition-colors">
              {t('footerTerms')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
