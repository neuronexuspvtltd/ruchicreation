import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, MessageCircle, Sparkles } from 'lucide-react';
import { Product } from '@/types';
import { useCatalogue } from '@/hooks/useCatalogue';
import { buildWhatsAppUrl, getPriceDisplay } from '@/utils/whatsapp';
import { optimizeImageUrl } from '@/utils/image';
import { cn } from '@/utils/cn';

interface VariantShowcaseProps {
  /** All variants in the current sub-category (at least 1). */
  variants: Product[];
  /** Currently selected variant. */
  activeVariant: Product;
  /** Called whenever the user taps a variant swatch card. */
  onSelectVariant: (variant: Product) => void;
  /** Optional callback before navigating to the dedicated page (e.g. close modal). */
  onNavigate?: () => void;
  /** Show link to open dedicated product URL (useful inside modals). */
  showDedicatedLink?: boolean;
  /** Compact spacing for modal usage vs full page usage. */
  inModal?: boolean;
}

/**
 * Amazon-inspired multi-variant showcase structure styled strictly in Ruchi Creation's
 * burgundy, champagne gold, and warm ivory aesthetic:
 * - Desktop: Left vertical thumbnail rail + large main image | Right details + grid of variant swatches
 * - Mobile: Top title + swipe-friendly image carousel with dots | Horizontal scrollable variant swatches | Details + CTA
 */
