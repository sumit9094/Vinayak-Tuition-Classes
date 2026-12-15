'use client';

import React from 'react';

interface ToastProps {
  message: string | null;
  type?: 'success' | 'error';
}

export default function Toast({ message, type = 'success' }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-[120] pointer-events-none px-4 py-2 rounded-full text-white text-xs font-black shadow-lg ${
        type === 'error' ? 'bg-red-600' : 'bg-emerald-600'
      }`}
    >
      {message}
    </div>
  );
}
