import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Sparkles } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { ProductModal } from '@/components/ProductModal';
import { useCatalogue } from '@/hooks/useCatalogue';
import { Product } from '@/types';
import { buildWhatsAppUrl, getPriceDisplay } from '@/utils/whatsapp';
import { optimizeImageUrl } from '@/utils/image';
import { cn } from '@/utils/cn';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { collections, categories, products, settings } = useCatalogue();
  const [selectedImage, setSelectedImage] = useState(0);
  const [modalProduct, setModalProduct] = useState<Product | null>(null);

  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug) || null,
    [products, slug]
  );

  const parentCollection = useMemo(
    () => (product ? collections.find((c) => c.id === product.collectionId) || null : null),
    [collections, product]
  );

  const parentSubCategory = useMemo(
    () =>
      product
        ? categories.find(
            (cat) => cat.id === product.categoryId || cat.slug === product.categoryId
          ) || null
        : null,
    [categories, product]
  );

  const related = useMemo(() => {
    if (!product) return [];
    return products
      .filter(
        (p) =>
          p.id !== product.id &&
          (p.categoryId === product.categoryId || p.collectionId === product.collectionId)
      )
      .slice(0, 3);
  }, [products, product]);

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-28 text-center">
        <h1 className="font-display text-4xl text-[#541322]">Creation Not Found</h1>
        <p className="mt-3 text-sm text-[#6A5158]">
          This gift may have been moved or retired from our catalogue.
        </p>
        <Link
          to="/collection"
          className="mt-8 inline-flex items-center gap-2 bg-[#761B2D] px-7 py-3.5 text-xs font-medium tracking-[0.16em] text-[#FFF9F0] uppercase"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Collection
        </Link>
      </div>
    );
  }

  const gallery = product.images?.length ? product.images : [product.primaryImage];
  const currentImg = gallery[selectedImage] || gallery[0];
  const priceDisplay = getPriceDisplay({
    pricingType: product.pricingType,
    price: product.price,
    startingPrice: product.startingPrice,
  });
  const currentUrl = typeof window !== 'undefined' ? window.location.href : undefined;

  const whatsappUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    productName: product.name,
    categoryName: product.categoryName,
    productUrl: currentUrl,
  });

  return (
    <div className="min-h-screen bg-[#FFF9F0] py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.16em] text-[#761B2D] uppercase">
          <Link to="/" className="inline-flex items-center gap-1.5 hover:text-[#541322]">
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
          {parentCollection && (
            <>
              <span className="text-[#D6AD62]">/</span>
              <Link
                to={`/category/${parentCollection.slug}`}
                className="hover:text-[#541322]"
              >
                {parentCollection.name}
              </Link>
            </>
          )}
          {parentCollection && parentSubCategory && (
            <>
              <span className="text-[#D6AD62]">/</span>
              <Link
                to={`/category/${parentCollection.slug}/${parentSubCategory.slug}`}
                className="hover:text-[#541322]"
              >
                {parentSubCategory.name}
              </Link>
            </>
          )}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <div className="aspect-[4/5] overflow-hidden border border-[#D6AD62]/30 bg-[#F4EBDD]">
              <img
                src={optimizeImageUrl(currentImg, 1100)}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </div>
            {gallery.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                {gallery.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setSelectedImage(i)}
                    className={cn(
                      'h-20 w-20 shrink-0 overflow-hidden border-2 transition-all',
                      i === selectedImage
                        ? 'border-[#761B2D]'
                        : 'border-transparent opacity-65 hover:opacity-100'
                    )}
                  >
                    <img
                      src={optimizeImageUrl(img, 240)}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={
                  parentCollection && parentSubCategory
                    ? `/category/${parentCollection.slug}/${parentSubCategory.slug}`
                    : `/collection?category=${encodeURIComponent(product.categoryId)}`
                }
                className="text-xs font-medium tracking-[0.22em] text-[#761B2D] uppercase hover:underline"
              >
                {product.categoryName}
              </Link>
              {product.isDemo && (
                <span className="border border-[#D6AD62]/70 bg-[#F4EBDD] px-2.5 py-0.5 text-[10px] font-medium tracking-[0.12em] text-[#541322] uppercase">
                  Demo Sample
                </span>
              )}
            </div>

            <h1 className="mt-3 font-display text-4xl leading-tight font-medium text-[#541322] sm:text-5xl">
              {product.name}
            </h1>

            <p className="mt-5 font-serif-editorial text-3xl text-[#761B2D]">
              {priceDisplay.isNumeric ? (
                <>
                  {priceDisplay.prefix && (
                    <span className="mr-2 font-sans text-xs tracking-[0.16em] text-[#6A5158] uppercase">
                      {priceDisplay.prefix}
                    </span>
                  )}
                  {priceDisplay.value}
                </>
              ) : (
                <span className="font-sans text-xs font-medium tracking-[0.2em] text-[#761B2D] uppercase">
                  {priceDisplay.label}
                </span>
              )}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <span
                className={cn(
                  'inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium tracking-[0.14em] uppercase',
                  product.available
                    ? 'bg-[#E8CC91]/35 text-[#541322]'
                    : 'bg-[#352329]/10 text-[#352329]'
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
                <span className="inline-flex items-center gap-1.5 border border-[#D6AD62]/55 bg-white px-3.5 py-1.5 text-xs font-medium tracking-[0.12em] text-[#541322] uppercase">
                  <Sparkles className="h-3.5 w-3.5 text-[#D6AD62]" />
                  Customizable
                </span>
              )}
            </div>

            <div className="gold-rule my-7" />

            <p className="text-base leading-relaxed text-[#6A5158]">{product.description}</p>

            {product.tags && product.tags.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 border border-[#D6AD62]/45 bg-white px-3 py-1 text-xs text-[#541322]"
                  >
                    <Sparkles className="h-3 w-3 text-[#D6AD62]" />
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2.5 bg-[#761B2D] px-8 py-4 text-xs font-medium tracking-[0.18em] text-[#FFF9F0] uppercase transition-colors hover:bg-[#541322]"
              >
                <MessageCircle className="h-4 w-4 text-[#E8CC91]" />
                {product.available ? 'Enquire on WhatsApp' : 'Ask About Availability'}
              </a>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[#6A5158]">
              Clicking enquire opens WhatsApp with this product’s details pre-filled so we can
              personalize colours, contents, and budget together.
            </p>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-24 border-t border-[#D6AD62]/30 pt-16">
            <h2 className="font-display text-3xl font-medium text-[#541322]">
              You May Also Adore
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item, idx) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  index={idx}
                  onViewDetails={setModalProduct}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      <ProductModal
        product={modalProduct}
        onClose={() => setModalProduct(null)}
        onSelectProduct={setModalProduct}
      />
    </div>
  );
}
