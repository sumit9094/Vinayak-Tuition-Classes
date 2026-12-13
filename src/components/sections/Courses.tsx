'use client';

import { BookOpen, Calculator, LineChart, Briefcase, Languages } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import SectionHeader from '@/components/home/SectionHeader';

export default function Courses() {
  const { language, t } = useLanguage();
  const isGj = language === 'GJ';

  const courses = [
    {
      title: t('coursesPrimaryTitle'),
      chip: isGj ? 'ધો. 1–5' : 'Std 1–5',
      description: t('coursesPrimaryDesc'),
      icon: BookOpen,
      iconColor: 'bg-[#8B5CF6]/10 text-[#8B5CF6]',
      highlight: false,
    },
    {
      title: t('coursesSecondaryTitle'),
      chip: isGj ? 'ધો. 6–10' : 'Std 6–10',
      description: t('coursesSecondaryDesc'),
      icon: Calculator,
      iconColor: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
      highlight: false,
    },
    {
      title: t('coursesHigherTitle'),
      chip: isGj ? 'ધો. 11–12 • કોમર્સ' : 'Std 11–12 • Commerce',
      description: t('coursesHigherDesc'),
      icon: LineChart,
      iconColor: 'bg-amber-500/10 text-amber-500',
      highlight: true,
    },
  ];

  const subjects = [
    { name: t('subjectAccounts'), icon: Calculator },
    { name: t('subjectStatistics'), icon: LineChart },
    { name: t('subjectEconomics'), icon: Briefcase },
    { name: t('subjectEnglish'), icon: Languages },
    { name: t('subjectMaths'), icon: Calculator },
  ];

  return (
    <section id="courses" className="app-bg py-10 sm:py-14 scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 text-left">
        <SectionHeader title={t('coursesShortTitle')} />

        <div className="space-y-3">
          {courses.map((course, index) => {
            const IconComp = course.icon;
            return (
              <div
                key={index}
                className={`rounded-2xl bg-white dark:bg-slate-900 border shadow-sm p-4 flex items-start gap-3.5 ${
                  course.highlight
                    ? 'border-[#8B5CF6]/40 dark:border-[#8B5CF6]/40'
                    : 'border-slate-200/80 dark:border-slate-800'
                }`}
              >
                <div className={`p-2.5 rounded-xl ${course.iconColor} shrink-0 mt-0.5`}>
                  <IconComp className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-black text-slate-900 dark:text-white">
                      {course.title}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#8B5CF6]/10 text-[#8B5CF6]">
                      {course.chip}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {course.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Subjects chips */}
        <div className="mt-5">
          <span className="text-xs font-black uppercase tracking-wider text-slate-400 block mb-2">
            {t('subjectsLabel')}
          </span>
          <div className="flex flex-wrap gap-2">
            {subjects.map((subject, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 shadow-sm"
              >
                <subject.icon className="w-3.5 h-3.5 text-[#8B5CF6]" />
                <span>{subject.name}</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
