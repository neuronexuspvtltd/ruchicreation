import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { Testimonial } from '@/types';
import { cn } from '@/utils/cn';

interface MobileTestimonialSliderProps {
  testimonials: Testimonial[];
  intervalMs?: number;
}

/**
 * Automatic mobile-only testimonials slideshow with smooth horizontal slide,
 * prev/next controls, and dot indicators. Hidden from `md:` upward so desktop
 * keeps the original 3-column grid untouched.
 */
export function MobileTestimonialSlider({
  testimonials,
  intervalMs = 4500,
}: MobileTestimonialSliderProps) {
  const prefersReduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);

  const count = testimonials.length;

  useEffect(() => {
    if (count <= 1 || paused || prefersReduced) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setIndex((prev) => (prev + 1) % count);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [count, paused, prefersReduced, intervalMs]);

  if (count === 0) return null;

  const current = testimonials[index];

  const goPrev = () => {
    setPaused(true);
    setDirection(-1);
    setIndex((prev) => (prev - 1 + count) % count);
  };

  const goNext = () => {
    setPaused(true);
    setDirection(1);
    setIndex((prev) => (prev + 1) % count);
  };

  return (
    <div
      className="mt-12 md:hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      aria-roledescription="carousel"
      aria-label="Customer testimonials slideshow"
    >
      <div className="relative overflow-hidden">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.figure
            key={current.id}
            custom={direction}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? 44 : -44 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? -44 : 44 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="flex min-h-[250px] flex-col border border-[#D6AD62]/30 bg-[#FFF9F0] p-7"
          >
            <Quote className="h-7 w-7 text-[#D6AD62]" strokeWidth={1.3} />
            <blockquote className="mt-5 flex-1 font-serif-editorial text-xl leading-relaxed italic text-[#352329]">
              “{current.quote}”
            </blockquote>
            <figcaption className="mt-6 border-t border-[#D6AD62]/25 pt-4">
              <p className="font-display text-base font-medium text-[#541322]">{current.name}</p>
              <p className="mt-0.5 text-xs tracking-[0.14em] text-[#761B2D]/80 uppercase">
                {current.occasion}
              </p>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>

      {/* Controls & Dots */}
      {count > 1 && (
        <div className="mt-5 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous testimonial"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D6AD62]/70 bg-white text-[#541322] transition-colors active:bg-[#761B2D] active:text-[#FFF9F0]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2" role="tablist">
            {testimonials.map((t, i) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`View review by ${t.name}`}
                onClick={() => {
                  setPaused(true);
                  setDirection(i >= index ? 1 : -1);
                  setIndex(i);
                }}
                className={cn(
                  'h-2 rounded-full transition-all duration-300',
                  i === index ? 'w-6 bg-[#761B2D]' : 'w-2 bg-[#D6AD62]/55'
                )}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next testimonial"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D6AD62]/70 bg-white text-[#541322] transition-colors active:bg-[#761B2D] active:text-[#FFF9F0]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
