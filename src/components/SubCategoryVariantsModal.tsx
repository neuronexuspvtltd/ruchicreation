import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Sparkles, X } from 'lucide-react';
import { Category, Collection, Product } from '@/types';
import { ProductCard } from '@/components/ProductCard';
import { useCatalogue } from '@/hooks/useCatalogue';
import { buildWhatsAppUrl } from '@/utils/whatsapp';
import { optimizeImageUrl } from '@/utils/image';

interface SubCategoryVariantsModalProps {
  subCategory: Category | null;
  parentCategory: Collection | null;
  onClose: () => void;
  onSelectVariant: (product: Product) => void;
}

/**
 * Boutique popup modal showing all variants / products inside a selected
 * sub-category (e.g. clicking "Special Bouquets" inside "Bouquets").
 * Uses native <dialog> for accessible ESC/backdrop dismissal and scroll locking.
 */
export function SubCategoryVariantsModal({
  subCategory,
  parentCategory,
  onClose,
  onSelectVariant,
}: SubCategoryVariantsModalProps) {
  const { products, settings, customGiftSettings } = useCatalogue();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (subCategory) {
      if (!dialog.open) dialog.showModal();
      document.body.style.overflow = 'hidden';
    } else {
      if (dialog.open) dialog.close();
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [subCategory]);

  const variants = useMemo(() => {
    if (!subCategory) return [];
    return products
      .filter(
        (p) => p.categoryId === subCategory.id || p.categoryId === subCategory.slug
      )
      .sort((a, b) => Number(b.featured) - Number(a.featured) || a.displayOrder - b.displayOrder);
  }, [products, subCategory]);

  if (!subCategory) {
    return <dialog ref={dialogRef} className="hidden" aria-hidden="true" />;
  }

  const enquiryUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    customMessage: `Hello Ruchi Creation! I am interested in your "${subCategory.name}"${
      parentCategory ? ` (${parentCategory.name})` : ''
    }. Please share available variants, pricing, and customization options.`,
  });

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={handleBackdropClick}
      aria-labelledby="subcat-modal-title"
      className="m-auto max-h-[90vh] w-[94vw] max-w-5xl overflow-hidden border border-[#D6AD62]/50 bg-[#FFF9F0] p-0 text-[#352329] shadow-2xl"
    >
      <div className="flex max-h-[90vh] flex-col">
        {/* Sticky Modal Header */}
        <div className="relative flex shrink-0 items-start justify-between gap-4 border-b border-[#D6AD62]/30 bg-white px-5 py-5 sm:px-8 sm:py-6">
          <div className="min-w-0 pr-8">
            <div className="flex flex-wrap items-center gap-2">
              {parentCategory && (
                <span className="text-[10px] font-medium tracking-[0.22em] text-[#761B2D] uppercase">
                  {parentCategory.name}
                </span>
              )}
              <span className="border border-[#D6AD62]/55 bg-[#FFF9F0] px-2.5 py-0.5 text-[10px] font-medium tracking-[0.12em] text-[#541322] uppercase">
                {variants.length > 0
                  ? `${variants.length} ${variants.length === 1 ? 'Variant' : 'Variants'}`
                  : 'Custom Order'}
              </span>
            </div>

            <h2
              id="subcat-modal-title"
              className="mt-1.5 font-display text-2xl leading-tight font-medium text-[#541322] sm:text-3xl"
            >
              {subCategory.name}
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[#6A5158] sm:text-sm">
              {subCategory.description}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${subCategory.name} popup`}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#D6AD62]/45 bg-[#FFF9F0] text-[#541322] transition-colors hover:bg-[#761B2D] hover:text-[#FFF9F0]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Variants Content */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
          {variants.length === 0 ? (
            <div className="grid grid-cols-1 items-center gap-6 border border-[#D6AD62]/30 bg-white p-5 sm:grid-cols-12 sm:p-8">
              <div className="sm:col-span-5">
                <div className="aspect-[4/3] overflow-hidden bg-[#F4EBDD]">
                  <img
                    src={optimizeImageUrl(subCategory.coverImage || subCategory.imageUrl, 640)}
                    alt={subCategory.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div className="space-y-4 text-center sm:col-span-7 sm:text-left">
                <Sparkles className="mx-auto h-6 w-6 text-[#D6AD62] sm:mx-0" />
                <h3 className="font-display text-2xl font-medium text-[#541322]">
                  Custom {subCategory.name} Available
                </h3>
                <p className="text-sm leading-relaxed text-[#6A5158]">
                  We haven’t uploaded individual variant photos for {subCategory.name.toLowerCase()}{' '}
                  yet — every creation is handcrafted to order. Message us on WhatsApp to explore
                  designs, themes, and custom pricing!
                </p>
                <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
                  <a
                    href={enquiryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 bg-[#761B2D] px-6 py-3 text-xs font-medium tracking-[0.16em] text-[#FFF9F0] uppercase transition-colors hover:bg-[#541322]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#E8CC91]" />
                    Enquire on WhatsApp
                  </a>
                  {customGiftSettings.isEnabled && (
                    <Link
                      to="/custom-gifts"
                      onClick={onClose}
                      className="inline-flex items-center justify-center border border-[#D6AD62] bg-[#FFF9F0] px-6 py-3 text-xs font-medium tracking-[0.16em] text-[#541322] uppercase transition-colors hover:bg-[#F4EBDD]"
                    >
                      Customize Your Gift
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {variants.map((variant, idx) => (
                <ProductCard
                  key={variant.id}
                  product={variant}
                  index={idx}
                  onViewDetails={(product) => {
                    onClose();
                    onSelectVariant(product);
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Subtle Modal Footer Bar */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#D6AD62]/25 bg-white px-5 py-3.5 sm:px-8">
          <p className="text-xs text-[#6A5158]">
            Need a custom theme or budget for <strong>{subCategory.name}</strong>?
          </p>
          <a
            href={enquiryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.14em] text-[#761B2D] uppercase hover:text-[#541322]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Chat on WhatsApp →
          </a>
        </div>
      </div>
    </dialog>
  );
}
