import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Sparkles, X } from 'lucide-react';
import { Category, Collection, Product } from '@/types';
import { VariantShowcase } from '@/components/VariantShowcase';
import { useCatalogue } from '@/hooks/useCatalogue';
import { buildWhatsAppUrl } from '@/utils/whatsapp';
import { optimizeImageUrl } from '@/utils/image';

interface SubCategoryVariantsModalProps {
  subCategory: Category | null;
  parentCategory: Collection | null;
  onClose: () => void;
}

/**
 * Boutique popup modal showing all variants inside a selected sub-category
 * (e.g. clicking "Special Bouquets" inside "Bouquets") using the Amazon-style
 * variant swatch switcher structure.
 */
export function SubCategoryVariantsModal({
  subCategory,
  parentCategory,
  onClose,
}: SubCategoryVariantsModalProps) {
  const { products, settings, customGiftSettings } = useCatalogue();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedVariant, setSelectedVariant] = useState<Product | null>(null);

  const variants = useMemo(() => {
    if (!subCategory) return [];
    return products
      .filter(
        (p) => p.categoryId === subCategory.id || p.categoryId === subCategory.slug
      )
      .sort((a, b) => Number(b.featured) - Number(a.featured) || a.displayOrder - b.displayOrder);
  }, [products, subCategory]);

  useEffect(() => {
    setSelectedVariant(variants[0] || null);
  }, [subCategory?.id, variants]);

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

  if (!subCategory) {
    return <dialog ref={dialogRef} className="hidden" aria-hidden="true" />;
  }

  const activeVariant = selectedVariant || variants[0] || null;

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
      className="m-auto max-h-[92vh] w-[95vw] max-w-5xl overflow-hidden border border-[#D6AD62]/50 bg-[#FFF9F0] p-0 text-[#352329] shadow-2xl"
    >
      <div className="flex max-h-[92vh] flex-col">
        {/* Sticky Modal Header */}
        <div className="relative flex shrink-0 items-center justify-between gap-4 border-b border-[#D6AD62]/30 bg-white px-5 py-4 sm:px-8">
          <div className="min-w-0 pr-4">
            <div className="flex flex-wrap items-center gap-2">
              {parentCategory && (
                <span className="text-[10px] font-medium tracking-[0.22em] text-[#761B2D] uppercase">
                  {parentCategory.name}
                </span>
              )}
              <span className="text-[#D6AD62]">/</span>
              <span
                id="subcat-modal-title"
                className="font-display text-lg font-medium text-[#541322] sm:text-xl"
              >
                {subCategory.name}
              </span>
              <span className="border border-[#D6AD62]/55 bg-[#FFF9F0] px-2 py-0.5 text-[10px] font-medium tracking-[0.12em] text-[#541322] uppercase">
                {variants.length > 0
                  ? `${variants.length} ${variants.length === 1 ? 'Variant' : 'Variants'}`
                  : 'Custom Order'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${subCategory.name} popup`}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center border border-[#D6AD62]/45 bg-[#FFF9F0] text-[#541322] transition-colors hover:bg-[#761B2D] hover:text-[#FFF9F0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
          {!activeVariant ? (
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
            <VariantShowcase
              variants={variants}
              activeVariant={activeVariant}
              onSelectVariant={setSelectedVariant}
              onNavigate={onClose}
              showDedicatedLink
              inModal
            />
          )}
        </div>
      </div>
    </dialog>
  );
}
