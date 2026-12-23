import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { BRAND_LOGO_PATH } from '@/config/siteConfig';

const SPARKLE_POSITIONS = [
  { top: '14%', left: '14%', size: 14, delay: 0.45 },
  { top: '18%', right: '16%', size: 11, delay: 0.6 },
  { bottom: '20%', left: '18%', size: 10, delay: 0.72 },
  { bottom: '16%', right: '14%', size: 15, delay: 0.52 },
];

/**
 * Fullscreen boutique logo reveal shown on initial load and every browser refresh.
 * Uses mount state (not localStorage) so refreshing always replays the animation,
 * while client-side route transitions inside the SPA remain instantaneous.
 */
export function LogoSplashIntro() {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!visible) return;

    // Prevent background scroll during the brief reveal
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const duration = prefersReduced ? 450 : 2150;
    const timer = window.setTimeout(() => {
      setVisible(false);
    }, duration);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
    };
  }, [visible, prefersReduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label="Welcome to Ruchi Creation — Gifting Moments"
          initial={{ opacity: 1 }}
          exit={
            prefersReduced
              ? { opacity: 0, transition: { duration: 0.25 } }
              : {
                  opacity: 0,
                  scale: 1.04,
                  transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
                }
          }
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#FFF9F0] paper-texture"
        >
          {/* Ambient radial champagne glow */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            className="pointer-events-none absolute h-[420px] w-[420px] rounded-full sm:h-[520px] sm:w-[520px]"
            style={{
              background:
                'radial-gradient(circle, rgba(232,204,145,0.28) 0%, rgba(214,173,98,0.08) 45%, transparent 72%)',
            }}
          />

          {/* Outer slowly rotating subtle concentric ring echoing the logo */}
          {!prefersReduced && (
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 320 320"
              className="pointer-events-none absolute h-[300px] w-[300px] sm:h-[360px] sm:w-[360px]"
              initial={{ opacity: 0, rotate: -25 }}
              animate={{ opacity: 0.45, rotate: 12 }}
              transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <circle
                cx="160"
                cy="160"
                r="152"
                fill="none"
                stroke="#D6AD62"
                strokeWidth="0.75"
                strokeDasharray="28 14 6 14"
              />
              <circle
                cx="160"
                cy="160"
                r="138"
                fill="none"
                stroke="#E8CC91"
                strokeWidth="0.6"
                strokeDasharray="60 22"
              />
            </motion.svg>
          )}

          {/* Medallion Centerpiece */}
          <div className="relative flex items-center justify-center">
            {/* Twinkling champagne-gold sparkles */}
            {!prefersReduced &&
              SPARKLE_POSITIONS.map((s, idx) => (
                <motion.svg
                  key={idx}
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="#D6AD62"
                  style={{
                    position: 'absolute',
                    width: s.size,
                    height: s.size,
                    top: s.top,
                    left: s.left,
                    right: s.right,
                    bottom: s.bottom,
                  }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{
                    opacity: [0, 1, 0.4, 0.9],
                    scale: [0, 1.2, 0.85, 1.05],
                    rotate: [0, 18, 0],
                  }}
                  transition={{
                    duration: 1.4,
                    delay: s.delay,
                    ease: 'easeOut',
                  }}
                >
                  <path d="M12 0C12.4 7.2 16.8 11.6 24 12C16.8 12.4 12.4 16.8 12 24C11.6 16.8 7.2 12.4 0 12C7.2 11.6 11.6 7.2 12 0Z" />
                </motion.svg>
              ))}

            {/* Animated SVG Golden Halo Ring drawing around the logo */}
            <svg
              aria-hidden="true"
              viewBox="0 0 200 200"
              className="h-48 w-48 -rotate-90 sm:h-56 sm:w-56"
            >
              <circle
                cx="100"
                cy="100"
                r="92"
                fill="none"
                stroke="#E8CC91"
                strokeOpacity="0.35"
                strokeWidth="1.5"
              />
              <motion.circle
                cx="100"
                cy="100"
                r="92"
                fill="none"
                stroke="url(#rc-gold-gradient)"
                strokeWidth="2.4"
                strokeLinecap="round"
                initial={prefersReduced ? { pathLength: 1 } : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.05, ease: [0.65, 0, 0.35, 1] }}
              />
              <defs>
                <linearGradient id="rc-gold-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#761B2D" />
                  <stop offset="45%" stopColor="#D6AD62" />
                  <stop offset="100%" stopColor="#E8CC91" />
                </linearGradient>
              </defs>
            </svg>

            {/* Official Ruchi Creation Logo Medallion */}
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, scale: 0.72, rotate: -6 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.9, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="absolute h-40 w-40 overflow-hidden rounded-full bg-white shadow-[0_18px_48px_rgba(84,19,34,0.16)] ring-2 ring-[#D6AD62]/50 sm:h-46 sm:w-46"
            >
              <img
                src={BRAND_LOGO_PATH}
                alt="Ruchi Creation — Gifting Moments"
                className="h-full w-full object-cover"
              />

              {/* Delicate diagonal champagne shimmer sweep */}
              {!prefersReduced && (
                <motion.div
                  aria-hidden="true"
                  initial={{ x: '-140%' }}
                  animate={{ x: '160%' }}
                  transition={{ duration: 0.95, delay: 0.85, ease: [0.4, 0, 0.2, 1] }}
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(115deg, transparent 25%, rgba(255,249,240,0.68) 50%, transparent 75%)',
                  }}
                />
              )}
            </motion.div>
          </div>

          {/* Brand Wordmark Entrance */}
          <div className="relative mt-7 flex flex-col items-center text-center">
            <motion.h1
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-3xl font-semibold tracking-[0.04em] text-[#541322] sm:text-4xl"
            >
              Ruchi Creation
            </motion.h1>

            {/* Drawing gold hairline */}
            <motion.div
              aria-hidden="true"
              initial={prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.55, delay: 0.92, ease: [0.22, 1, 0.36, 1] }}
              className="my-2.5 h-[1.5px] w-28 origin-center bg-gradient-to-r from-transparent via-[#D6AD62] to-transparent"
            />

            <motion.p
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, letterSpacing: '0.16em' }}
              animate={{ opacity: 1, letterSpacing: '0.32em' }}
              transition={{ duration: 0.7, delay: 1.0, ease: [0.22, 1, 0.36, 1] }}
              className="text-[11px] font-medium text-[#761B2D] uppercase sm:text-xs"
            >
              Gifting Moments
            </motion.p>
          </div>

          {/* Subtle Skip Intro button */}
          <button
            type="button"
            onClick={() => setVisible(false)}
            className="absolute right-6 bottom-6 text-[10px] font-medium tracking-[0.22em] text-[#6A5158]/70 uppercase transition-colors hover:text-[#761B2D]"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
