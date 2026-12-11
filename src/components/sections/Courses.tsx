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
      description: t('coursesPrimaryDesc'),
      icon: BookOpen,
    },
    {
      title: t('coursesSecondaryTitle'),
      subtitle: t('coursesSecondarySub'),
      description: t('coursesSecondaryDesc'),
      icon: Calculator,
    },
    {
      title: t('coursesHigherTitle'),
      subtitle: t('coursesHigherSub'),
      description: t('coursesHigherDesc'),
      icon: LineChart,
    },
  ];

  const subjects = [
    t('subjectAccounts'),
    t('subjectStatistics'),
    t('subjectEconomics'),
    t('subjectEnglish'),
    t('subjectMaths'),
  ];

  return (
    <section id="courses" className="py-16 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-5xl mx-auto px-4 space-y-12">
        <SectionHeading title={t('coursesTitle')} subtitle={t('coursesSubtitle')} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {courses.map((course, index) => {
            const Icon = course.icon;
            return (
              <div
                key={index}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-6 space-y-4"
              >
                <div className="w-12 h-12 rounded-xl bg-[#8B5CF6]/10 text-[#8B5CF6] flex items-center justify-center">
                  <Icon className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{course.title}</h3>
                  <p className="text-xs font-bold text-[#8B5CF6]">{course.subtitle}</p>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {course.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-6 text-center space-y-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            {t('coursesSpecializedTitle')}
          </h3>
          <div className="flex flex-wrap justify-center gap-2">
            {subjects.map((subject, index) => (
              <span
                key={index}
                className="px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                {subject}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
