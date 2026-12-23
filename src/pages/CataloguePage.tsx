import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { ProductCard } from '@/components/ProductCard';
import { ProductModal } from '@/components/ProductModal';
import { useCatalogue } from '@/hooks/useCatalogue';
import { Product, SortOption } from '@/types';
import { cn } from '@/utils/cn';

const PAGE_SIZE = 9;

export function CataloguePage() {
  const { products, categories, loading } = useCatalogue();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCat = searchParams.get('category') || 'all';
  const initialSearch = searchParams.get('search') || '';

  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || 'all');
  }, [searchParams]);

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    setVisibleCount(PAGE_SIZE);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== 'all') {
      const matchedCat = categories.find(
        (c) => c.slug === selectedCategory || c.id === selectedCategory
      );
      list = list.filter(
        (p) =>
          p.categoryId === selectedCategory ||
          (matchedCat && p.categoryId === matchedCat.id) ||
          p.categoryName.toLowerCase() === matchedCat?.name.toLowerCase()
      );
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }

    switch (sortBy) {
      case 'featured':
        list.sort((a, b) => Number(b.featured) - Number(a.featured) || a.displayOrder - b.displayOrder);
        break;
      case 'price-asc':
        list.sort((a, b) => (a.price ?? Number.MAX_SAFE_INTEGER) - (b.price ?? Number.MAX_SAFE_INTEGER));
        break;
      case 'price-desc':
        list.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
        break;
      case 'name-asc':
        list.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'newest':
        list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        break;
    }

    return list;
  }, [products, categories, selectedCategory, searchQuery, sortBy]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredProducts.length;
  const hasDemoItems = products.some((p) => p.isDemo);

  return (
    <div className="min-h-screen bg-[#FFF9F0] pb-24">
      {/* Header Banner */}
      <section className="border-b border-[#D6AD62]/30 bg-white py-16 text-center sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <Reveal>
            <p className="text-xs font-medium tracking-[0.26em] text-[#761B2D] uppercase">
              Curated Boutique Catalogue
            </p>
            <h1 className="mt-3 font-display text-4xl font-medium text-[#541322] sm:text-5xl lg:text-6xl">
              Our Gift Collection
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#6A5158] sm:text-base">
              Explore our thoughtfully curated collection of beautiful gifts, crafted to make every
              occasion special. Every piece can be personalized on WhatsApp.
            </p>
          </Reveal>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        {/* Search & Sort Controls */}
        <div className="flex flex-col gap-4 border-b border-[#D6AD62]/25 pb-6 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#6A5158]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search bouquets, hampers, occasions..."
              aria-label="Search products"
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

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs tracking-[0.14em] text-[#6A5158] uppercase">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#761B2D]" />
              Sort
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="border border-[#D6AD62]/45 bg-white px-3.5 py-2.5 text-xs font-medium tracking-[0.06em] text-[#352329] focus:border-[#761B2D] focus:outline-none"
            >
              <option value="featured">Signature First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A – Z</option>
              <option value="newest">Newest Added</option>
            </select>
          </div>
        </div>

        {/* Category Filter Strip */}
        <div
          role="tablist"
          aria-label="Filter by category"
          className="mt-6 flex gap-2 overflow-x-auto pb-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'all'}
            onClick={() => handleCategoryChange('all')}
            className={cn(
              'shrink-0 border px-4 py-2 text-xs font-medium tracking-[0.14em] uppercase transition-colors',
              selectedCategory === 'all'
                ? 'border-[#761B2D] bg-[#761B2D] text-[#FFF9F0]'
                : 'border-[#D6AD62]/40 bg-white text-[#541329] hover:border-[#761B2D]'
            )}
          >
            All Gifts ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat.slug || selectedCategory === cat.id}
              onClick={() => handleCategoryChange(cat.slug)}
              className={cn(
                'shrink-0 border px-4 py-2 text-xs font-medium tracking-[0.14em] uppercase transition-colors',
                selectedCategory === cat.slug || selectedCategory === cat.id
                  ? 'border-[#761B2D] bg-[#761B2D] text-[#FFF9F0]'
                  : 'border-[#D6AD62]/40 bg-white text-[#541329] hover:border-[#761B2D]'
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {hasDemoItems && (
          <p className="mt-6 border-l-2 border-[#D6AD62] bg-[#F4EBDD]/70 px-4 py-2.5 text-xs text-[#541322]">
            Sample demo items are currently displayed. Connect Firebase or edit items inside the
            Admin Dashboard to manage your live catalogue.
          </p>
        )}

        {/* Product Grid */}
        {loading ? (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-[460px] animate-pulse border border-[#D6AD62]/20 bg-[#F4EBDD]/60"
              />
            ))}
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="my-20 border border-[#D6AD62]/30 bg-white px-6 py-16 text-center">
            <h2 className="font-display text-2xl text-[#541322]">No matching creations found</h2>
            <p className="mt-2 text-sm text-[#6A5158]">
              Try clearing your search or choosing a different category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                handleCategoryChange('all');
              }}
              className="mt-6 bg-[#761B2D] px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-[#FFF9F0] uppercase hover:bg-[#541322]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <>
            <motion.div
              layout
              className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8"
            >
              <AnimatePresence mode="popLayout">
                {visibleProducts.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={idx}
                    onViewDetails={setActiveProduct}
                  />
                ))}
              </AnimatePresence>
            </motion.div>

            {hasMore && (
              <div className="mt-14 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="border border-[#761B2D] bg-transparent px-8 py-3.5 text-xs font-medium tracking-[0.18em] text-[#761B2D] uppercase transition-colors hover:bg-[#761B2D] hover:text-[#FFF9F0]"
                >
                  Load More Creations ({filteredProducts.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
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
