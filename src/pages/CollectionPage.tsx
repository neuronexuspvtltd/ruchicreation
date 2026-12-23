import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, MessageCircle, Search, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { ProductCard } from '@/components/ProductCard';
import { ProductModal } from '@/components/ProductModal';
import { useCatalogue } from '@/hooks/useCatalogue';
import { Product, SortOption } from '@/types';
import { buildWhatsAppUrl } from '@/utils/whatsapp';
import { optimizeImageUrl } from '@/utils/image';
import { cn } from '@/utils/cn';

export function CollectionPage() {
  const { collectionSlug } = useParams<{ collectionSlug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { collections, categories, products, settings, customGiftSettings } = useCatalogue();

  const currentCollection = useMemo(
    () =>
      collections.find((c) => c.slug === collectionSlug || c.id === collectionSlug) || null,
    [collections, collectionSlug]
  );

  const collectionCategories = useMemo(() => {
    if (!currentCollection) return [];
    return categories
      .filter((cat) => cat.collectionId === currentCollection.id && cat.isActive !== false)
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }, [categories, currentCollection]);

  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'all');
  }, [searchParams, collectionSlug]);

  const handleCategorySelect = (slug: string) => {
    setSelectedCategory(slug);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    if (!currentCollection) return [];
    let list = products.filter((p) => p.collectionId === currentCollection.id);

    if (selectedCategory !== 'all') {
      const cat = collectionCategories.find(
        (c) => c.slug === selectedCategory || c.id === selectedCategory
      );
      list = list.filter(
        (p) => p.categoryId === selectedCategory || (cat && p.categoryId === cat.id)
      );
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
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
  }, [products, currentCollection, collectionCategories, selectedCategory, searchQuery, sortBy]);

  if (!currentCollection) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-28 text-center">
        <h1 className="font-display text-4xl text-[#541322]">Collection Not Found</h1>
        <p className="mt-3 text-sm text-[#6A5158]">
          Please explore all of our curated gifting collections.
        </p>
        <Link
          to="/collection"
          className="mt-8 inline-flex items-center gap-2 bg-[#761B2D] px-7 py-3.5 text-xs font-medium tracking-[0.16em] text-[#FFF9F0] uppercase"
        >
          <ArrowLeft className="h-4 w-4" />
          View All Collections
        </Link>
      </div>
    );
  }

  const enquiryUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    customMessage: `Hello Ruchi Creation! I am exploring your "${currentCollection.name}" collection${
      selectedCategory !== 'all'
        ? ` (${collectionCategories.find((c) => c.slug === selectedCategory)?.name || selectedCategory})`
        : ''
    }. Please share available designs and customization options.`,
  });

  return (
    <div className="min-h-screen bg-[#FFF9F0] pb-24">
      {/* Collection Hero Banner */}
      <section className="relative overflow-hidden border-b border-[#D6AD62]/30 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-18">
          <div className="lg:col-span-7">
            <Reveal>
              <Link
                to="/collection"
                className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-[#761B2D] uppercase hover:text-[#541322]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                All Collections
              </Link>
              <h1 className="mt-4 font-display text-4xl font-medium text-[#541322] sm:text-5xl lg:text-6xl">
                {currentCollection.name}
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#6A5158] sm:text-base">
                {currentCollection.description}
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
                src={optimizeImageUrl(currentCollection.coverImage, 900)}
                alt={currentCollection.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        {/* Categories Overview Grid inside Collection */}
        <div>
          <p className="text-[11px] font-medium tracking-[0.22em] text-[#761B2D] uppercase">
            Browse {collectionCategories.length} Categories in {currentCollection.name}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleCategorySelect('all')}
              className={cn(
                'border px-4 py-2 text-xs font-medium tracking-[0.12em] uppercase transition-colors',
                selectedCategory === 'all'
                  ? 'border-[#761B2D] bg-[#761B2D] text-[#FFF9F0]'
                  : 'border-[#D6AD62]/45 bg-white text-[#541322] hover:border-[#761B2D]'
              )}
            >
              All {currentCollection.name}
            </button>
            {collectionCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategorySelect(cat.slug)}
                className={cn(
                  'border px-4 py-2 text-xs font-medium tracking-[0.1em] transition-colors',
                  selectedCategory === cat.slug || selectedCategory === cat.id
                    ? 'border-[#761B2D] bg-[#761B2D] text-[#FFF9F0]'
                    : 'border-[#D6AD62]/40 bg-white text-[#352329] hover:border-[#761B2D]'
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Search & Sort */}
        <div className="mt-8 flex flex-col gap-4 border-y border-[#D6AD62]/25 py-5 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6A5158]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search in ${currentCollection.name}...`}
              className="w-full border border-[#D6AD62]/45 bg-white py-2.5 pr-9 pl-10 text-sm focus:border-[#761B2D] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[#6A5158]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs tracking-[0.14em] text-[#6A5158] uppercase">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#761B2D]" />
              Sort
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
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

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="my-14 border border-[#D6AD62]/35 bg-white px-6 py-16 text-center">
            <Sparkles className="mx-auto h-7 w-7 text-[#D6AD62]" />
            <h2 className="mt-4 font-display text-2xl text-[#541322]">
              Custom Creations Available in This Category
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#6A5158]">
              We haven’t uploaded catalogue photos for this exact filter yet, but we craft these to
              order! Message us on WhatsApp to see designs and custom pricing.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a
                href={enquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#761B2D] px-6 py-3 text-xs font-medium tracking-[0.16em] text-[#FFF9F0] uppercase hover:bg-[#541322]"
              >
                <MessageCircle className="h-4 w-4 text-[#E8CC91]" />
                Enquire on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => handleCategorySelect('all')}
                className="border border-[#D6AD62]/60 bg-white px-6 py-3 text-xs font-medium tracking-[0.16em] text-[#541322] uppercase hover:bg-[#F4EBDD]"
              >
                Show All {currentCollection.name}
              </button>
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
      </div>

      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onSelectProduct={setActiveProduct}
      />
    </div>
  );
}
