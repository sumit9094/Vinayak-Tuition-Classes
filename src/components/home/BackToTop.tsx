'use client';

import { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function BackToTop() {
  const { language } = useLanguage();
  const isGj = language === 'GJ';
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        setVisible(window.scrollY > window.innerHeight * 1.5);
        rafId = 0;
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label={isGj ? 'ઉપર જાઓ' : 'Back to top'}
      style={{ bottom: 'calc(5rem + env(safe-area-inset-bottom))' }}
      className="fixed right-4 z-40 w-10 h-10 rounded-full glass flex items-center justify-center text-slate-800 dark:text-white shadow-md cursor-pointer active:scale-95 transition-transform"
    >
      <ArrowUp className="w-4 h-4" />
    </button>
  );
}
