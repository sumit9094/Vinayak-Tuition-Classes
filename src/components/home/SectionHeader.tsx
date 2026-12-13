export default function SectionHeader({
  eyebrow,
  title,
  subtitle,
  center = false,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  center?: boolean;
}) {
  return (
    <div className={`mb-6 ${center ? 'text-center' : ''}`}>
      {eyebrow && (
        <span className="inline-block text-[10px] font-black uppercase tracking-[0.18em] text-[#8B5CF6] mb-1.5">
          {eyebrow}
        </span>
      )}
      <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 max-w-xl ${center ? 'mx-auto' : ''}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
