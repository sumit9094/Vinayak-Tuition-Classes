'use client';

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
}

export default function SectionHeading({ title, subtitle, align = 'center' }: SectionHeadingProps) {
  return (
    <div className={`mb-6 space-y-1 ${align === 'center' ? 'text-center' : 'text-left'}`}>
      <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
        {title}
      </h2>
      {subtitle && (
        <p className={`text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-lg ${align === 'center' ? 'mx-auto' : ''}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
