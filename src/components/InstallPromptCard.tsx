'use client';

import React, { useState, useEffect } from 'react';
import { Download, X, Share } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const DISMISS_KEY = 'vtc_install_dismissed';

export default function InstallPromptCard() {
  const { language } = useLanguage();
  const isGj = language === 'GJ';

  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showCard, setShowCard] = useState(false);
  const [isInstalling, setIsInstalling] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [fallbackHint, setFallbackHint] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    if (isStandalone) return;

    try {
      if (localStorage.getItem(DISMISS_KEY) === 'true') return;
    } catch {}

    const ua = window.navigator.userAgent;
    setIsIos(/iPad|iPhone|iPod/.test(ua) && !(window as unknown as { MSStream?: unknown }).MSStream);

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setShowCard(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    const timer = setTimeout(() => {
      setShowCard(true);
    }, 3000);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      setIsInstalling(true);
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === 'accepted') {
          setShowCard(false);
        } else {
          try { localStorage.setItem(DISMISS_KEY, 'true'); } catch {}
          setShowCard(false);
        }
        setDeferredPrompt(null);
      } catch (err) {
        console.error('PWA install prompt error:', err);
        setFallbackHint(true);
      } finally {
        setIsInstalling(false);
      }
      return;
    }
    setFallbackHint((prev) => !prev);
  };

  const handleDismiss = () => {
    setShowCard(false);
    try {
      localStorage.setItem(DISMISS_KEY, 'true');
    } catch {}
  };

  if (!showCard) return null;

  return (
    <div
      style={{ bottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }}
      className="fixed left-4 z-40 flex flex-col items-start gap-2 max-w-[calc(100vw-6rem)]"
    >
      {fallbackHint && (
        <div className="max-w-xs p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-start gap-2 text-left">
          <Share className="w-4 h-4 text-[#8B5CF6] shrink-0 mt-0.5" />
          <span>
            {isIos
              ? isGj
                ? 'Safari માં Share દબાવી "Add to Home Screen" પસંદ કરો.'
                : 'Tap Share in Safari and select "Add to Home Screen".'
              : isGj
                ? 'બ્રાઉઝર મેનૂ (⋮) માંથી "Install app" પસંદ કરો.'
                : 'Open browser menu (⋮) and tap "Install app".'}
          </span>
        </div>
      )}

      <div className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg pl-3 pr-1.5 py-1.5">
        <button
          type="button"
          onClick={handleInstallClick}
          disabled={isInstalling}
          className="inline-flex items-center gap-1.5 text-xs font-black text-[#8B5CF6] cursor-pointer disabled:opacity-60"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{isGj ? 'વિનાયક એપ ઇન્સ્ટોલ કરો' : 'Install Vinayak App'}</span>
        </button>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss install prompt"
          className="w-6 h-6 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
