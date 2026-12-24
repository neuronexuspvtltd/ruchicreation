import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Product } from '@/types';
import { ProductCard } from '@/components/ProductCard';
import { cn } from '@/utils/cn';

interface MobileProductSliderProps {
  products: Product[];
  onViewDetails: (product: Product) => void;
  intervalMs?: number;
}

/**
 * Automatic mobile-only product slideshow with prev/next arrows and dot indicators.
 * Renders only below `sm:` so tablet/desktop grid remains completely untouched.
 */
export function MobileProductSlider({
  products,
  onViewDetails,
  intervalMs = 4000,
}: MobileProductSliderProps) {
  const prefersReduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [paused, setPaused] = useState(false);

  const count = products.length;

  useEffect(() => {
    if (count <= 1 || paused || prefersReduced) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setIndex((prev) => (prev + 1) % count);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [count, paused, prefersReduced, intervalMs]);

  useEffect(() => {
    if (index >= count) setIndex(0);
  }, [count, index]);

  if (count === 0) return null;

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

  const goTo = (nextIdx: number) => {
    setPaused(true);
    setDirection(nextIdx >= index ? 1 : -1);
    setIndex(nextIdx);
  };

  return (
    <div
      className="relative mt-10 sm:hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      aria-roledescription="carousel"
      aria-label="Featured creations slideshow"
    >
      {/* Slide viewport — overlapping Silk Curtain Wipe */}
      <div className="relative overflow-hidden">
        <div className="grid">
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            <motion.div
              key={products[index].id}
              custom={direction}
              variants={{
                enter: (dir: 1 | -1) =>
                  prefersReduced
                    ? { opacity: 0, zIndex: 2 }
                    : {
                        clipPath:
                          dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)',
                        scale: 1.04,
                        opacity: 1,
                        zIndex: 2,
                      },
                center: prefersReduced
                  ? { opacity: 1, zIndex: 2 }
                  : {
                      clipPath: 'inset(0 0 0 0%)',
                      scale: 1,
                      opacity: 1,
                      zIndex: 2,
                    },
                exit: prefersReduced
                  ? { opacity: 0, zIndex: 1 }
                  : {
                      scale: 0.96,
                      opacity: 0.35,
                      zIndex: 1,
                    },
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.65, ease: [0.65, 0, 0.35, 1] }}
              className="col-start-1 row-start-1"
            >
              <ProductCard
                product={products[index]}
                index={0}
                onViewDetails={onViewDetails}
                compactMobile
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Left & Right Arrow Controls */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous product"
              className="absolute top-[28%] left-2.5 z-10 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#D6AD62]/70 bg-[#FFF9F0]/92 text-[#541322] shadow-md backdrop-blur-xs transition-colors active:bg-[#761B2D] active:text-[#FFF9F0]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next product"
              className="absolute top-[28%] right-2.5 z-10 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#D6AD62]/70 bg-[#FFF9F0]/92 text-[#541322] shadow-md backdrop-blur-xs transition-colors active:bg-[#761B2D] active:text-[#FFF9F0]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {/* Dot Indicators */}
      {count > 1 && (
        <div className="mt-5 flex items-center justify-center gap-2" role="tablist">
          {products.map((p, i) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Go to slide ${i + 1}: ${p.name}`}
              onClick={() => goTo(i)}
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
