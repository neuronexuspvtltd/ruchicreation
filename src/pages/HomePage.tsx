import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ChevronDown,
  Gift,
  Heart,
  MessageCircle,
  Quote,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { SparkleField } from '@/components/SparkleField';
import { ProductCard } from '@/components/ProductCard';
import { MobileProductSlider } from '@/components/MobileProductSlider';
import { MobileGalleryFanDeck } from '@/components/MobileGalleryFanDeck';
import { ProductModal } from '@/components/ProductModal';
import { LightboxModal } from '@/components/LightboxModal';
import { DEMO_TESTIMONIALS } from '@/config/demoData';
import { BRAND_LOGO_PATH, WHY_CHOOSE_FEATURES } from '@/config/siteConfig';
import { useCatalogue } from '@/hooks/useCatalogue';
import { Product } from '@/types';
import { buildWhatsAppUrl } from '@/utils/whatsapp';
import { optimizeImageUrl } from '@/utils/image';

const FEATURE_ICONS = [Heart, Wand2, Sparkles, Gift];

const HERO_ROTATING_WORDS = [
  'Beautiful Story.',
  'Sweet Surprise.',
  'Timeless Memory.',
  'Golden Moment.',
];

const MOBILE_GOLD_SPARKLES = [
  { left: '12%', size: 8, delay: 0, duration: 5.4 },
  { left: '26%', size: 6, delay: 1.4, duration: 6.2 },
  { left: '44%', size: 9, delay: 2.3, duration: 5.8 },
  { left: '62%', size: 7, delay: 0.7, duration: 6.5 },
  { left: '78%', size: 8, delay: 1.9, duration: 5.6 },
  { left: '89%', size: 5, delay: 3.1, duration: 6.0 },
];

const GALLERY_ITEMS = [
  { src: '/images/hero-bouquet.jpg', caption: 'Royal Burgundy Chocolate Bouquet' },
  { src: '/images/cat-bride-groom.jpg', caption: 'Ivory & Gold Bride–Groom Trousseau Box' },
  { src: '/images/cat-money.jpg', caption: 'Rose & Currency Blessing Bouquet' },
  { src: '/images/cat-snack.jpg', caption: 'Artisan Celebration Snack Bouquet' },
  { src: '/images/cat-custom.jpg', caption: 'Wax-Sealed Custom Keepsake Hamper' },
  { src: '/images/occasion-anniversary.jpg', caption: 'Velvet Rose Anniversary Collection' },
  { src: '/images/occasion-wedding.jpg', caption: 'Traditional Wedding Trousseau Platter' },
  { src: '/images/occasion-festive.jpg', caption: 'Festive Radiance Gourmet Hamper' },
];

