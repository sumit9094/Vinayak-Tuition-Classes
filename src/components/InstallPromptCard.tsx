'use client';

import React, { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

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

    localStorage.removeItem('pwa_installed');

    if (sessionStorage.getItem('install_card_dismissed') === 'true') {
      return;
    }

    const ua = window.navigator.userAgent;
    const iosDevice = /iPad|iPhone|iPod/.test(ua) && !(window as unknown as { MSStream?: unknown }).MSStream;
    setIsIos(iosDevice);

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
    }, 4000);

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
          sessionStorage.setItem('install_card_dismissed', 'true');
          setShowCard(false);
        }
        setDeferredPrompt(null);
      } catch {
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
    sessionStorage.setItem('install_card_dismissed', 'true');
  };

  if (!showCard) return null;

  return (
    <div className="fixed bottom-4 left-4 z-40 flex flex-col items-start gap-2 max-w-[calc(100vw-5.5rem)]">
      {fallbackHint && (
        <div className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg text-xs font-medium text-slate-700 dark:text-slate-200 max-w-xs">
          {isIos
            ? isGj
              ? 'Safari માં Share → "Add to Home Screen" દબાવો.'
              : 'Tap Share → "Add to Home Screen" in Safari.'
            : isGj
              ? 'બ્રાઉઝર મેનૂ (⋮) માંથી "Install app" પસંદ કરો.'
              : 'Open browser menu (⋮) and tap "Install app".'}
        </div>
      )}

      <div className="inline-flex items-center rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg pl-1.5 pr-1 py-1 gap-1">
        <button
          type="button"
          onClick={handleInstallClick}
          disabled={isInstalling}
          className="min-h-[36px] px-3 rounded-full bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors disabled:opacity-60"
        >
          <Download className="w-3.5 h-3.5" />
          <span>
            {isInstalling
              ? isGj
                ? 'ઇન્સ્ટોલ...'
                : 'Installing...'
              : isGj
                ? 'એપ ઇન્સ્ટોલ કરો'
                : 'Install App'}
          </span>
        </button>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss install prompt"
          className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
