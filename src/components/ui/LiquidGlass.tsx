'use client';
import { useEffect } from 'react';

export default function LiquidGlass() {
  useEffect(() => {
    const ua = navigator.userAgent;
    const chromium = /Chrome|CriOS|EdgA|Edg\//.test(ua) && !/iPhone|iPad|iPod/.test(ua);
    const mem = (navigator as any).deviceMemory ?? 8;
    const cores = navigator.hardwareConcurrency ?? 8;
    const reduce =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      window.matchMedia('(prefers-reduced-transparency: reduce)').matches;
    let off = false;
    try { off = localStorage.getItem('liquid') === 'off'; } catch {}
    const ok = chromium && mem >= 4 && cores >= 6 && !reduce && !off;
    document.documentElement.classList.toggle('liquid-ok', ok);
  }, []);

  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <filter id="liquid-distort" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves={2} seed={7} result="noise" />
        <feGaussianBlur in="noise" stdDeviation="2" result="soft" />
        <feDisplacementMap in="SourceGraphic" in2="soft" scale="26" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}
