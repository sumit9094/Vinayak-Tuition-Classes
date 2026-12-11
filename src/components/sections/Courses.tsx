'use client';

import SectionHeading from '../ui/SectionHeading';
import { BookOpen, Calculator, LineChart } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function Courses() {
  const { t } = useLanguage();

  const courses = [
    {
      title: t('coursesPrimaryTitle'),
      subtitle: t('coursesPrimarySub'),
      icon: BookOpen,
    },
    {
      title: t('coursesSecondaryTitle'),
      subtitle: t('coursesSecondarySub'),
      icon: Calculator,
    },
    {
      title: t('coursesHigherTitle'),
      subtitle: t('coursesHigherSub'),
      icon: LineChart,
    },
  ];

  return (
    <section id="courses" className="py-10 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-4xl mx-auto px-4">
        <SectionHeading title={t('coursesTitle')} />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {courses.map((course, index) => {
            const Icon = course.icon;
            return (
              <div
                key={index}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-4 flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-[#8B5CF6]/10 text-[#8B5CF6] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">{course.title}</h3>
                  <p className="text-xs font-semibold text-[#8B5CF6] truncate">{course.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
