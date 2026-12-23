import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { cn } from '@/utils/cn';

interface GalleryItem {
  src: string;
  caption: string;
}

interface MobileGalleryFanDeckProps {
  items: GalleryItem[];
  onOpenLightbox: (index: number) => void;
  intervalMs?: number;
}

/**
 * Idea 4: Interactive Keepsake Fan Deck (mobile-only).
 * Photos fan out like handmade invitation cards pivoted from below.
 * Tap a side card to bring it forward; tap the active center card to open the lightbox.
 */
export function MobileGalleryFanDeck({
  items,
  onOpenLightbox,
  intervalMs = 3600,
}: MobileGalleryFanDeckProps) {
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = items.length;

  useEffect(() => {
    if (count <= 1 || paused || prefersReduced) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [count, paused, prefersReduced, intervalMs]);

  if (count === 0) return null;

  const goPrev = () => {
    setPaused(true);
    setActiveIndex((prev) => (prev - 1 + count) % count);
  };

  const goNext = () => {
    setPaused(true);
    setActiveIndex((prev) => (prev + 1) % count);
  };

  // Compute shortest wrapped offset (-floor(n/2) .. +floor(n/2))
  const getOffset = (idx: number) => {
    let diff = idx - activeIndex;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    return diff;
  };

  return (
    <div
      className="mt-10 sm:hidden"
      onTouchStart={() => setPaused(true)}
      aria-roledescription="carousel"
      aria-label="Gallery keepsake fan deck"
    >
      {/* Fanned Cards Stage */}
      <div className="relative mx-auto h-[300px] w-full max-w-[340px] overflow-visible">
        {items.map((item, idx) => {
          const offset = getOffset(idx);
          const absOffset = Math.abs(offset);
          const isVisible = absOffset <= 2;
          const isCenter = offset === 0;

          if (!isVisible) return null;

          const rotate = prefersReduced ? 0 : offset * 14;
          const translateY = isCenter ? -10 : absOffset * 12;
          const scale = isCenter ? 1.03 : absOffset === 1 ? 0.89 : 0.78;
          const translateX = offset * 28;
          const zIndex = 10 - absOffset;
          const opacity = isCenter ? 1 : absOffset === 1 ? 0.92 : 0.65;

          return (
            <motion.button
              key={item.src + idx}
              type="button"
              onClick={() => {
                if (isCenter) {
                  onOpenLightbox(idx);
                } else {
                  setPaused(true);
                  setActiveIndex(idx);
                }
              }}
              aria-label={
                isCenter
                  ? `View ${item.caption} in fullscreen`
                  : `Bring ${item.caption} to front`
              }
              animate={{
                x: translateX,
                y: translateY,
                rotate,
                scale,
                opacity,
              }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              style={{
                zIndex,
                transformOrigin: 'center 290px',
              }}
              className={cn(
                'absolute bottom-3 left-1/2 -ml-[92px] h-[250px] w-[184px] overflow-hidden border-[5px] border-white bg-[#F4EBDD] text-left shadow-[0_18px_36px_rgba(84,19,34,0.2)]',
                isCenter && 'ring-1 ring-[#D6AD62]/70'
              )}
            >
              <img
                src={item.src}
                alt={item.caption}
                loading="lazy"
                className="h-full w-full object-cover"
              />
              {isCenter && (
                <div className="absolute right-2 bottom-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#541322]/80 text-[#E8CC91] backdrop-blur-xs">
                  <Maximize2 className="h-3.5 w-3.5" />
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Caption + Controls */}
      <div className="mt-4 flex flex-col items-center gap-3 text-center">
        <p className="min-h-[24px] font-serif-editorial text-lg text-[#541322]">
          {items[activeIndex].caption}
        </p>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous gallery photo"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D6AD62]/75 bg-white text-[#541322] shadow-xs transition-colors active:bg-[#761B2D] active:text-[#FFF9F0]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <span className="text-[11px] font-medium tracking-[0.2em] text-[#6A5158]">
            {String(activeIndex + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next gallery photo"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D6AD62]/75 bg-white text-[#541322] shadow-xs transition-colors active:bg-[#761B2D] active:text-[#FFF9F0]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <p className="text-[10px] tracking-[0.16em] text-[#6A5158]/75 uppercase">
          Tap side cards to fan · Tap center to zoom
        </p>
      </div>
    </div>
  );
}
