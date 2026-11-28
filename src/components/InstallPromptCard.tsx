'use client';

import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, Share } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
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

    // Don't show if already running as an installed PWA
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    if (isStandalone || localStorage.getItem('pwa_installed') === 'true') {
      return;
    }

    // Don't show again if dismissed in this session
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
      localStorage.setItem('pwa_installed', 'true');
      setShowCard(false);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    // Show installation card 5 seconds after opening the website
    const timer = setTimeout(() => {
      setShowCard(true);
    }, 5000);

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
          localStorage.setItem('pwa_installed', 'true');
          setShowCard(false);
        } else {
          sessionStorage.setItem('install_card_dismissed', 'true');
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

    // iOS Safari or browser without native beforeinstallprompt
    setFallbackHint(true);
  };

  const handleDismiss = () => {
    setShowCard(false);
    sessionStorage.setItem('install_card_dismissed', 'true');
  };

  return (
    <AnimatePresence>
      {showCard && (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          className="fixed bottom-5 left-4 sm:left-6 z-[9990] max-w-sm w-[calc(100vw-2rem)] p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md shadow-2xl shadow-purple-500/10"
        >
          <div className="flex items-start gap-3">
            <div className="p-1.5 bg-[#8B5CF6]/10 border border-[#8B5CF6]/20 rounded-xl shrink-0">
              <img
                src="/logo.png"
                alt="Vinayak Tuition Classes"
                className="w-10 h-10 object-contain rounded-lg"
              />
            </div>

            <div className="flex-1 min-w-0 text-left">
              <div className="flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
                <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider truncate">
                  {isGj ? 'વિનાયક એપ ઇન્સ્ટોલ કરો' : 'Install Vinayak App'}
                </h4>
              </div>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {isGj
                  ? 'ઝડપી એક્સેસ, નોટિફિકેશન અને ઓફલાઇન સપોર્ટ માટે વેબસાઇટને એપ તરીકે ઇન્સ્ટોલ કરો.'
                  : 'Install our website as an app for instant access, fee & marks alerts, and offline support.'}
              </p>
            </div>

            <button
              onClick={handleDismiss}
              aria-label="Close install prompt"
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {fallbackHint && (
            <div className="mt-3 p-2.5 rounded-xl bg-[#8B5CF6]/10 border border-[#8B5CF6]/20 text-[11px] font-semibold text-slate-700 dark:text-slate-300 flex items-start gap-2 text-left">
              <Share className="w-4 h-4 text-[#8B5CF6] shrink-0 mt-0.5" />
              <span>
                {isIos
                  ? isGj
                    ? 'Safari માં નીચે Share બટન દબાવી "Add to Home Screen" પસંદ કરો.'
                    : 'Tap the Share button at the bottom of Safari and select "Add to Home Screen".'
                  : isGj
                    ? 'તમારા બ્રાઉઝર મેનૂ (⋮) ખોલીને "Install app" અથવા "Add to Home screen" પર ક્લિક કરો.'
                    : 'Open your browser menu (⋮) and tap "Install app" or "Add to Home screen".'}
              </span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 mt-3.5 pt-1">
            <button
              onClick={handleDismiss}
              className="px-3.5 py-2 rounded-xl text-[11px] font-bold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors cursor-pointer"
            >
              {isGj ? 'પછીથી' : 'Not Now'}
            </button>
            <button
              onClick={handleInstallClick}
              disabled={isInstalling}
              className="px-4 py-2 rounded-xl text-[11px] font-black uppercase tracking-wider bg-gradient-to-r from-[#8B5CF6] to-purple-600 hover:from-[#7C3AED] hover:to-purple-700 text-white shadow-md shadow-[#8B5CF6]/25 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              <span>
                {isInstalling
                  ? isGj
                    ? 'ઇન્સ્ટોલ થઈ રહ્યું છે...'
                    : 'Installing...'
                  : isGj
                    ? 'વેબસાઇટ ઇન્સ્ટોલ કરો'
                    : 'Install Website'}
              </span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
