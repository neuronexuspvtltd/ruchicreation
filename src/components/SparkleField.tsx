import { motion, useReducedMotion } from 'framer-motion';

interface SparkleFieldProps {
  variant?: 'hero' | 'dark';
}

const SPARKLES = [
  { top: '12%', left: '8%', size: 12, delay: 0 },
  { top: '24%', right: '10%', size: 16, delay: 1.1 },
  { bottom: '20%', left: '14%', size: 10, delay: 2.0 },
  { bottom: '28%', right: '18%', size: 14, delay: 0.6 },
  { top: '52%', left: '4%', size: 9, delay: 1.7 },
  { top: '42%', right: '5%', size: 11, delay: 2.4 },
];

/**
 * Subtle four-point champagne gold sparkles placed softly in hero & CTA sections.
 */
export function SparkleField({ variant = 'hero' }: SparkleFieldProps) {
  const prefersReduced = useReducedMotion();
  const color = variant === 'dark' ? '#E8CC91' : '#D6AD62';

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {SPARKLES.map((s, idx) => (
        <motion.svg
          key={idx}
          viewBox="0 0 24 24"
          fill={color}
          style={{
            position: 'absolute',
            width: s.size,
            height: s.size,
            top: s.top,
            left: s.left,
            right: s.right,
            bottom: s.bottom,
          }}
          initial={{ opacity: 0.35, scale: 0.9 }}
          animate={
            prefersReduced
              ? { opacity: 0.4 }
              : {
                  opacity: [0.25, 0.85, 0.25],
                  scale: [0.85, 1.15, 0.85],
                  rotate: [0, 12, 0],
                }
          }
          transition={{
            duration: 4.5 + idx * 0.4,
            repeat: Infinity,
            delay: s.delay,
            ease: 'easeInOut',
          }}
        >
          <path d="M12 0C12.4 7.2 16.8 11.6 24 12C16.8 12.4 12.4 16.8 12 24C11.6 16.8 7.2 12.4 0 12C7.2 11.6 11.6 7.2 12 0Z" />
        </motion.svg>
      ))}
    </div>
  );
}
