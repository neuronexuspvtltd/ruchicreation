import { useEffect, useMemo, useRef } from 'react';
import { X } from 'lucide-react';
import { Product } from '@/types';
import { VariantShowcase } from '@/components/VariantShowcase';
import { useCatalogue } from '@/hooks/useCatalogue';
import { getPriceDisplay } from '@/utils/whatsapp';
import { optimizeImageUrl } from '@/utils/image';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export function ProductModal({ product, onClose, onSelectProduct }: ProductModalProps) {
  const { products } = useCatalogue();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (product) {
      if (!dialog.open) dialog.showModal();
      document.body.style.overflow = 'hidden';
    } else {
      if (dialog.open) dialog.close();
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [product]);

  // All variants inside the same sub-category for Amazon-style swatch switching
  const siblingVariants = useMemo(() => {
    if (!product) return [];
    const list = products
      .filter((p) => p.categoryId === product.categoryId)
      .sort((a, b) => Number(b.featured) - Number(a.featured) || a.displayOrder - b.displayOrder);
    return list.length > 0 ? list : [product];
  }, [products, product]);

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter((p) => p.id !== product.id && p.collectionId === product.collectionId)
      .slice(0, 3);
  }, [products, product]);

  if (!product) {
    return <dialog ref={dialogRef} className="hidden" aria-hidden="true" />;
  }

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={handleBackdropClick}
      aria-label={product.name}
      className="m-auto max-h-[92vh] w-[94vw] max-w-5xl overflow-hidden border border-[#D6AD62]/40 bg-[#FFF9F0] p-0 text-[#352329] shadow-2xl"
    >
      <div className="relative max-h-[92vh] overflow-y-auto p-5 sm:p-8 lg:p-10">
        <div className="sticky top-0 z-20 -mx-5 -mt-5 mb-3 flex justify-end border-b border-[#D6AD62]/20 bg-[#FFF9F0]/95 px-4 py-2.5 backdrop-blur-xs sm:static sm:m-0 sm:border-0 sm:bg-transparent sm:p-0 sm:backdrop-blur-none">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="inline-flex h-9 w-9 items-center justify-center border border-[#D6AD62]/45 bg-white text-[#541322] transition-colors hover:bg-[#761B2D] hover:text-[#FFF9F0] sm:absolute sm:top-4 sm:right-4 sm:h-10 sm:w-10 sm:bg-[#FFF9F0]/95 sm:backdrop-blur-xs"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <VariantShowcase
          variants={siblingVariants}
          activeVariant={product}
          onSelectVariant={onSelectProduct}
          onNavigate={onClose}
          showDedicatedLink
          inModal
        />

        {/* Related Creations */}
        {related.length > 0 && (
          <div className="mt-10 border-t border-[#D6AD62]/25 pt-7">
            <h3 className="font-display text-xl font-medium text-[#541322]">
              You May Also Adore
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {related.map((item) => {
                const relPrice = getPriceDisplay({
                  pricingType: item.pricingType,
                  price: item.price,
                  startingPrice: item.startingPrice,
                });
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectProduct(item)}
                    className="group flex items-center gap-3 border border-[#F4EBDD] bg-white p-2 text-left transition-colors hover:border-[#D6AD62]/60"
                  >
                    <img
                      src={optimizeImageUrl(item.primaryImage, 160)}
                      alt={item.name}
                      className="h-16 w-16 shrink-0 object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-medium text-[#352329] group-hover:text-[#761B2D]">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-xs text-[#6A5158]">{relPrice.label}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
