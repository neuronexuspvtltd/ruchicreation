import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, MessageCircle, Search, Sparkles, X } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { SubCategoryVariantsModal } from '@/components/SubCategoryVariantsModal';
import { ProductModal } from '@/components/ProductModal';
import { useCatalogue } from '@/hooks/useCatalogue';
import { Category, Product } from '@/types';
import { buildWhatsAppUrl } from '@/utils/whatsapp';
import { optimizeImageUrl } from '@/utils/image';

/**
 * Displays a main Category (e.g. "Bouquets") and renders visual cards for every
 * sub-category / type inside it (e.g. "Special Bouquets", "Chocolate Bouquets", etc.).
 * Clicking any card opens a popup modal right on top of the page displaying all
 * variants/products of that type (no page reload / navigation jump).
 */
export function CollectionPage() {
  const { categorySlug, collectionSlug } = useParams<{
    categorySlug?: string;
    collectionSlug?: string;
  }>();
  const activeSlug = categorySlug || collectionSlug;

  const { collections, categories, products, settings, customGiftSettings } = useCatalogue();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSubCategory, setActiveSubCategory] = useState<Category | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const currentCategory = useMemo(
    () =>
      collections.find((c) => c.slug === activeSlug || c.id === activeSlug) || null,
    [collections, activeSlug]
  );

  const subCategories = useMemo(() => {
    if (!currentCategory) return [];
    let list = categories
      .filter((cat) => cat.collectionId === currentCategory.id && cat.isActive !== false)
      .sort((a, b) => a.displayOrder - b.displayOrder);

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (cat) =>
          cat.name.toLowerCase().includes(q) ||
          cat.description.toLowerCase().includes(q)
      );
    }

    return list;
  }, [categories, currentCategory, searchQuery]);

  if (!currentCategory) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-28 text-center">
        <h1 className="font-display text-4xl text-[#541322]">Category Not Found</h1>
        <p className="mt-3 text-sm text-[#6A5158]">
          Please explore all of our curated gifting categories.
        </p>
        <Link
          to="/collection"
          className="mt-8 inline-flex items-center gap-2 bg-[#761B2D] px-7 py-3.5 text-xs font-medium tracking-[0.16em] text-[#FFF9F0] uppercase"
        >
          <ArrowLeft className="h-4 w-4" />
          Browse All Gifts
        </Link>
      </div>
    );
  }

  const totalTypes = categories.filter(
    (cat) => cat.collectionId === currentCategory.id && cat.isActive !== false
  ).length;

  const enquiryUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    customMessage: `Hello Ruchi Creation! I am exploring your "${currentCategory.name}" category. Please share available types, designs, and customization options.`,
  });

  return (
    <div className="min-h-screen bg-[#FFF9F0] pb-24">
      {/* Category Hero Banner */}
      <section className="relative overflow-hidden border-b border-[#D6AD62]/30 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-18">
          <div className="lg:col-span-7">
            <Reveal>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.18em] text-[#761B2D] uppercase">
                <Link to="/" className="hover:text-[#541322]">
                  Home
                </Link>
                <span className="text-[#D6AD62]">/</span>
                <span className="text-[#541322]">{currentCategory.name}</span>
              </div>
              <h1 className="mt-4 font-display text-4xl font-medium text-[#541322] sm:text-5xl lg:text-6xl">
                {currentCategory.name}
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#6A5158] sm:text-base">
                {currentCategory.description}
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
                {customGiftSettings.isEnabled && (
                  <Link
                    to="/custom-gifts"
                    className="inline-flex items-center gap-2 border border-[#D6AD62] bg-[#FFF9F0] px-6 py-3 text-xs font-medium tracking-[0.16em] text-[#541322] uppercase hover:bg-[#F4EBDD]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#D6AD62]" />
                    Customize a Gift
                  </Link>
                )}
              </div>
            </Reveal>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[16/11] overflow-hidden border border-[#D6AD62]/35 bg-[#F4EBDD] shadow-lg">
              <img
                src={optimizeImageUrl(currentCategory.coverImage, 900)}
                alt={currentCategory.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        {/* Heading + Search inside Category */}
        <div className="flex flex-col gap-5 border-b border-[#D6AD62]/25 pb-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#761B2D] uppercase">
              Choose a Type
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-medium text-[#541322] sm:text-4xl">
              {totalTypes} Types of {currentCategory.name}
            </h2>
            <p className="mt-1.5 text-sm text-[#6A5158]">
              Tap any card below to view all available variants in a quick popup.
            </p>
          </div>

          <div className="relative w-full md:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6A5158]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${currentCategory.name.toLowerCase()}...`}
              aria-label={`Search types in ${currentCategory.name}`}
              className="w-full border border-[#D6AD62]/45 bg-white py-2.5 pr-9 pl-10 text-sm text-[#352329] placeholder:text-[#6A5158]/65 focus:border-[#761B2D] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#6A5158] hover:text-[#761B2D]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Sub-category / Type Visual Cards Grid — opens popup modal */}
        {subCategories.length === 0 ? (
          <div className="my-14 border border-[#D6AD62]/35 bg-white px-6 py-16 text-center">
            <h3 className="font-display text-2xl text-[#541322]">No matching types found</h3>
            <p className="mt-2 text-sm text-[#6A5158]">
              Try a different search term or clear your filter.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-6 bg-[#761B2D] px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-[#FFF9F0] uppercase hover:bg-[#541322]"
            >
              Show All Types
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {subCategories.map((sub, idx) => {
              const variantCount = products.filter(
                (p) => p.categoryId === sub.id || p.categoryId === sub.slug
              ).length;

              return (
                <Reveal key={sub.id} delay={Math.min(idx * 0.04, 0.25)}>
                  <button
                    type="button"
                    onClick={() => setActiveSubCategory(sub)}
                    className="group flex h-full w-full cursor-pointer flex-col border border-[#D6AD62]/30 bg-white text-left transition-all duration-500 hover:border-[#D6AD62] hover:shadow-[0_18px_42px_rgba(84,19,34,0.08)]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F4EBDD]">
                      <img
                        src={optimizeImageUrl(sub.coverImage || sub.imageUrl, 720)}
                        alt={sub.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <span className="absolute top-3 right-3 border border-[#D6AD62]/70 bg-[#541322]/90 px-3 py-1 text-[10px] font-medium tracking-[0.14em] text-[#E8CC91] uppercase">
                        {variantCount > 0
                          ? `${variantCount} ${variantCount === 1 ? 'Variant' : 'Variants'}`
                          : 'Custom Order'}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="font-display text-2xl font-medium text-[#541322] transition-colors group-hover:text-[#761B2D]">
                        {sub.name}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#6A5158]">
                        {sub.description}
                      </p>
                      <span className="mt-auto inline-flex items-center gap-2 pt-5 text-[11px] font-medium tracking-[0.2em] text-[#761B2D] uppercase">
                        {variantCount > 0 ? 'View Variants' : 'Explore & Enquire'}
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                      </span>
                    </div>
                  </button>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>

      {/* Sub-category Variants Popup Modal */}
      <SubCategoryVariantsModal
        subCategory={activeSubCategory}
        parentCategory={currentCategory}
        onClose={() => setActiveSubCategory(null)}
        onSelectVariant={setSelectedProduct}
      />

      {/* Individual Variant Detail Modal */}
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onSelectProduct={setSelectedProduct}
      />
    </div>
  );
}
