import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Ban,
  FolderTree,
  Layers,
  Package,
  Sparkles,
  Star,
} from 'lucide-react';
import { useCatalogue } from '@/hooks/useCatalogue';

export function AdminOverviewPage() {
  const { collections, categories, products } = useCatalogue();

  const totalProducts = products.length;
  const totalCollections = collections.length;
  const totalCategories = categories.length;
  const featuredProducts = products.filter((p) => p.featured).length;
  const customizableProducts = products.filter((p) => p.isCustomizable).length;
  const unavailableProducts = products.filter((p) => !p.available).length;

  const stats = [
    { label: 'Total Products', value: totalProducts, icon: Package, color: 'text-[#761B2D]' },
    { label: 'Total Collections', value: totalCollections, icon: Layers, color: 'text-[#541322]' },
    { label: 'Total Categories', value: totalCategories, icon: FolderTree, color: 'text-[#541322]' },
    { label: 'Featured Products', value: featuredProducts, icon: Star, color: 'text-[#B58932]' },
    { label: 'Customizable Products', value: customizableProducts, icon: Sparkles, color: 'text-[#761B2D]' },
    { label: 'Unavailable Products', value: unavailableProducts, icon: Ban, color: 'text-[#6A5158]' },
  ];

  const collectionBreakdown = collections.map((col) => ({
    id: col.id,
    name: col.name,
    categoryCount: categories.filter((c) => c.collectionId === col.id).length,
    productCount: products.filter((p) => p.collectionId === col.id).length,
  }));
  const maxProducts = Math.max(1, ...collectionBreakdown.map((c) => c.productCount));

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium tracking-[0.22em] text-[#761B2D] uppercase">
            Dashboard Overview
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium text-[#541322]">
            Welcome Back to Ruchi Creation
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/custom-gifts"
            className="inline-flex items-center justify-center gap-2 border border-[#D6AD62] bg-white px-4 py-2.5 text-xs font-medium tracking-[0.14em] text-[#541322] uppercase hover:bg-[#F4EBDD]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#D6AD62]" />
            Custom Gifts
          </Link>
          <Link
            to="/admin/products"
            className="inline-flex items-center justify-center gap-2 bg-[#761B2D] px-5 py-2.5 text-xs font-medium tracking-[0.16em] text-[#FFF9F0] uppercase hover:bg-[#541322]"
          >
            Manage Products
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="border border-[#D6AD62]/30 bg-white p-6">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-medium tracking-[0.16em] text-[#6A5158] uppercase">
                  {s.label}
                </p>
                <Icon className={`h-5 w-5 ${s.color}`} strokeWidth={1.6} />
              </div>
              <p className="mt-4 font-display text-4xl font-medium text-[#541322]">{s.value}</p>
            </div>
          );
        })}
      </div>

      {/* Breakdown by Main Collection */}
      <div className="border border-[#D6AD62]/30 bg-white p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-[#F4EBDD] pb-4">
          <h2 className="font-display text-2xl font-medium text-[#541322]">
            Catalogue by Main Collection
          </h2>
          <Link
            to="/admin/categories"
            className="text-xs font-medium tracking-[0.14em] text-[#761B2D] uppercase hover:underline"
          >
            Manage Collections & Categories
          </Link>
        </div>

        <div className="mt-6 space-y-5">
          {collectionBreakdown.map((item) => (
            <div key={item.id}>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[#352329]">{item.name}</span>
                <span className="text-xs text-[#6A5158]">
                  {item.categoryCount} categories · {item.productCount} products
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full bg-[#F4EBDD]">
                <div
                  className="h-full bg-gradient-to-r from-[#761B2D] to-[#D6AD62] transition-all duration-500"
                  style={{ width: `${(item.productCount / maxProducts) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
