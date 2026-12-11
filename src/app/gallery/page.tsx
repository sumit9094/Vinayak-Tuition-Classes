'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { X, ChevronLeft, ChevronRight, ImageIcon } from 'lucide-react';
import { Skeleton } from '@/components/ui/Skeleton';

interface GalleryImageItem {
  _id: string;
  imageUrl: string;
  category: 'classroom' | 'events' | 'achievements' | 'facility';
  caption?: string;
  createdAt?: string;
}

export default function GalleryPage() {
  const { language } = useLanguage();

  const [images, setImages] = useState<GalleryImageItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categories = [
    { key: 'All', labelEN: 'All', labelGJ: 'બધા' },
    { key: 'classroom', labelEN: 'Classroom', labelGJ: 'ક્લાસરૂમ' },
    { key: 'events', labelEN: 'Events', labelGJ: 'કાર્યક્રમો' },
    { key: 'achievements', labelEN: 'Achievements', labelGJ: 'સિદ્ધિઓ' },
    { key: 'facility', labelEN: 'Facility', labelGJ: 'સુવિધાઓ' },
  ];

  useEffect(() => {
    const fetchGallery = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/gallery');
        if (res.ok) {
          const data = await res.json();
          setImages(data.images || []);
        }
      } catch (err) {
        console.error('Failed to fetch gallery:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);

  const filteredImages = images.filter((img) => {
    if (activeCategory === 'All') return true;
    return img.category === activeCategory.toLowerCase();
  });

  const handlePrev = useCallback(() => {
    if (lightboxIndex === null || filteredImages.length === 0) return;
    setLightboxIndex((prev) => (prev! === 0 ? filteredImages.length - 1 : prev! - 1));
  }, [lightboxIndex, filteredImages.length]);

  const handleNext = useCallback(() => {
    if (lightboxIndex === null || filteredImages.length === 0) return;
    setLightboxIndex((prev) => (prev! === filteredImages.length - 1 ? 0 : prev! + 1));
  }, [lightboxIndex, filteredImages.length]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, handlePrev, handleNext]);

  return (
    <div className="pt-24 pb-16 min-h-screen bg-slate-50 dark:bg-darkObsidian">
      <div className="max-w-5xl mx-auto px-4 space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white">
            {language === 'EN' ? 'Photo Gallery' : 'ફોટો ગેલેરી'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {language === 'EN'
              ? 'Classroom sessions, events, and student achievements.'
              : 'ક્લાસરૂમ સત્રો, કાર્યક્રમો અને સિદ્ધિઓની તસવીરો.'}
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap justify-center gap-2">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                onClick={() => {
                  setActiveCategory(cat.key);
                  setLightboxIndex(null);
                }}
                className={`min-h-[44px] px-4 rounded-xl text-sm font-bold transition-colors ${
                  isActive
                    ? 'bg-[#8B5CF6] text-white'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-[#8B5CF6]'
                }`}
              >
                {language === 'EN' ? cat.labelEN : cat.labelGJ}
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-48 w-full rounded-2xl" />
            ))}
          </div>
        ) : filteredImages.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {filteredImages.map((img, idx) => (
              <button
                key={img._id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="text-left rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#8B5CF6] transition-colors"
              >
                <div className="h-44 sm:h-52 w-full bg-slate-100 dark:bg-slate-950 overflow-hidden">
                  <img
                    src={img.imageUrl}
                    alt={img.caption || img.category}
                    className="w-full h-full object-cover"
                  />
                </div>
                {img.caption && (
                  <div className="p-4">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">
                      {img.caption}
                    </p>
                  </div>
                )}
              </button>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center space-y-2 max-w-md mx-auto">
            <ImageIcon className="w-8 h-8 text-[#8B5CF6] mx-auto" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {language === 'EN' ? 'No photos yet' : 'કોઈ તસવીરો નથી'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'EN'
                ? 'Photos will appear here soon.'
                : 'તસવીરો ટૂંક સમયમાં અહીં દેખાશે.'}
            </p>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightboxIndex !== null && filteredImages[lightboxIndex] && (
        <div className="fixed inset-0 z-[9999] bg-black/90 flex items-center justify-center p-4">
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-4 right-4 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
            aria-label="Close"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="w-full max-w-3xl flex flex-col items-center gap-4">
            <img
              src={filteredImages[lightboxIndex].imageUrl}
              alt={filteredImages[lightboxIndex].caption || 'Gallery Image'}
              className="max-h-[70vh] w-auto object-contain rounded-xl"
            />
            <div className="flex items-center gap-4">
              {filteredImages.length > 1 && (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
                  aria-label="Previous"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
              )}
              <span className="text-xs font-bold text-white">
                {lightboxIndex + 1} / {filteredImages.length}
              </span>
              {filteredImages.length > 1 && (
                <button
                  type="button"
                  onClick={handleNext}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
                  aria-label="Next"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
