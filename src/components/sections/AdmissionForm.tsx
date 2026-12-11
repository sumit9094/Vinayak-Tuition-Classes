'use client';

import { useState } from 'react';
import SectionHeading from '../ui/SectionHeading';
import { Send } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export default function AdmissionForm() {
  const { t } = useLanguage();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    standard: '',
    medium: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/admission-enquiry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          parentContact: formData.contact,
          standard: formData.standard,
          medium: formData.medium,
          message: '',
        }),
      });

      if (response.ok) {
        setIsSuccess(true);
        setFormData({ name: '', contact: '', standard: '', medium: '' });
        setTimeout(() => setIsSuccess(false), 5000);
      } else {
        const errData = await response.json();
        alert(errData.error || 'Submission failed. Please try again.');
      }
    } catch (error) {
      console.error('Submission failed:', error);
      alert('Network error. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'w-full min-h-[48px] bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#8B5CF6] placeholder:text-slate-400';

  return (
    <section id="admission" className="py-10 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-xl mx-auto px-4">
        <SectionHeading title={t('admissionTitle')} />

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
          {isSuccess ? (
            <div className="text-center py-8 space-y-3">
              <div className="w-12 h-12 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                <Send className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{t('admissionSuccessTitle')}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">{t('admissionSuccessDesc')}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                    {t('admissionLabelName')}
                  </label>
                  <input
                    required
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    type="text"
                    className={inputClass}
                    placeholder={t('admissionPlaceholderName')}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                    {t('admissionLabelContact')}
                  </label>
                  <input
                    required
                    name="contact"
                    value={formData.contact}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      if (val.length <= 10) {
                        setFormData({ ...formData, contact: val });
                      }
                    }}
                    pattern="[0-9]{10}"
                    title="Please enter a valid 10-digit mobile number"
                    type="tel"
                    className={inputClass}
                    placeholder={t('admissionPlaceholderContact')}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                    {t('admissionLabelStandard')}
                  </label>
                  <select
                    required
                    name="standard"
                    value={formData.standard}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="" disabled>
                      {t('admissionPlaceholderStandard')}
                    </option>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((std) => (
                      <option key={std} value={`Standard ${std}`}>
                        {t('admissionLabelStandard')} {std}
                      </option>
                    ))}
                    <option value="Std 11 Commerce">{t('admissionOptionStd11Com')}</option>
                    <option value="Std 12 Commerce">{t('admissionOptionStd12Com')}</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                    {t('admissionLabelMedium')}
                  </label>
                  <select
                    required
                    name="medium"
                    value={formData.medium}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="" disabled>
                      {t('admissionPlaceholderMedium')}
                    </option>
                    <option value="English">{t('admissionOptionEnglish')}</option>
                    <option value="Gujarati">{t('admissionOptionGujarati')}</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[48px] rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                <span>{isSubmitting ? t('admissionButtonSubmitting') : t('admissionButtonSubmit')}</span>
                {!isSubmitting && <Send className="w-4 h-4" />}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
