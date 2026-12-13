'use client';

import { useEffect } from 'react';

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="max-w-sm w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center shadow-sm">
        <h2 className="text-lg font-black text-slate-900 dark:text-white">Something went wrong • કંઈક ખોટું થયું</h2>
        <button onClick={() => reset()} className="mt-4 w-full py-3 rounded-2xl bg-[#8B5CF6] text-white font-black">
          Try again • ફરી પ્રયાસ કરો
        </button>
        <a href="/" className="mt-2 block text-xs font-bold text-slate-500">
          Home • હોમ
        </a>
      </div>
    </div>
  );
}
