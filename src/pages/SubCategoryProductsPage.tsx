import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, MessageCircle, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { ProductCard } from '@/components/ProductCard';
import { ProductModal } from '@/components/ProductModal';
import { useCatalogue } from '@/hooks/useCatalogue';
import { Product, SortOption } from '@/types';
import { buildWhatsAppUrl } from '@/utils/whatsapp';
import { optimizeImageUrl } from '@/utils/image';

/**
 * Displays all variants / products inside a selected sub-category (type)
 * e.g. `/category/bouquets/chocolate-bouquets`.
 */
export function SubCategoryProductsPage() {
  const { categorySlug, subCategorySlug } = useParams<{
    categorySlug: string;
    subCategorySlug: string;
  }>();
  const { collections, categories, products, settings, customGiftSettings } = useCatalogue();

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  const parentCategory = useMemo(
    () =>
      collections.find((c) => c.slug === categorySlug || c.id === categorySlug) || null,
    [collections, categorySlug]
  );

  const currentSubCategory = useMemo(
    () =>
      categories.find(
        (cat) =>
          (cat.slug === subCategorySlug || cat.id === subCategorySlug) &&
          (!parentCategory || cat.collectionId === parentCategory.id)
      ) ||
      categories.find(
        (cat) => cat.slug === subCategorySlug || cat.id === subCategorySlug
      ) ||
      null,
    [categories, parentCategory, subCategorySlug]
  );

  const resolvedParent = useMemo(
    () =>
      parentCategory ||
      (currentSubCategory
        ? collections.find((c) => c.id === currentSubCategory.collectionId) || null
        : null),
    [parentCategory, currentSubCategory, collections]
  );

  const filteredProducts = useMemo(() => {
    if (!currentSubCategory) return [];
    let list = products.filter(
      (p) =>
        p.categoryId === currentSubCategory.id ||
        p.categoryId === currentSubCategory.slug
    );

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.shortDescription?.toLowerCase().includes(q) ||
          p.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }

    switch (sortBy) {
      case 'featured':
        list.sort((a, b) => Number(b.featured) - Number(a.featured) || a.displayOrder - b.displayOrder);
        break;
      case 'price-asc':
        list.sort(
          (a, b) =>
            (a.startingPrice ?? a.price ?? Number.MAX_SAFE_INTEGER) -
            (b.startingPrice ?? b.price ?? Number.MAX_SAFE_INTEGER)
        );
        break;
      case 'price-desc':
        list.sort(
          (a, b) => (b.startingPrice ?? b.price ?? 0) - (a.startingPrice ?? a.price ?? 0)
        );
        break;
      case 'name-asc':
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'newest':
        list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        break;
    }

    return list;
  }, [products, currentSubCategory, searchQuery, sortBy]);

  const siblingTypes = useMemo(() => {
    if (!resolvedParent || !currentSubCategory) return [];
    return categories
      .filter(
        (cat) =>
          cat.collectionId === resolvedParent.id &&
          cat.isActive !== false &&
          cat.id !== currentSubCategory.id
      )
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .slice(0, 6);
  }, [categories, resolvedParent, currentSubCategory]);

  if (!currentSubCategory) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-28 text-center">
        <h1 className="font-display text-4xl text-[#541322]">Variety Not Found</h1>
        <p className="mt-3 text-sm text-[#6A5158]">
          Please browse our collections to explore available gift varieties.
        </p>
        <Link
          to={resolvedParent ? `/category/${resolvedParent.slug}` : '/collection'}
          className="mt-8 inline-flex items-center gap-2 bg-[#761B2D] px-7 py-3.5 text-xs font-medium tracking-[0.16em] text-[#FFF9F0] uppercase"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {resolvedParent ? resolvedParent.name : 'Collections'}
        </Link>
      </div>
    );
  }

  const enquiryUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    customMessage: `Hello Ruchi Creation! I am interested in your "${currentSubCategory.name}"${
      resolvedParent ? ` (${resolvedParent.name})` : ''
    }. Please share available variants, pricing, and customization options.`,
  });

  return (
    <div className="min-h-screen bg-[#FFF9F0] pb-24">
      {/* Sub-category / Type Hero Header */}
      <section className="border-b border-[#D6AD62]/30 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="lg:col-span-7">
            <Reveal>
              <nav
                aria-label="Breadcrumb"
                className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.16em] text-[#761B2D] uppercase"
              >
                <Link to="/" className="hover:text-[#541322]">
                  Home
                </Link>
                <span className="text-[#D6AD62]">/</span>
                {resolvedParent && (
                  <>
                    <Link
                      to={`/category/${resolvedParent.slug}`}
                      className="hover:text-[#541322]"
                    >
                      {resolvedParent.name}
                    </Link>
                    <span className="text-[#D6AD62]">/</span>
                  </>
                )}
                <span className="text-[#541322]">{currentSubCategory.name}</span>
              </nav>

              <h1 className="mt-4 font-display text-4xl font-medium text-[#541322] sm:text-5xl">
                {currentSubCategory.name}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#6A5158] sm:text-base">
                {currentSubCategory.description}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={enquiryUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-[#761B2D] px-6 py-3 text-xs font-medium tracking-[0.16em] text-[#FFF9F0] uppercase hover:bg-[#541322]"
                >
                  <MessageCircle className="h-4 w-4 text-[#E8CC91]" />
                  Enquire on WhatsApp
                </a>
                {resolvedParent && (
                  <Link
                    to={`/category/${resolvedParent.slug}`}
                    className="inline-flex items-center gap-2 border border-[#D6AD62] bg-[#FFF9F0] px-6 py-3 text-xs font-medium tracking-[0.16em] text-[#541322] uppercase hover:bg-[#F4EBDD]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    All {resolvedParent.name}
                  </Link>
                )}
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[16/10] overflow-hidden border border-[#D6AD62]/35 bg-[#F4EBDD] shadow-md">
              <img
                src={optimizeImageUrl(
                  currentSubCategory.coverImage || currentSubCategory.imageUrl,
                  900
                )}
                alt={currentSubCategory.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        {/* Search & Sort Controls */}
        <div className="flex flex-col gap-4 border-b border-[#D6AD62]/25 pb-5 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6A5158]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${currentSubCategory.name.toLowerCase()}...`}
              aria-label={`Search variants in ${currentSubCategory.name}`}
              className="w-full border border-[#D6AD62]/45 bg-white py-2.5 pr-9 pl-10 text-sm focus:border-[#761B2D] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#6A5158]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 md:justify-end">
            <span className="text-xs text-[#6A5158]">
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'variant' : 'variants'}
            </span>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs tracking-[0.14em] text-[#6A5158] uppercase">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#761B2D]" />
                Sort
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort variants"
                className="border border-[#D6AD62]/45 bg-white px-3.5 py-2.5 text-xs font-medium text-[#352329] focus:border-[#761B2D] focus:outline-none"
              >
                <option value="featured">Signature First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A – Z</option>
                <option value="newest">Newest Added</option>
              </select>
            </div>
          </div>
        </div>

        {/* Variants / Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="my-14 border border-[#D6AD62]/35 bg-white px-6 py-16 text-center">
            <Sparkles className="mx-auto h-7 w-7 text-[#D6AD62]" />
            <h2 className="mt-4 font-display text-2xl text-[#541322]">
              {searchQuery.trim()
                ? 'No matching variants found'
                : `Custom ${currentSubCategory.name} Available`}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#6A5158]">
              {searchQuery.trim()
                ? 'Try clearing your search to see all available designs.'
                : `We craft ${currentSubCategory.name.toLowerCase()} fresh to order! Message us on WhatsApp to see designs, photos, and pricing tailored to your budget.`}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {searchQuery.trim() ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="bg-[#761B2D] px-6 py-3 text-xs font-medium tracking-[0.16em] text-[#FFF9F0] uppercase hover:bg-[#541322]"
                >
                  Clear Search
                </button>
              ) : (
                <>
                  <a
                    href={enquiryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#761B2D] px-6 py-3 text-xs font-medium tracking-[0.16em] text-[#FFF9F0] uppercase hover:bg-[#541322]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#E8CC91]" />
                    Enquire on WhatsApp
                  </a>
                  {customGiftSettings.isEnabled && (
                    <Link
                      to="/custom-gifts"
                      className="border border-[#D6AD62] bg-white px-6 py-3 text-xs font-medium tracking-[0.16em] text-[#541322] uppercase hover:bg-[#F4EBDD]"
                    >
                      Customize Your Gift
                    </Link>
                  )}
                </>
              )}
            </div>
          </div>
        ) : (
          <motion.div
            layout
            className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8"
          >
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  index={idx}
                  onViewDetails={setActiveProduct}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Explore Other Types in Same Category */}
        {resolvedParent && siblingTypes.length > 0 && (
          <section className="mt-20 border-t border-[#D6AD62]/30 pt-14">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-medium tracking-[0.22em] text-[#761B2D] uppercase">
                  Keep Exploring
                </p>
                <h2 className="mt-1.5 font-display text-3xl font-medium text-[#541322]">
                  More in {resolvedParent.name}
                </h2>
              </div>
              <Link
                to={`/category/${resolvedParent.slug}`}
                className="text-xs font-medium tracking-[0.16em] text-[#761B2D] uppercase hover:underline"
              >
                View All Varieties →
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {siblingTypes.map((type) => (
                <Link
                  key={type.id}
                  to={`/category/${resolvedParent.slug}/${type.slug}`}
                  className="group border border-[#D6AD62]/30 bg-white transition-all hover:border-[#761B2D]"
                >
                  <div className="aspect-square overflow-hidden bg-[#F4EBDD]">
                    <img
                      src={optimizeImageUrl(type.coverImage || type.imageUrl, 360)}
                      alt={type.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <p className="p-3 text-center font-display text-sm font-medium text-[#541322] group-hover:text-[#761B2D]">
                    {type.name}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onSelectProduct={setActiveProduct}
      />
    </div>
  );
}
