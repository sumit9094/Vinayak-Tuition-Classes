'use client'

import { useState, useEffect } from 'react'
import { Star, ExternalLink, ChevronLeft, ChevronRight, MessageSquare, X, CheckCircle2 } from 'lucide-react'
import SectionHeading from '../ui/SectionHeading'
import { ListSkeleton } from '../ui/Skeleton'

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
    review: 'Vinayak tuition class is the best in Kalol. Nikhil sir explains concepts very clearly. I improved my math score from 60 to 90+ in my 10th boards!',
    rating: 5,
    initial: 'P',
  },
  {
    id: 2,
    name: 'Riya Shah',
    time: '2 months ago',
    review: 'Excellent coaching center. Personal attention is given to every student and the weekly tests are very helpful for board preparation.',
    rating: 5,
    initial: 'R',
  },
  {
    id: 3,
    name: 'Devang Thakur',
    time: '4 months ago',
    review: 'Top notch teaching for Commerce students. The study material provided is very detailed and the environment is always motivating.',
    rating: 5,
    initial: 'D',
  },
]

export default function ReviewsSection({ initialReviews }: { initialReviews?: Testimonial[] }) {
  const [testimonials, setTestimonials] = useState<Testimonial[]>(
    initialReviews && initialReviews.length > 0 ? initialReviews : staticTestimonials
  )
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(!(initialReviews && initialReviews.length > 0))

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formName, setFormName] = useState('')
  const [formMessage, setFormMessage] = useState('')
  const [formRating, setFormRating] = useState(5)
  const [hoverRating, setHoverRating] = useState<number | null>(null)
  const [formSubmitting, setFormSubmitting] = useState(false)
  const [formSuccess, setFormSuccess] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    if (initialReviews && initialReviews.length > 0) {
      setLoading(false)
      return
    }
    async function fetchReviews() {
      try {
        const res = await fetch('/api/reviews')
        if (res.ok) {
          const data = await res.json()
          if (data.reviews && data.reviews.length > 0) {
            const mapped: Testimonial[] = data.reviews.map((r: any) => ({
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
            }))
            setTestimonials(mapped)
          }
        }
      } catch (err) {
        console.error('Failed to load reviews from API:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchReviews()
  }, [initialReviews])

  const nextSlide = () => {
    if (testimonials.length === 0) return
    setCurrentIndex((prev) => (prev + 1) % testimonials.length)
  }

  const prevSlide = () => {
    if (testimonials.length === 0) return
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length)
  }

  useEffect(() => {
    if (testimonials.length <= 1) return
    const timer = setInterval(nextSlide, 6000)
    return () => clearInterval(timer)
  }, [testimonials.length])

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formName.trim() || !formMessage.trim()) return

    setFormSubmitting(true)
    setFormError(null)

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formName,
          message: formMessage,
          rating: formRating,
        }),
      })

      const data = await res.json()
      if (res.ok) {
        setFormSuccess(true)
        setFormName('')
        setFormMessage('')
        setFormRating(5)
        setTimeout(() => {
          setFormSuccess(false)
          setIsModalOpen(false)
        }, 3000)
      } else {
        setFormError(data.error || 'Submission failed')
      }
    } catch {
      setFormError('Network error. Please try again.')
    } finally {
      setFormSubmitting(false)
    }
  }

  return (
    <section id="reviews" className="py-16 bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800">
      <div className="max-w-3xl mx-auto px-4 space-y-8">
        <SectionHeading title="Student Feedback" subtitle="What our students and parents say" />

        {loading ? (
          <ListSkeleton count={1} />
        ) : testimonials.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-sm border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
            Be the first to share your experience!
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#8B5CF6] text-white font-bold text-lg flex items-center justify-center shrink-0">
                  {testimonials[currentIndex].initial}
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">
                    {testimonials[currentIndex].name}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < testimonials[currentIndex].rating
                              ? 'text-[#fbbc04] fill-[#fbbc04]'
                              : 'text-slate-300 dark:text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-slate-500">{testimonials[currentIndex].time}</span>
                  </div>
                </div>
              </div>

              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                &ldquo;{testimonials[currentIndex].review}&rdquo;
              </p>
            </div>

            {testimonials.length > 1 && (
              <div className="flex justify-center items-center gap-4">
                <button
                  type="button"
                  onClick={prevSlide}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-[#8B5CF6]"
                  aria-label="Previous review"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="text-xs font-bold text-slate-500">
                  {currentIndex + 1} / {testimonials.length}
                </span>
                <button
                  type="button"
                  onClick={nextSlide}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-[#8B5CF6]"
                  aria-label="Next review"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Single primary action + subtle secondary link */}
        <div className="text-center space-y-4 pt-4">
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="min-h-[48px] px-6 rounded-xl bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Write a Review</span>
          </button>
          <div>
            <a
              href="https://maps.app.goo.gl/8mbaXz4kcm9KJocp6"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#8B5CF6] py-2"
            >
              <span>Review on Google</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* Write a Review Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 relative">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white pr-10">
              Submit Review
            </h3>

            {formSuccess ? (
              <div className="text-center py-8 space-y-4">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Thank you! Your review will appear after approval.
                </p>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                {formError && (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl text-xs font-semibold">
                    {formError}
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full min-h-[48px] bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#8B5CF6]"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                    Rating
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setFormRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(null)}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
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

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                    Your Review
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={formMessage}
                    onChange={(e) => setFormMessage(e.target.value)}
                    placeholder="Share your experience..."
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl p-4 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#8B5CF6] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="w-full min-h-[48px] bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-bold rounded-xl transition-colors disabled:opacity-50"
                >
                  {formSubmitting ? 'Submitting...' : 'Submit Review'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