export function HomePage() {
  const { collections, categories, products, settings, customGiftSettings } = useCatalogue();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [heroWordIndex, setHeroWordIndex] = useState(0);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;
    const timer = window.setInterval(() => {
      setHeroWordIndex((prev) => (prev + 1) % HERO_ROTATING_WORDS.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [prefersReduced]);

  const activeCollections = useMemo(
    () => collections.filter((c) => c.isActive !== false).sort((a, b) => a.displayOrder - b.displayOrder),
    [collections]
  );

  const featuredProducts = useMemo(() => {
    const featured = products.filter((p) => p.featured);
    return (featured.length > 0 ? featured : products).slice(0, 6);
  }, [products]);

  const whatsappUrl = buildWhatsAppUrl({ whatsappNumber: settings.whatsappNumber });
  const customWhatsAppUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    customMessage: customGiftSettings.whatsappMessage,
  });

  return (
    <div className="overflow-x-clip">
      {/* ================================================================
          1. HERO SECTION — Asymmetric Editorial Luxury Layout
      ================================================================ */}
      <section className="relative flex min-h-[calc(100svh-80px)] flex-col overflow-hidden bg-[#FFF9F0] paper-texture lg:block lg:min-h-0 lg:pt-16 lg:pb-32">
        {/* Mobile-only Option C + Idea B: Unobstructed sunlit photo with drifting gold sparkles */}
        <div className="relative h-[44svh] min-h-[290px] max-h-[420px] w-full shrink-0 overflow-hidden bg-[#F4EBDD] lg:hidden">
          <img
            src="/images/occasion-birthday.jpg"
            alt="Ruchi Creation luxury gift box with blush roses and satin ribbon"
            className="h-full w-full object-cover object-center"
          />

          {/* Delicate drifting champagne-gold sparkles/motes */}
          {!prefersReduced && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              {MOBILE_GOLD_SPARKLES.map((s, idx) => (
                <motion.span
                  key={idx}
                  initial={{ y: 0, opacity: 0, scale: 0.7 }}
                  animate={{
                    y: -260,
                    opacity: [0, 0.9, 0.75, 0],
                    scale: [0.7, 1.15, 0.95, 0.6],
                    rotate: [0, 28, -14, 36],
                  }}
                  transition={{
                    duration: s.duration,
                    delay: s.delay,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  style={{
                    position: 'absolute',
                    left: s.left,
                    bottom: 24,
                    width: s.size,
                    height: s.size,
                    borderRadius: '9999px',
                    background:
                      'radial-gradient(circle, #FFF9F0 0%, #E8CC91 55%, #D6AD62 100%)',
                    boxShadow: '0 0 10px rgba(232, 204, 145, 0.9)',
                  }}
                />
              ))}
            </div>
          )}

          <svg
            aria-hidden="true"
            viewBox="0 0 360 44"
            preserveAspectRatio="none"
            className="pointer-events-none absolute right-0 -bottom-px left-0 h-11 w-full"
          >
            <path d="M0,28 Q180,0 360,28 L360,44 L0,44 Z" fill="#FFF9F0" />
            <path d="M0,28 Q180,0 360,28" fill="none" stroke="#D6AD62" strokeWidth="1.6" />
          </svg>
        </div>

        <svg
          aria-hidden="true"
          viewBox="0 0 1440 320"
          className="pointer-events-none absolute right-0 bottom-0 left-0 hidden w-full opacity-45 lg:block"
        >
          <path
            fill="none"
            stroke="#D6AD62"
            strokeWidth="1.2"
            d="M0,250 C360,120 720,310 1080,180 C1240,120 1360,150 1440,190"
          />
          <path
            fill="none"
            stroke="#E8CC91"
            strokeWidth="0.9"
            d="M0,275 C420,160 760,320 1160,195 C1290,155 1380,175 1440,210"
          />
        </svg>

        <div className="hidden lg:block">
          <SparkleField variant="hero" />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center px-6 pt-3 pb-10 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-8 lg:py-0">
          <div className="flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-left">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 lg:border lg:border-[#D6AD62]/55 lg:bg-white/80 lg:px-4 lg:py-1.5 lg:backdrop-blur-xs"
            >
              <Sparkles className="h-3 w-3 text-[#D6AD62] lg:h-3.5 lg:w-3.5" />
              <span className="text-[10px] font-medium tracking-[0.24em] text-[#761B2D] uppercase lg:text-[11px]">
                Personalized Gifting Boutique
              </span>
            </motion.div>

            <motion.h1
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3 font-display text-[36px] leading-[1.12] font-medium tracking-[-0.015em] text-[#541322] sm:text-5xl lg:mt-7 lg:text-[68px] lg:leading-[1.08]"
            >
              Every Gift Tells a{' '}
              {/* Mobile-only rotating italic line */}
              <span className="relative mt-0.5 block min-h-[1.2em] overflow-hidden font-serif-editorial italic font-normal text-[#761B2D] lg:hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={heroWordIndex}
                    initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
                    transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-block"
                  >
                    {HERO_ROTATING_WORDS[heroWordIndex]}
                  </motion.span>
                </AnimatePresence>
              </span>
              {/* Desktop static line (unchanged) */}
              <span className="hidden font-serif-editorial italic font-normal text-[#761B2D] lg:inline">
                Beautiful Story.
              </span>
            </motion.h1>

            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mt-3.5 max-w-[310px] text-[14px] leading-relaxed text-[#6A5158] sm:max-w-md sm:text-base lg:mt-6 lg:max-w-lg lg:text-lg"
            >
              {settings.heroSubheading}
            </motion.p>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 flex flex-col items-center gap-3.5 sm:flex-row lg:mt-9 lg:items-center"
            >
              <Link
                to="/collection"
                className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-[#761B2D] px-8 py-3.5 text-xs font-medium tracking-[0.18em] text-[#FFF9F0] uppercase shadow-[0_12px_28px_rgba(84,19,34,0.22)] transition-all duration-300 hover:bg-[#541322] lg:rounded-none lg:py-4 lg:shadow-none lg:hover:shadow-[0_14px_30px_rgba(84,19,34,0.22)]"
              >
                Explore Our Collection
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden items-center justify-center gap-2.5 border border-[#D6AD62] bg-white px-7 py-4 text-xs font-medium tracking-[0.18em] text-[#541322] uppercase transition-all duration-300 hover:bg-[#F4EBDD] lg:inline-flex"
              >
                <MessageCircle className="h-4 w-4 text-[#25D366]" />
                Enquire on WhatsApp
              </a>
            </motion.div>

            {/* Desktop-only trust micro-line */}
            <motion.div
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.55 }}
              className="mt-10 hidden flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#D6AD62]/30 pt-6 text-xs tracking-[0.1em] text-[#6A5158] uppercase lg:flex"
            >
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D6AD62]" />
                Handcrafted to Order
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D6AD62]" />
                3 Collections · 33 Categories
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D6AD62]" />
                WhatsApp Concierge
              </span>
            </motion.div>
          </div>

          <div className="relative hidden lg:col-span-6 lg:block">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.95, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="relative mx-auto max-w-lg lg:max-w-none"
            >
              <div
                aria-hidden="true"
                className="absolute -top-4 -right-4 bottom-6 left-6 border border-[#D6AD62]/55 sm:-top-5 sm:-right-5"
              />
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F4EBDD] shadow-[0_24px_60px_rgba(84,19,34,0.14)]">
                <img
                  src="/images/hero-bouquet.jpg"
                  alt="Signature handmade burgundy chocolate bouquet by Ruchi Creation"
                  className="h-full w-full object-cover"
                />
              </div>

              <motion.div
                animate={prefersReduced ? undefined : { y: [0, -8, 0] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -bottom-6 -left-3 flex items-center gap-3.5 border border-[#D6AD62]/60 bg-[#FFF9F0]/95 p-3 pr-5 shadow-[0_14px_38px_rgba(84,19,34,0.14)] backdrop-blur-sm sm:-left-8 sm:p-3.5 sm:pr-6"
              >
                <img
                  src={BRAND_LOGO_PATH}
                  alt="Ruchi Creation Medallion"
                  className="h-14 w-14 rounded-full object-cover ring-1 ring-[#D6AD62]/60"
                />
                <div>
                  <p className="font-display text-sm font-semibold text-[#541322]">
                    {settings.brandName}
                  </p>
                  <p className="text-[10px] tracking-[0.2em] text-[#761B2D] uppercase">
                    Gifting Moments
                  </p>
                </div>
              </motion.div>

              <div className="absolute top-10 -right-8 hidden w-36 overflow-hidden border-4 border-[#FFF9F0] shadow-xl xl:block">
                <img
                  src="/images/cat-bride-groom.jpg"
                  alt="Luxury wedding gift hamper"
                  className="aspect-square w-full object-cover"
                />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Mobile-only subtle scroll cue */}
        <motion.div
          aria-hidden="true"
          animate={prefersReduced ? undefined : { y: [0, 5, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          className="relative z-10 flex flex-col items-center gap-1 pb-6 lg:hidden"
        >
          <span className="text-[10px] font-medium tracking-[0.24em] text-[#6A5158]/80 uppercase">
            Scroll to Explore
          </span>
          <ChevronDown className="h-4 w-4 text-[#D6AD62]" />
        </motion.div>
      </section>

      {/* ================================================================
          2. EXPLORE OUR 3 MAIN COLLECTIONS — Prominent Showcase
      ================================================================ */}
      <section className="relative bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-medium tracking-[0.26em] text-[#761B2D] uppercase">
              Signature Catalogue
            </p>
            <h2 className="mt-3 font-display text-4xl font-medium text-[#541322] sm:text-5xl">
              Find the Perfect Gift
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#6A5158] sm:text-base">
              Explore our three curated collections covering handcrafted bouquets, luxury gift
              hampers, and traditional festive creations.
            </p>
          </Reveal>

          <div className="mt-14 grid grid-cols-1 gap-7 lg:grid-cols-3">
            {activeCollections.map((col, idx) => {
              const catCount = categories.filter(
                (c) => c.collectionId === col.id && c.isActive !== false
              ).length;
              return (
                <Reveal key={col.id} delay={idx * 0.08}>
                  <Link
                    to={`/collections/${col.slug}`}
                    className="group flex h-full flex-col border border-[#D6AD62]/35 bg-[#FFF9F0]/45 transition-all duration-500 hover:border-[#D6AD62] hover:shadow-[0_20px_48px_rgba(84,19,34,0.1)]"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#F4EBDD]">
                      <img
                        src={optimizeImageUrl(col.coverImage, 800)}
                        alt={col.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <span className="absolute top-3 right-3 border border-[#D6AD62]/70 bg-[#541322]/90 px-3 py-1 text-[10px] font-medium tracking-[0.16em] text-[#E8CC91] uppercase">
                        {catCount} Categories
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-7">
                      <h3 className="font-display text-2xl font-medium text-[#541322] transition-colors group-hover:text-[#761B2D] sm:text-3xl">
                        {col.name}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#6A5158]">
                        {col.description}
                      </p>
                      <span className="mt-auto inline-flex items-center gap-2 pt-6 text-[11px] font-medium tracking-[0.2em] text-[#761B2D] uppercase">
                        Explore Collection
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          3. CUSTOM GIFT HIGHLIGHT — "Your Imagination. Our Creation."
      ================================================================ */}
      {customGiftSettings.isEnabled && (
        <section className="relative overflow-hidden bg-[#541322] py-20 text-[#FFF9F0] sm:py-26">
          <SparkleField variant="dark" />
          <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <Reveal className="lg:col-span-6">
              <p className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.26em] text-[#E8CC91] uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Personalized Creations
              </p>
              <h2 className="mt-4 font-display text-4xl leading-tight font-medium sm:text-5xl">
                {customGiftSettings.heading}
              </h2>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#FFF9F0]/80">
                {customGiftSettings.description}
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <a
                  href={customWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-[#D6AD62] px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-[#541322] uppercase transition-colors hover:bg-[#E8CC91]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Create Your Custom Gift
                </a>
                <Link
                  to="/custom-gifts"
                  className="inline-flex items-center justify-center gap-2 border border-[#E8CC91]/55 px-7 py-3.5 text-xs font-medium tracking-[0.18em] text-[#FFF9F0] uppercase transition-colors hover:bg-[#761B2D]"
                >
                  Share Idea Form
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>

            <Reveal delay={0.12} className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-4">
                {customGiftSettings.showcaseImages.slice(0, 4).map((img, i) => (
                  <div
                    key={img + i}
                    className={`overflow-hidden border border-[#D6AD62]/40 ${
                      i % 2 === 1 ? 'mt-6' : ''
                    }`}
                  >
                    <img
                      src={optimizeImageUrl(img, 500)}
                      alt={`Custom creation ${i + 1}`}
                      loading="lazy"
                      className="aspect-[4/5] w-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* ================================================================
          4. FEATURED PRODUCTS — Dynamic Catalogue Showcase
      ================================================================ */}
      <section className="bg-[#FFF9F0] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:items-end sm:text-left">
            <Reveal>
              <p className="text-xs font-medium tracking-[0.26em] text-[#761B2D] uppercase">
                Signature Showcase
              </p>
              <h2 className="mt-3 font-display text-4xl font-medium text-[#541322] sm:text-5xl">
                Made to Make Them Smile
              </h2>
            </Reveal>

            <Reveal delay={0.1}>
              <Link
                to="/collection"
                className="group inline-flex items-center gap-2 border border-[#761B2D] px-6 py-3 text-xs font-medium tracking-[0.18em] text-[#761B2D] uppercase transition-colors hover:bg-[#761B2D] hover:text-[#FFF9F0]"
              >
                View All Creations
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </Reveal>
          </div>

          {/* Mobile-only automatic slideshow with arrows & dots */}
          <MobileProductSlider
            products={featuredProducts}
            onViewDetails={setSelectedProduct}
          />

          {/* Tablet & Desktop grid (unchanged) */}
          <div className="mt-12 hidden grid-cols-1 gap-6 sm:grid sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {featuredProducts.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                index={idx}
                onViewDetails={setSelectedProduct}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          5. WHY CHOOSE RUCHI CREATION — Editorial Pillars
      ================================================================ */}
      <section className="relative bg-[#F4EBDD]/60 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-medium tracking-[0.26em] text-[#761B2D] uppercase">
              The Boutique Difference
            </p>
            <h2 className="mt-3 font-display text-4xl font-medium text-[#541322] sm:text-5xl">
              Because Every Little Detail Matters.
            </h2>
          </Reveal>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_FEATURES.map((feature, idx) => {
              const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length];
              return (
                <Reveal key={feature.number} delay={idx * 0.08}>
                  <div className="h-full border border-[#D6AD62]/35 bg-white p-7 transition-colors duration-300 hover:border-[#761B2D]">
                    <div className="flex items-center justify-between">
                      <span className="font-serif-editorial text-3xl text-[#D6AD62]">
                        {feature.number}
                      </span>
                      <Icon className="h-5 w-5 text-[#761B2D]" strokeWidth={1.5} />
                    </div>
                    <h3 className="mt-6 font-display text-xl font-medium text-[#541322]">
                      {feature.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#6A5158]">
                      {feature.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================
          7. GALLERY / OUR CREATIONS — Masonry Lightbox
      ================================================================ */}
      <section className="bg-[#FFF9F0] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-medium tracking-[0.26em] text-[#761B2D] uppercase">
              Studio Showcase
            </p>
            <h2 className="mt-3 font-display text-4xl font-medium text-[#541322] sm:text-5xl">
              A Little Peek Into Our Creations
            </h2>
            <p className="mt-3 text-sm text-[#6A5158]">
              Select any photograph to view it in full detail.
            </p>
          </Reveal>

          {/* Mobile-only Idea 4: Interactive Keepsake Fan Deck */}
          <MobileGalleryFanDeck
            items={GALLERY_ITEMS}
            onOpenLightbox={setLightboxIndex}
          />

          {/* Tablet & Desktop masonry gallery (unchanged) */}
          <div className="mt-14 hidden columns-1 gap-5 space-y-5 sm:block sm:columns-2 lg:columns-4">
            {GALLERY_ITEMS.map((item, idx) => (
              <Reveal key={item.src + idx} delay={idx * 0.04} className="break-inside-avoid">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative block w-full cursor-pointer overflow-hidden border border-[#D6AD62]/25 bg-[#F4EBDD] text-left"
                  aria-label={`Open ${item.caption} in lightbox`}
                >
                  <img
                    src={item.src}
                    alt={item.caption}
                    loading="lazy"
                    className={`w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                      idx % 3 === 0 ? 'aspect-[3/4]' : idx % 2 === 0 ? 'aspect-square' : 'aspect-[4/5]'
                    }`}
                  />
                  <div className="absolute inset-0 flex items-end bg-gradient-to-t from-[#541322]/75 via-transparent to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <span className="font-serif-editorial text-base text-[#FFF9F0]">
                      {item.caption}
                    </span>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          8. TESTIMONIALS — Toggleable from Admin Settings
      ================================================================ */}
      {settings.showTestimonials && (
        <section className="border-t border-[#D6AD62]/25 bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-medium tracking-[0.26em] text-[#761B2D] uppercase">
                Kind Words
              </p>
              <h2 className="mt-3 font-display text-4xl font-medium text-[#541322] sm:text-5xl">
                Love Shared, Smiles Created
              </h2>
              <p className="mt-2 text-[11px] tracking-[0.12em] text-[#6A5158]/80 uppercase">
                Placeholder reviews shown during setup — toggle off in Admin → Settings anytime
              </p>
            </Reveal>

            <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
              {DEMO_TESTIMONIALS.map((t, idx) => (
                <Reveal key={t.id} delay={idx * 0.08}>
                  <figure className="flex h-full flex-col border border-[#D6AD62]/30 bg-[#FFF9F0] p-8">
                    <Quote className="h-7 w-7 text-[#D6AD62]" strokeWidth={1.3} />
                    <blockquote className="mt-5 flex-1 font-serif-editorial text-xl leading-relaxed italic text-[#352329]">
                      “{t.quote}”
                    </blockquote>
                    <figcaption className="mt-6 border-t border-[#D6AD62]/25 pt-4">
                      <p className="font-display text-base font-medium text-[#541322]">{t.name}</p>
                      <p className="mt-0.5 text-xs tracking-[0.14em] text-[#761B2D]/80 uppercase">
                        {t.occasion}
                      </p>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================================================================
          9. FINAL CTA SECTION — Deep Burgundy Invitation
      ================================================================ */}
      <section className="relative overflow-hidden bg-[#761B2D] py-24 text-center text-[#FFF9F0] sm:py-32">
        <SparkleField variant="dark" />
        <div className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6">
          <Reveal>
            <p className="text-xs font-medium tracking-[0.28em] text-[#E8CC91] uppercase">
              Bespoke Enquiries
            </p>
            <h2 className="mt-4 font-display text-4xl leading-tight font-medium sm:text-5xl lg:text-6xl">
              Have Something Special in Mind?
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#FFF9F0]/80 sm:text-lg">
              Tell us what you’re dreaming of, and let’s create a gift that makes someone smile.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <a
                href={customWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 bg-[#D6AD62] px-9 py-4 text-xs font-semibold tracking-[0.2em] text-[#541322] uppercase transition-all duration-300 hover:bg-[#E8CC91] hover:shadow-[0_14px_34px_rgba(214,173,98,0.28)]"
              >
                <MessageCircle className="h-4 w-4" />
                Let’s Create Something Special
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onSelectProduct={setSelectedProduct}
      />
      <LightboxModal
        images={GALLERY_ITEMS}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </div>
  );
}
