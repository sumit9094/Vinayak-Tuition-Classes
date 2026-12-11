'use client';

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
}

export default function SectionHeading({ title, subtitle, align = 'center' }: SectionHeadingProps) {
  return (
    <div className={`mb-12 space-y-2 ${align === 'center' ? 'text-center' : 'text-left'}`}>
      <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
        {title}
      </h2>
      {subtitle && (
        <p className={`text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed ${align === 'center' ? 'mx-auto' : ''}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
