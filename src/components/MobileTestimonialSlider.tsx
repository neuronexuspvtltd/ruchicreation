import { Quote } from 'lucide-react';
import { Testimonial } from '@/types';

interface MobileTestimonialSliderProps {
  testimonials: Testimonial[];
}

/**
 * Seamless, continuously gliding mobile-only testimonials marquee.
 * Cards are uniform height/width and never pause between slides.
 * Hidden from `md:` upward so desktop keeps the 3-column grid untouched.
 */
export function MobileTestimonialSlider({ testimonials }: MobileTestimonialSliderProps) {
  if (testimonials.length === 0) return null;

  // Duplicate list so the horizontal loop wraps seamlessly with zero gap
  const loopItems = [...testimonials, ...testimonials];

  return (
    <div
      className="relative -mx-4 mt-12 overflow-hidden sm:-mx-6 md:hidden"
      aria-label="Customer testimonials"
    >
      {/* Subtle edge fades for a luxury magazine marquee feel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 bottom-0 left-0 z-10 w-6 bg-gradient-to-r from-white to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 bottom-0 z-10 w-6 bg-gradient-to-l from-white to-transparent"
      />

      <div className="rc-testimonial-marquee flex w-max gap-4 px-4">
        {loopItems.map((t, idx) => (
          <figure
            key={`${t.id}-${idx}`}
            aria-hidden={idx >= testimonials.length}
            className="flex h-[310px] w-[285px] shrink-0 flex-col border border-[#D6AD62]/30 bg-[#FFF9F0] p-7"
          >
            <Quote className="h-7 w-7 shrink-0 text-[#D6AD62]" strokeWidth={1.3} />
            <blockquote className="mt-5 flex-1 font-serif-editorial text-lg leading-relaxed italic text-[#352329]">
              “{t.quote}”
            </blockquote>
            <figcaption className="mt-5 border-t border-[#D6AD62]/25 pt-4">
              <p className="font-display text-base font-medium text-[#541322]">{t.name}</p>
              <p className="mt-0.5 text-xs tracking-[0.14em] text-[#761B2D]/80 uppercase">
                {t.occasion}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>

      <style>{`
        @keyframes rc-testimonial-scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .rc-testimonial-marquee {
          animation: rc-testimonial-scroll 22s linear infinite;
          will-change: transform;
        }
        @media (prefers-reduced-motion: reduce) {
          .rc-testimonial-marquee {
            animation: none;
            overflow-x: auto;
          }
        }
      `}</style>
    </div>
  );
}
