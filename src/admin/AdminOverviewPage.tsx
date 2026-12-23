import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FolderTree, Package, Star } from 'lucide-react';
import { useCatalogue } from '@/hooks/useCatalogue';

export function AdminOverviewPage() {
  const { products, categories } = useCatalogue();

  const totalProducts = products.length;
  const activeProducts = products.filter((p) => p.available).length;
  const featuredProducts = products.filter((p) => p.featured).length;

  const categoryBreakdown = categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    count: products.filter((p) => p.categoryId === cat.id).length,
  }));
  const maxCount = Math.max(1, ...categoryBreakdown.map((c) => c.count));

  const stats = [
    { label: 'Total Products', value: totalProducts, icon: Package, color: 'text-[#761B2D]' },
    { label: 'Available / Active', value: activeProducts, icon: CheckCircle2, color: 'text-emerald-700' },
    { label: 'Featured Creations', value: featuredProducts, icon: Star, color: 'text-[#B58932]' },
    { label: 'Categories', value: categories.length, icon: FolderTree, color: 'text-[#541322]' },
  ];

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
        <Link
          to="/admin/products"
          className="inline-flex items-center justify-center gap-2 bg-[#761B2D] px-5 py-2.5 text-xs font-medium tracking-[0.16em] text-[#FFF9F0] uppercase hover:bg-[#541322]"
        >
          Manage Products
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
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

      {/* Breakdown by Category */}
      <div className="border border-[#D6AD62]/30 bg-white p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-[#F4EBDD] pb-4">
          <h2 className="font-display text-2xl font-medium text-[#541322]">Products by Category</h2>
          <Link
            to="/admin/categories"
            className="text-xs font-medium tracking-[0.14em] text-[#761B2D] uppercase hover:underline"
          >
            Edit Categories
          </Link>
        </div>

        <div className="mt-6 space-y-4">
          {categoryBreakdown.map((item) => (
            <div key={item.id}>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[#352329]">{item.name}</span>
                <span className="text-xs text-[#6A5158]">
                  {item.count} {item.count === 1 ? 'item' : 'items'}
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full bg-[#F4EBDD]">
                <div
                  className="h-full bg-gradient-to-r from-[#761B2D] to-[#D6AD62] transition-all duration-500"
                  style={{ width: `${(item.count / maxCount) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
