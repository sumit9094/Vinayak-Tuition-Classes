'use client';

import { useState, useEffect, useRef } from 'react';
import { isOfflineNow, offlineWriteMsg } from '@/lib/offlineWriteGuard';
import { Star, ExternalLink, MessageSquare, User, X, CheckCircle2, Loader2 } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import SectionHeader from '@/components/home/SectionHeader';

interface Testimonial {
  id?: string | number;
  name: string;
  review?: string;
  message?: string;
  rating: number;
  time?: string;
  createdAt?: string;
  initial?: string;
  color?: string;
}

const staticTestimonials: Testimonial[] = [
  {
    id: 1,
    name: 'Parth Patel',
    time: '3 weeks ago',
    review:
      'Vinayak tuition class is the best in Kalol. Nikhil sir explains concepts very clearly. I improved my math score from 60 to 90+ in my 10th boards!',
    rating: 5,
    initial: 'P',
    color: 'bg-blue-600',
  },
  {
    id: 2,
    name: 'Riya Shah',
    time: '2 months ago',
    review:
      'Excellent coaching center. Personal attention is given to every student and the weekly tests are very helpful for board preparation. Highly recommended!',
    rating: 5,
    initial: 'R',
    color: 'bg-pink-500',
  },
  {
    id: 3,
    name: 'Devang Thakur',
    time: '4 months ago',
    review:
      'Top notch teaching for Commerce students. The study material provided is very detailed and the environment is always motivating.',
    rating: 5,
    initial: 'D',
    color: 'bg-emerald-500',
  },
];

