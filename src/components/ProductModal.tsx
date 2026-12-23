import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, MessageCircle, Sparkles, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Product } from '@/types';
import { useCatalogue } from '@/hooks/useCatalogue';
import { buildWhatsAppUrl, getPriceDisplay } from '@/utils/whatsapp';
import { optimizeImageUrl } from '@/utils/image';
import { cn } from '@/utils/cn';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export function ProductModal({ product, onClose, onSelectProduct }: ProductModalProps) {
  const { products, settings } = useCatalogue();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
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

  if (!product) {
    return <dialog ref={dialogRef} className="hidden" aria-hidden="true" />;
  }

  const gallery = product.images?.length ? product.images : [product.primaryImage];
  const currentImg = gallery[activeIndex] || gallery[0];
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

  const related = products
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.categoryId === product.categoryId || p.collectionId === product.collectionId)
    )
    .slice(0, 3);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={handleBackdropClick}
      aria-labelledby="product-modal-title"
      className="m-auto max-h-[92vh] w-[94vw] max-w-5xl overflow-hidden border border-[#D6AD62]/40 bg-[#FFF9F0] p-0 text-[#352329] shadow-2xl"
    >
      <div className="relative max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-20 inline-flex h-10 w-10 items-center justify-center border border-[#D6AD62]/40 bg-[#FFF9F0]/95 text-[#541322] backdrop-blur-xs transition-colors hover:bg-[#761B2D] hover:text-[#FFF9F0]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Image Gallery */}
          <div className="bg-[#F4EBDD] lg:col-span-6">
            <div className="relative aspect-[4/5] w-full overflow-hidden">
              <img
                src={optimizeImageUrl(currentImg, 1000)}
                alt={product.name}
                className="h-full w-full object-cover"
              />
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex((prev) => (prev - 1 + gallery.length) % gallery.length)
                    }
                    aria-label="Previous image"
                    className="absolute top-1/2 left-3 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center bg-[#FFF9F0]/90 text-[#541322] shadow-md transition-colors hover:bg-[#761B2D] hover:text-[#FFF9F0]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((prev) => (prev + 1) % gallery.length)}
                    aria-label="Next image"
                    className="absolute top-1/2 right-3 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center bg-[#FFF9F0]/90 text-[#541322] shadow-md transition-colors hover:bg-[#761B2D] hover:text-[#FFF9F0]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {gallery.length > 1 && (
              <div className="flex gap-2 overflow-x-auto p-3">
                {gallery.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setActiveIndex(i)}
                    className={cn(
                      'h-16 w-16 shrink-0 overflow-hidden border-2 transition-all',
                      i === activeIndex
                        ? 'border-[#761B2D] opacity-100'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    )}
                    aria-label={`View image ${i + 1}`}
                  >
                    <img
                      src={optimizeImageUrl(img, 200)}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="flex flex-col p-6 sm:p-8 lg:col-span-6 lg:p-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium tracking-[0.22em] text-[#761B2D] uppercase">
                {product.categoryName}
              </span>
              {product.isDemo && (
                <span className="border border-[#D6AD62]/70 bg-[#F4EBDD] px-2 py-0.5 text-[10px] font-medium tracking-[0.12em] text-[#541322] uppercase">
                  Demo Sample
                </span>
              )}
            </div>

            <h2
              id="product-modal-title"
              className="mt-3 font-display text-3xl leading-tight font-medium text-[#541322] sm:text-4xl"
            >
              {product.name}
            </h2>

            <p className="mt-4 font-serif-editorial text-2xl font-medium text-[#761B2D]">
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

            <div className="my-5 flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1 text-xs font-medium tracking-[0.12em] uppercase',
                  product.available
                    ? 'bg-[#E8CC91]/35 text-[#541322]'
                    : 'bg-[#352329]/12 text-[#352329]'
                )}
              >
                <span
                  className={cn(
                    'h-2 w-2 rounded-full',
                    product.available ? 'bg-[#761B2D]' : 'bg-[#6A5158]'
                  )}
                />
                {product.available ? 'Available for Orders' : 'Currently Unavailable'}
              </span>
              {product.isCustomizable && (
                <span className="inline-flex items-center gap-1 border border-[#D6AD62]/50 bg-white px-3 py-1 text-xs font-medium tracking-[0.1em] text-[#541322] uppercase">
                  <Sparkles className="h-3 w-3 text-[#D6AD62]" />
                  Customizable
                </span>
              )}
            </div>

            <div className="gold-rule my-2" />

            <p className="mt-4 text-sm leading-relaxed text-[#6A5158] sm:text-[15px]">
              {product.description}
            </p>

            {product.tags && product.tags.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {product.tags.map((tag) => (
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

            <div className="mt-8 space-y-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2.5 bg-[#761B2D] px-6 py-4 text-xs font-medium tracking-[0.18em] text-[#FFF9F0] uppercase transition-colors hover:bg-[#541322]"
              >
                <MessageCircle className="h-4 w-4 text-[#E8CC91]" />
                {product.available ? 'Enquire on WhatsApp' : 'Ask About Availability'}
              </a>
              <Link
                to={`/collection/${product.slug}`}
                onClick={onClose}
                className="flex w-full items-center justify-center border border-[#D6AD62]/60 bg-white px-6 py-3 text-xs font-medium tracking-[0.16em] text-[#541322] uppercase transition-colors hover:bg-[#F4EBDD]"
              >
                Open Dedicated Page
              </Link>
              <p className="text-center text-xs text-[#6A5158]">
                Every gift is handcrafted to order — message us to personalize colours, treats &
                notes.
              </p>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="border-t border-[#D6AD62]/25 bg-white p-6 sm:p-8">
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
                    className="group flex items-center gap-3 border border-[#F4EBDD] p-2 text-left transition-colors hover:border-[#D6AD62]/60"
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