export function VariantShowcase({
  variants,
  activeVariant,
  onSelectVariant,
  onNavigate,
  showDedicatedLink = true,
  inModal = false,
}: VariantShowcaseProps) {
  const { settings } = useCatalogue();
  const [imageIndex, setImageIndex] = useState(0);

  // Reset image gallery to primary image whenever user switches variant
  useEffect(() => {
    setImageIndex(0);
  }, [activeVariant.id]);

  const gallery = activeVariant.images?.length
    ? activeVariant.images
    : [activeVariant.primaryImage];
  const currentImg = gallery[imageIndex] || gallery[0];

  const priceDisplay = getPriceDisplay({
    pricingType: activeVariant.pricingType,
    price: activeVariant.price,
    startingPrice: activeVariant.startingPrice,
  });

  const productUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/collection/${activeVariant.slug}`
      : undefined;

  const whatsappUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    productName: activeVariant.name,
    categoryName: activeVariant.categoryName,
    productUrl,
  });

  const hasMultipleVariants = variants.length > 1;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
      {/* Mobile-only Title above image (Amazon mobile pattern) */}
      <div className="lg:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-medium tracking-[0.22em] text-[#761B2D] uppercase">
            {activeVariant.categoryName}
          </span>
          {activeVariant.isDemo && (
            <span className="border border-[#D6AD62]/70 bg-[#F4EBDD] px-2 py-0.5 text-[9px] font-medium tracking-[0.12em] text-[#541322] uppercase">
              Demo Sample
            </span>
          )}
        </div>
        <h2 className="mt-1.5 font-display text-2xl leading-snug font-medium text-[#541322]">
          {activeVariant.name}
        </h2>
      </div>

      {/* =================================================================
          LEFT COLUMN: Gallery (Vertical Thumbnail Rail on Desktop + Dots on Mobile)
      ================================================================= */}
      <div className="lg:col-span-6">
        <div className="flex flex-col-reverse gap-3 lg:flex-row">
          {/* Desktop Vertical Thumbnail Strip */}
          {gallery.length > 1 && (
            <div className="hidden shrink-0 flex-col gap-2.5 lg:flex">
              {gallery.map((img, i) => (
                <button
                  key={img + i}
                  type="button"
                  onClick={() => setImageIndex(i)}
                  onMouseEnter={() => setImageIndex(i)}
                  aria-label={`View image ${i + 1}`}
                  className={cn(
                    'h-16 w-14 overflow-hidden border-2 bg-[#F4EBDD] transition-all',
                    i === imageIndex
                      ? 'border-[#761B2D] opacity-100 shadow-sm'
                      : 'border-[#D6AD62]/30 opacity-70 hover:border-[#D6AD62] hover:opacity-100'
                  )}
                >
                  <img
                    src={optimizeImageUrl(img, 180)}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Main Image Stage */}
          <div className="relative flex-1">
            <div
              className={cn(
                'relative overflow-hidden border border-[#D6AD62]/30 bg-[#F4EBDD]',
                inModal ? 'aspect-[4/4] sm:aspect-[4/4.5]' : 'aspect-[4/5]'
              )}
            >
              <img
                src={optimizeImageUrl(currentImg, 1000)}
                alt={activeVariant.name}
                className="h-full w-full object-cover transition-opacity duration-300"
              />

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setImageIndex((prev) => (prev - 1 + gallery.length) % gallery.length)
                    }
                    aria-label="Previous image"
                    className="absolute top-1/2 left-2.5 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#D6AD62]/50 bg-[#FFF9F0]/90 text-[#541322] shadow-sm transition-colors hover:bg-[#761B2D] hover:text-[#FFF9F0]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageIndex((prev) => (prev + 1) % gallery.length)}
                    aria-label="Next image"
                    className="absolute top-1/2 right-2.5 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#D6AD62]/50 bg-[#FFF9F0]/90 text-[#541322] shadow-sm transition-colors hover:bg-[#761B2D] hover:text-[#FFF9F0]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>

            {/* Mobile Dot Indicators below main image (Amazon mobile pattern) */}
            {gallery.length > 1 && (
              <div className="mt-3 flex items-center justify-center gap-2 lg:hidden">
                {gallery.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setImageIndex(i)}
                    aria-label={`Select photo ${i + 1}`}
                    className={cn(
                      'h-2 rounded-full transition-all',
                      i === imageIndex ? 'w-5 bg-[#761B2D]' : 'w-2 bg-[#D6AD62]/55'
                    )}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =================================================================
          RIGHT COLUMN: Variant Swatch Selector + Details + WhatsApp CTA
      ================================================================= */}
      <div className="flex flex-col lg:col-span-6">
        {/* Desktop Title */}
        <div className="hidden lg:block">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium tracking-[0.22em] text-[#761B2D] uppercase">
              {activeVariant.categoryName}
            </span>
            {activeVariant.isDemo && (
              <span className="border border-[#D6AD62]/70 bg-[#F4EBDD] px-2 py-0.5 text-[10px] font-medium tracking-[0.12em] text-[#541322] uppercase">
                Demo Sample
              </span>
            )}
          </div>
          <h2 className="mt-2 font-display text-3xl leading-tight font-medium text-[#541322] xl:text-4xl">
            {activeVariant.name}
          </h2>
        </div>

        {/* Active Variant Price */}
        <p className="font-serif-editorial text-2xl font-medium text-[#761B2D] lg:mt-4">
          {priceDisplay.isNumeric ? (
            <>
              {priceDisplay.prefix && (
                <span className="mr-2 font-sans text-xs tracking-[0.14em] text-[#6A5158] uppercase">
                  {priceDisplay.prefix}
                </span>
              )}
              {priceDisplay.value}
            </>
          ) : (
            <span className="font-sans text-xs font-medium tracking-[0.18em] text-[#761B2D] uppercase">
              {priceDisplay.label}
            </span>
          )}
        </p>

        {/* Availability & Customizable Pills */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium tracking-[0.12em] uppercase',
              activeVariant.available
                ? 'bg-[#E8CC91]/35 text-[#541322]'
                : 'bg-[#352329]/12 text-[#352329]'
            )}
          >
            <span
              className={cn(
                'h-2 w-2 rounded-full',
                activeVariant.available ? 'bg-[#761B2D]' : 'bg-[#6A5158]'
              )}
            />
            {activeVariant.available ? 'Available for Orders' : 'Currently Unavailable'}
          </span>
          {activeVariant.isCustomizable && (
            <span className="inline-flex items-center gap-1 border border-[#D6AD62]/50 bg-white px-3 py-1 text-[11px] font-medium tracking-[0.1em] text-[#541322] uppercase">
              <Sparkles className="h-3 w-3 text-[#D6AD62]" />
              Customizable
            </span>
          )}
        </div>

        {/* ===============================================================
            AMAZON-STYLE VARIANT SWATCH SELECTOR
            - Mobile: Horizontal scroll strip right below the image
            - Desktop: Clean wrap grid of visual variant swatch cards
        =============================================================== */}
        {hasMultipleVariants && (
          <div className="mt-6 border-y border-[#D6AD62]/30 py-4">
            <p className="text-xs text-[#6A5158]">
              Variant ({variants.length}):{' '}
              <strong className="font-medium text-[#541322]">{activeVariant.name}</strong>
            </p>

            <div className="mt-3 flex gap-2.5 overflow-x-auto pb-2 lg:grid lg:grid-cols-3 lg:overflow-visible lg:pb-0">
              {variants.map((variant) => {
                const isSelected = variant.id === activeVariant.id;
                const vPrice = getPriceDisplay({
                  pricingType: variant.pricingType,
                  price: variant.price,
                  startingPrice: variant.startingPrice,
                });

                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => onSelectVariant(variant)}
                    aria-pressed={isSelected}
                    className={cn(
                      'group flex w-[112px] shrink-0 cursor-pointer flex-col overflow-hidden border bg-white text-left transition-all lg:w-auto',
                      isSelected
                        ? 'border-2 border-[#761B2D] bg-[#FFF9F0] shadow-[0_6px_18px_rgba(118,27,45,0.12)]'
                        : 'border-[#D6AD62]/45 hover:border-[#761B2D]/70'
                    )}
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#F4EBDD]">
                      <img
                        src={optimizeImageUrl(variant.primaryImage || variant.images[0], 240)}
                        alt={variant.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-2">
                      <p className="line-clamp-2 text-[11px] leading-tight font-medium text-[#352329]">
                        {variant.name}
                      </p>
                      <p className="mt-1.5 text-[10px] font-semibold text-[#761B2D]">
                        {vPrice.isNumeric ? vPrice.value : 'On Enquiry'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Active Variant Description */}
        <p className="mt-5 text-sm leading-relaxed text-[#6A5158] sm:text-[15px]">
          {activeVariant.description}
        </p>

        {activeVariant.tags && activeVariant.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {activeVariant.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 border border-[#D6AD62]/40 bg-white px-2.5 py-1 text-[11px] text-[#541329]"
              >
                <Sparkles className="h-3 w-3 text-[#D6AD62]" />
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* WhatsApp Enquiry & Dedicated Link */}
        <div className="mt-7 space-y-2.5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2.5 bg-[#761B2D] px-6 py-4 text-xs font-medium tracking-[0.18em] text-[#FFF9F0] uppercase transition-colors hover:bg-[#541322]"
          >
            <MessageCircle className="h-4 w-4 text-[#E8CC91]" />
            {activeVariant.available ? 'Enquire on WhatsApp' : 'Ask About Availability'}
          </a>
          {showDedicatedLink && (
            <Link
              to={`/collection/${activeVariant.slug}`}
              onClick={onNavigate}
              className="flex w-full items-center justify-center border border-[#D6AD62]/60 bg-white px-6 py-3 text-xs font-medium tracking-[0.16em] text-[#541322] uppercase transition-colors hover:bg-[#F4EBDD]"
            >
              Open Dedicated Page
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
