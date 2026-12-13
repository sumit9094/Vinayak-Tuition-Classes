'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const HINT_KEY = 'vtc_auth_hint';

export default function AuthSlot({
  loginHref,
  getDashboardHref,
  isGj,
}: {
  loginHref: string;
  getDashboardHref: (user: any) => string;
  isGj: boolean;
}) {
  const { user, isLoading } = useAuth();
  const [initial, setInitial] = useState<string | null>(null);

  useEffect(() => {
    try {
      setInitial(localStorage.getItem(HINT_KEY));
    } catch {}
  }, []);

  useEffect(() => {
    if (isLoading) return;
    try {
      const letter = (user as any)?.name?.trim?.().charAt(0)?.toUpperCase?.();
      if (letter) localStorage.setItem(HINT_KEY, letter);
      else localStorage.removeItem(HINT_KEY);
    } catch {}
  }, [user, isLoading]);

  const base = 'w-9 h-9 rounded-full flex items-center justify-center shrink-0';
  const avatar = 'bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] text-white text-sm font-black shadow-sm';

  if (isLoading) {
    return initial ? (
      <span className={`${base} ${avatar}`}>{initial}</span>
    ) : (
      <span className={`${base} bg-slate-200/70 dark:bg-slate-800/70 animate-pulse`} aria-hidden="true" />
    );
  }
  if (user) {
    const letter = (user as any)?.name?.trim?.().charAt(0)?.toUpperCase?.() || '•';
    return (
      <Link href={getDashboardHref(user)} aria-label={isGj ? 'ડેશબોર્ડ' : 'Dashboard'} className={`${base} ${avatar}`}>
        {letter}
      </Link>
    );
  }
  return (
    <Link
      href={loginHref}
      aria-label={isGj ? 'લૉગિન' : 'Login'}
      className={`${base} border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 bg-white/70 dark:bg-slate-900/60`}
    >
      <User className="w-4 h-4" />
    </Link>
  );
}
