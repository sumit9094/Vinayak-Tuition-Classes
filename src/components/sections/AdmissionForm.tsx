'use client';

import { useState, useRef } from 'react';
import { isOfflineNow, offlineWriteMsg } from '@/lib/offlineWriteGuard';
import { Send, User, BookOpen, Languages, MessageSquare, CheckCircle2, Phone, Loader2, AlertCircle } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import SectionHeader from '@/components/home/SectionHeader';

export default function AdmissionForm() {
  const { language, t } = useLanguage();
  const isGj = language === 'GJ';
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const submittingRef = useRef(false);

  const waMessage = isGj
    ? 'નમસ્તે, મારે વિનાયક ટ્યુશન ક્લાસમાં પ્રવેશ વિશે માહિતી જોઈએ છે.'
    : 'Hello, I would like to know about admission at Vinayak Tuition Classes.';
  const waUrl = `https://wa.me/919228174188?text=${encodeURIComponent(waMessage)}`;

  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    standard: '',
    medium: '',
    message: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isOfflineNow()) {
      setErrorMsg(offlineWriteMsg(language === 'GJ'));
      return;
    }
    if (submittingRef.current) return;
    submittingRef.current = true;
    setIsSubmitting(true);
    setErrorMsg(null);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch('/api/admission-enquiry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          name: formData.name,
          parentContact: formData.contact,
          standard: formData.standard,
          medium: formData.medium,
          message: formData.message,
        }),
      });

      if (response.ok) {
        setIsSuccess(true);
        setFormData({ name: '', contact: '', standard: '', medium: '', message: '' });
        setTimeout(() => setIsSuccess(false), 5000);
      } else {
        const errData = await response.json().catch(() => ({}));
        setErrorMsg(errData.error || (isGj ? 'સબમિટ કરવામાં નિષ્ફળ. ફરી પ્રયાસ કરો.' : 'Submission failed. Please try again.'));
      }
    } catch (error) {
      console.error('Submission failed:', error);
      setErrorMsg(isGj ? 'કૃપા કરીને ઇન્ટરનેટ તપાસો અને ફરી પ્રયાસ કરો.' : 'Please check your internet and try again.');
    } finally {
      clearTimeout(timer);
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <section id="admission" className="py-8 sm:py-12 scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 text-left">
        <SectionHeader title={t('navApplyNow')} subtitle={t('admissionSubtitle')} />

        <div className="max-w-2xl">
          <div className="glass rounded-3xl p-5">
            {isSuccess ? (
              <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-5 text-center space-y-3">
                <div className="w-10 h-10 bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <p className="text-sm font-black text-slate-900 dark:text-white">
                  {isGj ? 'આભાર! અમે જલ્દી તમને કૉલ કરીશું.' : 'Thank you! We will call you soon.'}
                </p>
                <div className="flex items-center justify-center gap-2.5 pt-1">
                  <a
                    href="tel:+919228174188"
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#8B5CF6]" />
                    <span>{isGj ? 'કૉલ' : 'Call'}</span>
                  </a>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#25D366] text-white text-xs font-black"
                  >
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}
                {/* Student Name (Full width) */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-1 block">
                    {t('admissionLabelName')}
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <User className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      required
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      type="text"
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#8B5CF6] placeholder:text-slate-400 font-medium"
                      placeholder={t('admissionPlaceholderName')}
                    />
                  </div>
                </div>

                {/* Parent Contact (+91 prefix, Full width) */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-1 block">
                    {t('admissionLabelContact')}
                  </label>
                  <div className="flex items-center bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl overflow-hidden focus-within:border-[#8B5CF6]">
                    <span className="pl-3.5 pr-2.5 py-3 text-sm font-bold text-slate-500 border-r border-slate-200 dark:border-slate-800 select-none">
                      +91
                    </span>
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
                      className="w-full bg-transparent px-3 py-3 text-sm text-slate-900 dark:text-white focus:outline-none placeholder:text-slate-400 font-medium"
                      placeholder={t('admissionPlaceholderContact')}
                    />
                  </div>
                </div>

                {/* Standard & Medium (2-column grid) */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-1 block">
                      {t('admissionLabelStandard')}
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <BookOpen className="h-4 w-4 text-slate-400" />
                      </div>
                      <select
                        required
                        name="standard"
                        value={formData.standard}
                        onChange={handleChange}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl pl-9 pr-3 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#8B5CF6] appearance-none font-medium"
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
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-1 block">
                      {t('admissionLabelMedium')}
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Languages className="h-4 w-4 text-slate-400" />
                      </div>
                      <select
                        required
                        name="medium"
                        value={formData.medium}
                        onChange={handleChange}
                        className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl pl-9 pr-3 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#8B5CF6] appearance-none font-medium"
                      >
                        <option value="" disabled>
                          {t('admissionPlaceholderMedium')}
                        </option>
                        <option value="English">{t('admissionOptionEnglish')}</option>
                        <option value="Gujarati">{t('admissionOptionGujarati')}</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Message (Full width) */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 ml-1 block">
                    {t('admissionLabelMessage')}
                  </label>
                  <div className="relative">
                    <div className="absolute top-3.5 left-0 pl-3.5 pointer-events-none">
                      <MessageSquare className="h-4 w-4 text-slate-400" />
                    </div>
                    <textarea
                      rows={3}
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#8B5CF6] resize-none placeholder:text-slate-400 font-medium"
                      placeholder={t('admissionPlaceholderMessage')}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full min-h-[44px] bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-black rounded-2xl px-5 py-3.5 shadow-lg shadow-[#8B5CF6]/25 flex items-center justify-center gap-2 text-sm sm:text-base transition-colors cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{isGj ? 'સબમિટ થઈ રહ્યું છે…' : 'Submitting…'}</span>
                    </>
                  ) : (
                    <>
                      <span>{t('admissionButtonSubmit')}</span>
                      <Send className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
