import { motion } from 'framer-motion';
import { Eye, MessageCircle, Sparkles } from 'lucide-react';
import { Product } from '@/types';
import { useCatalogue } from '@/hooks/useCatalogue';
import { buildWhatsAppUrl, getPriceDisplay } from '@/utils/whatsapp';
import { optimizeImageUrl } from '@/utils/image';
import { cn } from '@/utils/cn';

interface ProductCardProps {
  product: Product;
  onViewDetails: (product: Product) => void;
  index?: number;
  compactMobile?: boolean;
}

export function ProductCard({
  product,
  onViewDetails,
  index = 0,
  compactMobile = false,
}: ProductCardProps) {
  const { settings } = useCatalogue();
  const priceDisplay = getPriceDisplay({
    pricingType: product.pricingType,
    price: product.price,
    startingPrice: product.startingPrice,
  });
  const productUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/collection/${product.slug}`
      : undefined;

  const whatsappUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    productName: product.name,
    categoryName: product.categoryName,
    productUrl,
  });

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.25), ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'group flex h-full flex-col border border-[#D6AD62]/25 bg-white transition-all duration-500 hover:border-[#D6AD62]/65 hover:shadow-[0_18px_45px_rgba(84,19,34,0.08)]',
        !product.available && 'opacity-85'
      )}
    >
      {/* Image Frame — Consistent 4:5 Editorial Ratio (compact 4:3 inside mobile slider) */}
      <div
        className={cn(
          'relative overflow-hidden bg-[#F4EBDD]',
          compactMobile ? 'aspect-[4/3] sm:aspect-[4/5]' : 'aspect-[4/5]'
        )}
      >
        <button
          type="button"
          onClick={() => onViewDetails(product)}
          className="block h-full w-full cursor-pointer text-left"
          aria-label={`View details for ${product.name}`}
        >
          <img
            src={optimizeImageUrl(product.primaryImage || product.images[0], 720)}
            alt={product.name}
            loading="lazy"
            className={cn(
              'h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105',
              !product.available && 'grayscale-[35%]'
            )}
          />
        </button>

        {/* Subtle Overlay Badges */}
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.isDemo && (
            <span className="border border-[#D6AD62]/70 bg-[#FFF9F0]/92 px-2.5 py-1 text-[10px] font-medium tracking-[0.14em] text-[#541322] uppercase backdrop-blur-xs">
              Demo Sample
            </span>
          )}
          {!product.available ? (
            <span className="bg-[#352329]/88 px-2.5 py-1 text-[10px] font-medium tracking-[0.14em] text-[#FFF9F0] uppercase">
              Unavailable
            </span>
          ) : (
            product.featured && (
              <span className="bg-[#761B2D]/92 px-2.5 py-1 text-[10px] font-medium tracking-[0.14em] text-[#E8CC91] uppercase">
                Signature
              </span>
            )
          )}
        </div>

        {/* Hover Quick View Strip */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-center bg-gradient-to-t from-[#541322]/75 via-[#541322]/35 to-transparent p-4 transition-transform duration-400 group-hover:translate-y-0">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.18em] text-[#FFF9F0] uppercase">
            <Eye className="h-3.5 w-3.5 text-[#E8CC91]" />
            View Creation
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className={cn('flex flex-1 flex-col', compactMobile ? 'p-3.5 sm:p-5' : 'p-5')}>
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[10px] font-medium tracking-[0.22em] text-[#761B2D] uppercase">
            {product.categoryName}
          </p>
          {product.isCustomizable && (
            <span className="inline-flex shrink-0 items-center gap-1 text-[10px] text-[#B58932]">
              <Sparkles className="h-3 w-3" />
              Custom
            </span>
          )}
        </div>

        <h3
          className={cn(
            'font-display leading-snug font-medium text-[#352329] transition-colors group-hover:text-[#761B2D]',
            compactMobile ? 'mt-1.5 text-lg sm:mt-2 sm:text-xl' : 'mt-2 text-xl'
          )}
        >
          <button
            type="button"
            onClick={() => onViewDetails(product)}
            className="text-left focus-visible:outline-[#D6AD62]"
          >
            {product.name}
          </button>
        </h3>

        <p
          className={cn(
            'text-sm leading-relaxed text-[#6A5158]',
            compactMobile ? 'mt-1 line-clamp-1 text-[13px] sm:mt-2 sm:line-clamp-2 sm:text-sm' : 'mt-2 line-clamp-2'
          )}
        >
          {product.shortDescription || product.description}
        </p>

        <div className={cn('mt-auto', compactMobile ? 'pt-3 sm:pt-5' : 'pt-5')}>
          <p
            className={cn(
              'font-serif-editorial text-lg font-medium text-[#541322]',
              compactMobile ? 'mb-2 sm:mb-3' : 'mb-3'
            )}
          >
            {priceDisplay.isNumeric ? (
              <>
                {priceDisplay.prefix && (
                  <span className="mr-1.5 font-sans text-[11px] tracking-[0.12em] text-[#6A5158] uppercase">
                    {priceDisplay.prefix}
                  </span>
                )}
                {priceDisplay.value}
              </>
            ) : (
              <span className="font-sans text-[11px] font-medium tracking-[0.14em] text-[#761B2D] uppercase">
                {priceDisplay.label}
              </span>
            )}
          </p>

          <div
            className={cn(
              'grid grid-cols-2 gap-2 border-t border-[#F4EBDD]',
              compactMobile ? 'pt-2.5 sm:pt-4' : 'pt-4'
            )}
          >
            <button
              type="button"
              onClick={() => onViewDetails(product)}
              className={cn(
                'inline-flex items-center justify-center border border-[#D6AD62]/60 bg-transparent px-3 text-[11px] font-medium tracking-[0.12em] text-[#541322] uppercase transition-colors hover:border-[#761B2D] hover:bg-[#F4EBDD]',
                compactMobile ? 'py-2 sm:py-2.5' : 'py-2.5'
              )}
            >
              Details
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                'inline-flex items-center justify-center gap-1.5 px-3 text-[11px] font-medium tracking-[0.12em] uppercase transition-colors',
                compactMobile ? 'py-2 sm:py-2.5' : 'py-2.5',
                product.available
                  ? 'bg-[#761B2D] text-[#FFF9F0] hover:bg-[#541322]'
                  : 'bg-[#F4EBDD] text-[#6A5158] hover:bg-[#E8CC91]/50'
              )}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              {product.available ? 'Enquire' : 'Ask Us'}
            </a>
          </div>
        </div>
      </div>
    </motion.article>
  );
}
