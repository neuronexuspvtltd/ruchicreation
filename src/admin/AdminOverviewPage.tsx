import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Ban,
  CheckCircle2,
  Database,
  FolderTree,
  Layers,
  Package,
  Sparkles,
  Star,
} from 'lucide-react';
import { isFirebaseConfigured } from '@/firebase/config';
import { useCatalogue } from '@/hooks/useCatalogue';
import { seedDefaultCatalogueToFirestore } from '@/services/catalogueService';

export function AdminOverviewPage() {
  const { collections, categories, products, refresh } = useCatalogue();
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleSeedFirestore = async () => {
    if (
      !window.confirm(
        'Push all default Collections (3), Varieties (33), demo Variants (26), and Settings to Firestore? Existing items with the same IDs will be merged safely without duplicates.'
      )
    ) {
      return;
    }
    setSeeding(true);
    setSeedMessage(null);
    try {
      const summary = await seedDefaultCatalogueToFirestore();
      await refresh();
      setSeedMessage({
        type: 'ok',
        text: `Synced to Firestore: ${summary.collections} collections, ${summary.varieties} varieties, ${summary.variants} variants, and ${summary.settings} settings docs.`,
      });
    } catch (err) {
      setSeedMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to push data to Firestore.',
      });
    } finally {
      setSeeding(false);
    }
  };

  const totalProducts = products.length;
  const totalCollections = collections.length;
  const totalCategories = categories.length;
  const featuredProducts = products.filter((p) => p.featured).length;
  const customizableProducts = products.filter((p) => p.isCustomizable).length;
  const unavailableProducts = products.filter((p) => !p.available).length;

  const stats = [
    { label: 'Total Variants', value: totalProducts, icon: Package, color: 'text-[#761B2D]' },
    { label: 'Collections', value: totalCollections, icon: Layers, color: 'text-[#541322]' },
    { label: 'Varieties', value: totalCategories, icon: FolderTree, color: 'text-[#541322]' },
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
          {isFirebaseConfigured && (
            <button
              type="button"
              onClick={handleSeedFirestore}
              disabled={seeding}
              className="inline-flex items-center justify-center gap-2 border border-[#761B2D] bg-white px-4 py-2.5 text-xs font-medium tracking-[0.14em] text-[#761B2D] uppercase hover:bg-[#F4EBDD] disabled:opacity-60"
            >
              <Database className="h-3.5 w-3.5" />
              {seeding ? 'Syncing...' : 'Seed Default Data'}
            </button>
          )}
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
      {seedMessage && (
        <div
          className={`flex items-start gap-2.5 border px-4 py-3 text-xs ${
            seedMessage.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {seedMessage.type === 'ok' && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
          <span>{seedMessage.text}</span>
        </div>
      )}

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
            Catalogue by Collection
          </h2>
          <Link
            to="/admin/categories"
            className="text-xs font-medium tracking-[0.14em] text-[#761B2D] uppercase hover:underline"
          >
            Manage Collections & Varieties
          </Link>
        </div>

        <div className="mt-6 space-y-5">
          {collectionBreakdown.map((item) => (
            <div key={item.id}>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[#352329]">{item.name}</span>
                <span className="text-xs text-[#6A5158]">
                  {item.categoryCount} varieties · {item.productCount} variants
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
