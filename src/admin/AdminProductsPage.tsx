import { FormEvent, useMemo, useState } from 'react';
import {
  ImagePlus,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { uploadProductImage } from '@/cloudinary/upload';
import { useCatalogue } from '@/hooks/useCatalogue';
import { createProduct, deleteProduct, updateProduct } from '@/services/catalogueService';
import { PricingType, Product } from '@/types';
import { getPriceDisplay, slugify } from '@/utils/whatsapp';
import { optimizeImageUrl } from '@/utils/image';
import { cn } from '@/utils/cn';

interface ProductFormState {
  name: string;
  collectionId: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  pricingType: PricingType;
  price: string;
  startingPrice: string;
  isCustomizable: boolean;
  images: string[];
  primaryImage: string;
  available: boolean;
  featured: boolean;
  displayOrder: number;
  tagsText: string;
}

export function AdminProductsPage() {
  const { collections, categories, products, refresh } = useCatalogue();
  const [search, setSearch] = useState('');
  const [colFilter, setColFilter] = useState('all');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const defaultCol = collections[0]?.id || 'bouquets';
  const defaultCat =
    categories.find((c) => c.collectionId === defaultCol)?.id || categories[0]?.id || '';

  const emptyForm = (): ProductFormState => ({
    name: '',
    collectionId: defaultCol,
    categoryId: defaultCat,
    shortDescription: '',
    description: '',
    pricingType: 'custom',
    price: '',
    startingPrice: '',
    isCustomizable: true,
    images: [],
    primaryImage: '',
    available: true,
    featured: false,
    displayOrder: products.length + 1,
    tagsText: '',
  });

  const [form, setForm] = useState<ProductFormState>(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const availableCatsForForm = useMemo(
    () => categories.filter((c) => c.collectionId === form.collectionId),
    [categories, form.collectionId]
  );

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesCol = colFilter === 'all' || p.collectionId === colFilter;
      const matchesSearch =
        !search.trim() ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.categoryName.toLowerCase().includes(search.toLowerCase());
      return matchesCol && matchesSearch;
    });
  }, [products, search, colFilter]);

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm());
    setFeedback(null);
    setDrawerOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      collectionId: p.collectionId || defaultCol,
      categoryId: p.categoryId,
      shortDescription: p.shortDescription || '',
      description: p.description,
      pricingType: p.pricingType || (p.price ? 'starting_from' : 'custom'),
      price: p.price ? String(p.price) : '',
      startingPrice: p.startingPrice ? String(p.startingPrice) : '',
      isCustomizable: p.isCustomizable ?? true,
      images: p.images?.length ? p.images : p.primaryImage ? [p.primaryImage] : [],
      primaryImage: p.primaryImage || p.images?.[0] || '',
      available: p.available,
      featured: p.featured,
      displayOrder: p.displayOrder ?? 1,
      tagsText: (p.tags || []).join(', '),
    });
    setFeedback(null);
    setDrawerOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    setFeedback(null);
    const newUrls: string[] = [];

    try {
      for (const file of files) {
        const res = await uploadProductImage(file, (pct) => setUploadProgress(pct));
        newUrls.push(res.url);
      }
      setForm((prev) => {
        const merged = [...prev.images, ...newUrls];
        return {
          ...prev,
          images: merged,
          primaryImage: prev.primaryImage || merged[0] || '',
        };
      });
      setFeedback({ type: 'ok', text: `${newUrls.length} image(s) added.` });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Upload failed.' });
    } finally {
      setUploading(false);
      setUploadProgress(0);
      e.target.value = '';
    }
  };

  const removeImage = (url: string) => {
    setForm((prev) => {
      const next = prev.images.filter((i) => i !== url);
      return {
        ...prev,
        images: next,
        primaryImage: prev.primaryImage === url ? next[0] || '' : prev.primaryImage,
      };
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setFeedback({ type: 'err', text: 'Product name is required.' });
      return;
    }

    setSaving(true);
    setFeedback(null);
    const cat = categories.find((c) => c.id === form.categoryId);
    const fixedNum = form.price.trim() ? Number(form.price) : null;
    const startNum = form.startingPrice.trim() ? Number(form.startingPrice) : null;
    const finalImages = form.images.length ? form.images : ['/images/cat-chocolate.jpg'];

    const payload = {
      name: form.name.trim(),
      slug: slugify(form.name),
      collectionId: form.collectionId,
      categoryId: form.categoryId,
      categoryName: cat?.name || 'Custom Gifts',
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      pricingType: form.pricingType,
      price:
        form.pricingType === 'fixed' && fixedNum && !Number.isNaN(fixedNum)
          ? fixedNum
          : null,
      startingPrice:
        form.pricingType === 'starting_from' && startNum && !Number.isNaN(startNum)
          ? startNum
          : null,
      isCustomizable: form.isCustomizable,
      images: finalImages,
      primaryImage: form.primaryImage || finalImages[0],
      available: form.available,
      featured: form.featured,
      displayOrder: Number(form.displayOrder) || 1,
      tags: form.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };

    try {
      if (editingId) {
        await updateProduct(editingId, payload);
      } else {
        await createProduct(payload);
      }
      await refresh();
      setDrawerOpen(false);
      setFeedback({
        type: 'ok',
        text: editingId ? 'Product updated.' : 'Product added to catalogue.',
      });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Save failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`Delete "${product.name}" from the catalogue?`)) return;
    try {
      await deleteProduct(product.id);
      await refresh();
      setFeedback({ type: 'ok', text: `"${product.name}" removed.` });
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Delete failed.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium tracking-[0.22em] text-[#761B2D] uppercase">
            Catalogue Manager
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium text-[#541322]">
            Products / Variants
          </h1>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 bg-[#761B2D] px-5 py-3 text-xs font-medium tracking-[0.16em] text-[#FFF9F0] uppercase hover:bg-[#541322]"
        >
          <Plus className="h-4 w-4" />
          Add New Variant
        </button>
      </div>

      {feedback && !drawerOpen && (
        <div
          className={cn(
            'border px-4 py-3 text-xs',
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-red-200 bg-red-50 text-red-800'
          )}
        >
          {feedback.text}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-3 border border-[#D6AD62]/30 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6A5158]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="w-full border border-[#D6AD62]/40 py-2 pr-3 pl-9 text-sm focus:border-[#761B2D] focus:outline-none"
          />
        </div>
        <select
          value={colFilter}
          onChange={(e) => setColFilter(e.target.value)}
          className="border border-[#D6AD62]/40 bg-white px-3 py-2 text-sm focus:border-[#761B2D] focus:outline-none"
        >
          <option value="all">All Categories</option>
          {collections.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-[#D6AD62]/30 bg-white">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#D6AD62]/25 bg-[#F4EBDD]/60 text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
              <th className="px-4 py-3.5">Variant</th>
              <th className="px-4 py-3.5">Category / Type</th>
              <th className="px-4 py-3.5">Pricing</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F4EBDD]">
            {filtered.map((p) => {
              const colName =
                collections.find((c) => c.id === p.collectionId)?.name || p.collectionId;
              const priceLabel = getPriceDisplay({
                pricingType: p.pricingType,
                price: p.price,
                startingPrice: p.startingPrice,
              }).label;

              return (
                <tr key={p.id} className="hover:bg-[#FFF9F0]/60">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={optimizeImageUrl(p.primaryImage || p.images[0], 120)}
                        alt={p.name}
                        className="h-12 w-12 shrink-0 object-cover border border-[#D6AD62]/30"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#352329]">{p.name}</p>
                        <div className="mt-0.5 flex flex-wrap gap-2">
                          {p.featured && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[#B58932] uppercase">
                              <Star className="h-3 w-3 fill-current" /> Featured
                            </span>
                          )}
                          {p.isCustomizable && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] text-[#761B2D] uppercase">
                              <Sparkles className="h-3 w-3" /> Custom
                            </span>
                          )}
                          {p.isDemo && (
                            <span className="text-[10px] text-[#6A5158] uppercase">Demo</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-xs font-medium text-[#541322]">{colName}</p>
                    <p className="text-xs text-[#6A5158]">{p.categoryName}</p>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#352329]">{priceLabel}</td>
                  <td className="px-4 py-3.5">
                    <span
                      className={cn(
                        'inline-block px-2.5 py-0.5 text-[10px] font-medium tracking-[0.12em] uppercase',
                        p.available
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-[#352329]/10 text-[#6A5158]'
                      )}
                    >
                      {p.available ? 'Available' : 'Unavailable'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="inline-flex h-8 w-8 items-center justify-center text-[#541322] hover:bg-[#F4EBDD]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        className="inline-flex h-8 w-8 items-center justify-center text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-[#352329]/55"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <form
            onSubmit={handleSave}
            className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#D6AD62]/30 px-6 py-4">
              <h2 className="font-display text-2xl font-medium text-[#541322]">
                {editingId ? 'Edit Variant' : 'Add New Variant'}
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-1.5 text-[#541322] hover:bg-[#F4EBDD]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              {feedback && (
                <div
                  className={cn(
                    'border px-3.5 py-2.5 text-xs',
                    feedback.type === 'ok'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-red-200 bg-red-50 text-red-800'
                  )}
                >
                  {feedback.text}
                </div>
              )}

              <div>
                <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1.5 w-full border border-[#D6AD62]/45 px-3.5 py-2.5 text-sm focus:border-[#761B2D] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
                    Main Category
                  </label>
                  <select
                    value={form.collectionId}
                    onChange={(e) => {
                      const nextCol = e.target.value;
                      const firstCat = categories.find((c) => c.collectionId === nextCol);
                      setForm({
                        ...form,
                        collectionId: nextCol,
                        categoryId: firstCat?.id || '',
                      });
                    }}
                    className="mt-1.5 w-full border border-[#D6AD62]/45 bg-white px-3.5 py-2.5 text-sm focus:border-[#761B2D] focus:outline-none"
                  >
                    {collections.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
                    Type / Sub-category
                  </label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                    className="mt-1.5 w-full border border-[#D6AD62]/45 bg-white px-3.5 py-2.5 text-sm focus:border-[#761B2D] focus:outline-none"
                  >
                    {availableCatsForForm.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Pricing Mode */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
                    Pricing Display Option
                  </label>
                  <select
                    value={form.pricingType}
                    onChange={(e) =>
                      setForm({ ...form, pricingType: e.target.value as PricingType })
                    }
                    className="mt-1.5 w-full border border-[#D6AD62]/45 bg-white px-3.5 py-2.5 text-sm focus:border-[#761B2D] focus:outline-none"
                  >
                    <option value="custom">Custom Pricing Available</option>
                    <option value="enquiry">Price on Enquiry</option>
                    <option value="starting_from">Starting From ₹X</option>
                    <option value="fixed">Fixed Price (₹X)</option>
                  </select>
                </div>

                {form.pricingType === 'fixed' && (
                  <div>
                    <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
                      Fixed Price (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.price}
                      onChange={(e) => setForm({ ...form, price: e.target.value })}
                      placeholder="e.g. 500"
                      className="mt-1.5 w-full border border-[#D6AD62]/45 px-3.5 py-2.5 text-sm focus:border-[#761B2D] focus:outline-none"
                    />
                  </div>
                )}

                {form.pricingType === 'starting_from' && (
                  <div>
                    <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
                      Starting Price (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.startingPrice}
                      onChange={(e) => setForm({ ...form, startingPrice: e.target.value })}
                      placeholder="e.g. 300"
                      className="mt-1.5 w-full border border-[#D6AD62]/45 px-3.5 py-2.5 text-sm focus:border-[#761B2D] focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
                  Short Card Summary
                </label>
                <input
                  type="text"
                  value={form.shortDescription}
                  onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                  className="mt-1.5 w-full border border-[#D6AD62]/45 px-3.5 py-2.5 text-sm focus:border-[#761B2D] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
                  Full Description
                </label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="mt-1.5 w-full resize-none border border-[#D6AD62]/45 px-3.5 py-2.5 text-sm focus:border-[#761B2D] focus:outline-none"
                />
              </div>

              {/* Multi-image Upload */}
              <div>
                <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
                  Product Images
                </label>
                <label className="mt-2 flex cursor-pointer flex-col items-center justify-center border border-dashed border-[#D6AD62] bg-[#FFF9F0]/60 px-4 py-6 text-center hover:bg-[#F4EBDD]/70">
                  <ImagePlus className="h-6 w-6 text-[#761B2D]" />
                  <span className="mt-2 text-xs font-medium text-[#541322]">
                    {uploading
                      ? `Uploading & optimizing... ${uploadProgress}%`
                      : 'Click to upload one or multiple images'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={uploading}
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>

                {form.images.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2.5">
                    {form.images.map((url) => {
                      const isPrimary = form.primaryImage === url;
                      return (
                        <div
                          key={url}
                          className={cn(
                            'relative aspect-square overflow-hidden border-2',
                            isPrimary ? 'border-[#761B2D]' : 'border-[#D6AD62]/30'
                          )}
                        >
                          <img src={url} alt="" className="h-full w-full object-cover" />
                          <button
                            type="button"
                            onClick={() => removeImage(url)}
                            className="absolute top-1 right-1 bg-[#352329]/80 p-1 text-white"
                          >
                            <X className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setForm({ ...form, primaryImage: url })}
                            className={cn(
                              'absolute inset-x-0 bottom-0 py-1 text-[9px] font-medium tracking-[0.12em] uppercase',
                              isPrimary
                                ? 'bg-[#761B2D] text-[#E8CC91]'
                                : 'bg-[#352329]/70 text-white hover:bg-[#761B2D]'
                            )}
                          >
                            {isPrimary ? 'Primary' : 'Set Primary'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })}
                    className="mt-1.5 w-full border border-[#D6AD62]/45 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={form.tagsText}
                    onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                    className="mt-1.5 w-full border border-[#D6AD62]/45 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-5 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.available}
                    onChange={(e) => setForm({ ...form, available: e.target.checked })}
                    className="h-4 w-4 accent-[#761B2D]"
                  />
                  Available
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.isCustomizable}
                    onChange={(e) => setForm({ ...form, isCustomizable: e.target.checked })}
                    className="h-4 w-4 accent-[#761B2D]"
                  />
                  Customizable
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="h-4 w-4 accent-[#761B2D]"
                  />
                  Featured on homepage
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-[#D6AD62]/30 bg-[#FFF9F0] px-6 py-4">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="border border-[#D6AD62]/60 bg-white px-5 py-2.5 text-xs font-medium tracking-[0.14em] text-[#541322] uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="bg-[#761B2D] px-6 py-2.5 text-xs font-medium tracking-[0.14em] text-[#FFF9F0] uppercase hover:bg-[#541322] disabled:opacity-60"
              >
                {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