export default function ReviewsSection({ initialReviews }: { initialReviews?: Testimonial[] }) {
  const { language, t } = useLanguage();
  const isGj = language === 'GJ';
  const [testimonials, setTestimonials] = useState<Testimonial[]>(
    initialReviews && initialReviews.length > 0 ? initialReviews : staticTestimonials
  );

  // Modal form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [formRating, setFormRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const submittingRef = useRef(false);

  useEffect(() => {
    if (initialReviews && initialReviews.length > 0) return;
    async function fetchReviews() {
      try {
        const res = await fetch('/api/reviews');
        if (res.ok) {
          const data = await res.json();
          if (data.reviews && data.reviews.length > 0) {
            const colors = ['bg-blue-600', 'bg-pink-500', 'bg-emerald-500', 'bg-amber-500', 'bg-indigo-600'];
            const mapped: Testimonial[] = data.reviews.map((r: any, idx: number) => ({
              id: r._id,
              name: r.name,
              review: r.message,
              rating: r.rating,
              time: r.createdAt
                ? new Date(r.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })
                : 'Recently',
              initial: r.name.charAt(0).toUpperCase(),
              color: colors[idx % colors.length],
            }));
            setTestimonials(mapped);
          } else {
            setTestimonials([]);
          }
        }
      } catch (err) {
        console.error('Failed to load reviews from API:', err);
      }
    }
    fetchReviews();
  }, [initialReviews]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isOfflineNow()) {
      setFormError(offlineWriteMsg(isGj));
      return;
    }
    if (!formName.trim() || !formMessage.trim()) return;
    if (submittingRef.current) return;
    submittingRef.current = true;

    setFormSubmitting(true);
    setFormError(null);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          name: formName,
          message: formMessage,
          rating: formRating,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setFormSuccess(true);
        setFormName('');
        setFormMessage('');
        setFormRating(5);
        setTimeout(() => {
          setFormSuccess(false);
          setIsModalOpen(false);
        }, 3000);
      } else {
        setFormError(data.error || (isGj ? 'સબમિટ કરવામાં નિષ્ફળ' : 'Submission failed'));
      }
    } catch (err) {
      setFormError(isGj ? 'કૃપા કરીને ઇન્ટરનેટ તપાસો અને ફરી પ્રયાસ કરો.' : 'Please check your internet and try again.');
    } finally {
      clearTimeout(timer);
      submittingRef.current = false;
      setFormSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="py-8 sm:py-12 scroll-mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 text-left">
        <SectionHeader title={t('reviewsShortTitle')} />

        {testimonials.length === 0 ? (
          <div className="text-center py-10 text-slate-400 font-semibold text-xs border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl flex flex-col items-center justify-center gap-2">
            <MessageSquare className="w-8 h-8 text-slate-400" />
            <span>Be the first to share your experience!</span>
          </div>
        ) : testimonials.length >= 3 ? (
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {testimonials.map((item, idx) => (
              <div
                key={item.id ?? idx}
                className="min-w-[85%] sm:min-w-[340px] snap-start rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-sm shrink-0 ${
                      item.color || 'bg-[#8B5CF6]'
                    }`}
                  >
                    {item.initial || item.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white truncate">{item.name}</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < item.rating ? 'text-[#fbbc04] fill-[#fbbc04]' : 'text-slate-300 dark:text-slate-600'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-semibold text-slate-400 truncate">{item.time}</span>
                    </div>
                  </div>
                </div>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-4">
                  "{item.review || item.message}"
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {testimonials.map((item, idx) => (
              <div
                key={item.id ?? idx}
                className="w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm p-4 space-y-2.5"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-sm shrink-0 ${
                      item.color || 'bg-[#8B5CF6]'
                    }`}
                  >
                    {item.initial || item.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white truncate">{item.name}</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < item.rating ? 'text-[#fbbc04] fill-[#fbbc04]' : 'text-slate-300 dark:text-slate-600'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-semibold text-slate-400 truncate">{item.time}</span>
                    </div>
                  </div>
                </div>
                <p className="text-xs font-medium text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-4">
                  "{item.review || item.message}"
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Review Action Row */}
        <div className="mt-5 space-y-2">
          <span className="text-xs font-black text-slate-500 dark:text-slate-400 block">
            {t('reviewsLoveLabel')}
          </span>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-black text-xs sm:text-sm rounded-2xl px-5 py-3 shadow-lg shadow-[#8B5CF6]/25 cursor-pointer transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>{t('writeReviewBtn')}</span>
            </button>
            <a
              href="https://maps.app.goo.gl/8mbaXz4kcm9KJocp6"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-slate-300 dark:border-slate-700 rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 hover:border-[#8B5CF6] transition-colors"
            >
              <span>{t('googleReviewBtn')}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Write a Review Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setIsModalOpen(false)} className="fixed inset-0 bg-slate-950/60" />

          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-2xl relative overflow-hidden z-10 text-left">
            <button
              onClick={() => setIsModalOpen(false)}
              aria-label="Close"
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-black text-slate-900 dark:text-white mb-1 flex items-center">
              <MessageSquare className="w-5 h-5 mr-2 text-[#8B5CF6]" />
              Submit Testimonial
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-5 font-medium">
              Share your learning experience. Your review will be published upon admin approval.
            </p>

            {formSuccess ? (
              <div className="text-center py-8 space-y-3">
                <div className="w-14 h-14 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto border border-emerald-500/30">
                  <CheckCircle2 size={28} />
                </div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">Review Submitted!</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium max-w-xs mx-auto">
                  Thank you! Your feedback has been sent for verification and will show up shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                {formError && (
                  <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl text-xs font-semibold">
                    {formError}
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Your Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-4 w-4 text-slate-400" />
                    </div>
                    <input
                      type="text"
                      required
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#8B5CF6] font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">Rating</label>
                  <div className="flex gap-1.5 py-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFormRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(null)}
                        className="text-slate-300 dark:text-slate-700 hover:scale-110 transition-transform cursor-pointer"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= (hoverRating ?? formRating)
                              ? 'text-[#fbbc04] fill-[#fbbc04]'
                              : 'text-slate-300 dark:text-slate-700'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Your Review</label>
                  <textarea
                    rows={4}
                    required
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    placeholder="Write details about Nikhil Sir's teaching, batches, or your experience..."
                    className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#8B5CF6] resize-none font-medium"
                  />
                </div>

                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="w-full min-h-[44px] py-3 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-black rounded-2xl shadow-md transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-2"
                >
                  {formSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{isGj ? 'સબમિટ થઈ રહ્યું છે…' : 'Submitting…'}</span>
                    </>
                  ) : (
                    <span>Submit Review</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
