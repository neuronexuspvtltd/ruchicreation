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
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-20 inline-flex h-10 w-10 items-center justify-center border border-[#D6AD62]/40 bg-[#FFF9F0]/95 text-[#541322] backdrop-blur-xs transition-colors hover:bg-[#761B2D] hover:text-[#FFF9F0]"
        >
          <X className="h-5 w-5" />
        </button>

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
