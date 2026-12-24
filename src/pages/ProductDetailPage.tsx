import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { ProductModal } from '@/components/ProductModal';
import { VariantShowcase } from '@/components/VariantShowcase';
import { useCatalogue } from '@/hooks/useCatalogue';
import { Product } from '@/types';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { collections, categories, products } = useCatalogue();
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

  // All variants inside the same sub-category for Amazon-style variant switching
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
      .filter(
        (p) =>
          p.id !== product.id &&
          p.categoryId !== product.categoryId &&
          p.collectionId === product.collectionId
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

  return (
    <div className="min-h-screen bg-[#FFF9F0] py-10 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.16em] text-[#761B2D] uppercase">
          <Link to="/" className="inline-flex items-center gap-1.5 hover:text-[#541322]">
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
          {parentCollection && (
            <>
              <span className="text-[#D6AD62]">/</span>
              <Link to={`/category/${parentCollection.slug}`} className="hover:text-[#541322]">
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

        <VariantShowcase
          variants={siblingVariants}
          activeVariant={product}
          onSelectVariant={(next) => navigate(`/collection/${next.slug}`, { replace: true })}
          showDedicatedLink={false}
        />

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
