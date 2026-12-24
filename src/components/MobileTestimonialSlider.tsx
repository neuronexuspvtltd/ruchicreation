import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Quote } from 'lucide-react';
import { Testimonial } from '@/types';
import { cn } from '@/utils/cn';

interface MobileTestimonialSliderProps {
  testimonials: Testimonial[];
  intervalMs?: number;
}

/**
 * Automatic mobile-only testimonials slideshow without arrows.
 * - Continuously auto-scrolls between reviews.
 * - Tapping the card pauses auto-scrolling so the visitor can read calmly.
 * - Swiping left/right (or tapping again) advances/resumes automatic scrolling.
 */
export function MobileTestimonialSlider({
  testimonials,
  intervalMs = 3600,
}: MobileTestimonialSliderProps) {
  const prefersReduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const didSwipe = useRef(false);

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

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    didSwipe.current = false;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(deltaX) > 40) {
      didSwipe.current = true;
      if (deltaX < 0) {
        setDirection(1);
        setIndex((prev) => (prev + 1) % count);
      } else {
        setDirection(-1);
        setIndex((prev) => (prev - 1 + count) % count);
      }
      // Swiping resumes continuous automatic scrolling
      setPaused(false);
    }
  };

  const handleCardClick = () => {
    if (didSwipe.current) {
      didSwipe.current = false;
      return;
    }
    setPaused((prev) => !prev);
  };

  return (
    <div
      className="mt-12 md:hidden"
      aria-roledescription="carousel"
      aria-label="Customer testimonials slideshow"
    >
      <div
        className="relative overflow-hidden select-none"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={handleCardClick}
      >
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.figure
            key={current.id}
            custom={direction}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? 44 : -44 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: direction > 0 ? -44 : 44 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex min-h-[250px] cursor-pointer flex-col border border-[#D6AD62]/30 bg-[#FFF9F0] p-7"
          >
            <Quote className="h-7 w-7 text-[#D6AD62]" strokeWidth={1.3} />
            <blockquote className="mt-5 flex-1 font-serif-editorial text-xl leading-relaxed italic text-[#352329]">
              “{current.quote}”
            </blockquote>
            <figcaption className="mt-6 flex items-end justify-between border-t border-[#D6AD62]/25 pt-4">
              <div>
                <p className="font-display text-base font-medium text-[#541322]">{current.name}</p>
                <p className="mt-0.5 text-xs tracking-[0.14em] text-[#761B2D]/80 uppercase">
                  {current.occasion}
                </p>
              </div>
              {paused && (
                <span className="text-[10px] tracking-[0.16em] text-[#6A5158]/70 uppercase">
                  Paused
                </span>
              )}
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>

      {/* Dot Indicators only (no arrows) */}
      {count > 1 && (
        <div className="mt-5 flex items-center justify-center gap-2" role="tablist">
          {testimonials.map((t, i) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`View review by ${t.name}`}
              onClick={() => {
                setDirection(i >= index ? 1 : -1);
                setIndex(i);
                setPaused(false);
              }}
              className={cn(
                'h-2 rounded-full transition-all duration-300',
                i === index ? 'w-6 bg-[#761B2D]' : 'w-2 bg-[#D6AD62]/55'
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
