'use client';

import React from 'react';

export default function Segmented<T extends string>({
  items,
  value,
  onChange,
}: {
  items: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800/70">
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          onClick={() => onChange(it.id)}
          className={`flex-1 py-2 text-xs font-black rounded-lg transition-all cursor-pointer ${
            value === it.id ? 'bg-white dark:bg-slate-900 text-[#8B5CF6] shadow-sm' : 'text-slate-500'
          }`}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}
