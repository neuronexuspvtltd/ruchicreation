import { FormEvent, useState } from 'react';
import { ImagePlus, Pencil, Plus, Trash2 } from 'lucide-react';
import { uploadProductImage } from '@/cloudinary/upload';
import { useCatalogue } from '@/hooks/useCatalogue';
import {
  removeCategory,
  removeCollection,
  saveCategory,
  saveCollection,
} from '@/services/catalogueService';
import { Category, Collection } from '@/types';
import { slugify } from '@/utils/whatsapp';
import { cn } from '@/utils/cn';

export function AdminCategoriesPage() {
  const { collections, categories, refresh } = useCatalogue();
  const [activeTab, setActiveTab] = useState<'categories' | 'collections'>('categories');

  // Collection form state
  const [editingCol, setEditingCol] = useState<Collection | null>(null);
  const [colName, setColName] = useState('');
  const [colDesc, setColDesc] = useState('');
  const [colCover, setColCover] = useState('/images/hero-bouquet.jpg');
  const [colOrder, setColOrder] = useState(collections.length + 1);
  const [colActive, setColActive] = useState(true);

  // Category form state
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catCollectionId, setCatCollectionId] = useState(collections[0]?.id || 'bouquets');
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catCover, setCatCover] = useState('/images/cat-custom.jpg');
  const [catOrder, setCatOrder] = useState(categories.length + 1);
  const [catActive, setCatActive] = useState(true);
  const [catFilter, setCatFilter] = useState('all');

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadProductImage(file);
      setter(res.url);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  // Collection handlers
  const resetCol = () => {
    setEditingCol(null);
    setColName('');
    setColDesc('');
    setColCover('/images/hero-bouquet.jpg');
    setColOrder(collections.length + 1);
    setColActive(true);
  };

  const submitCol = async (e: FormEvent) => {
    e.preventDefault();
    if (!colName.trim()) return;
    setSaving(true);
    const slug = slugify(colName);
    try {
      await saveCollection({
        id: editingCol?.id || slug,
        name: colName.trim(),
        slug,
        description: colDesc.trim(),
        coverImage: colCover.trim() || '/images/hero-bouquet.jpg',
        displayOrder: Number(colOrder) || 1,
        isActive: colActive,
      });
      await refresh();
      resetCol();
    } finally {
      setSaving(false);
    }
  };

  // Category handlers
  const resetCat = () => {
    setEditingCat(null);
    setCatCollectionId(collections[0]?.id || 'bouquets');
    setCatName('');
    setCatDesc('');
    setCatCover('/images/cat-custom.jpg');
    setCatOrder(categories.length + 1);
    setCatActive(true);
  };

  const submitCat = async (e: FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setSaving(true);
    const slug = slugify(catName);
    try {
      await saveCategory({
        id: editingCat?.id || slug,
        collectionId: catCollectionId,
        name: catName.trim(),
        slug,
        description: catDesc.trim(),
        imageUrl: catCover.trim() || '/images/cat-custom.jpg',
        coverImage: catCover.trim() || '/images/cat-custom.jpg',
        displayOrder: Number(catOrder) || 1,
        isActive: catActive,
        featured: editingCat?.featured ?? false,
      });
      await refresh();
      resetCat();
    } finally {
      setSaving(false);
    }
  };

  const visibleCats =
    catFilter === 'all' ? categories : categories.filter((c) => c.collectionId === catFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium tracking-[0.22em] text-[#761B2D] uppercase">
            Catalogue Structure
          </p>
          <h1 className="mt-1 font-display text-3xl font-medium text-[#541322]">
            Categories & Types
          </h1>
        </div>
        <div className="flex border border-[#D6AD62]/45 bg-white">
          <button
            type="button"
            onClick={() => setActiveTab('categories')}
            className={cn(
              'px-4 py-2 text-xs font-medium tracking-[0.12em] uppercase',
              activeTab === 'categories' ? 'bg-[#761B2D] text-[#FFF9F0]' : 'text-[#541322]'
            )}
          >
            Types ({categories.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('collections')}
            className={cn(
              'px-4 py-2 text-xs font-medium tracking-[0.12em] uppercase',
              activeTab === 'collections' ? 'bg-[#761B2D] text-[#FFF9F0]' : 'text-[#541322]'
            )}
          >
            Main Categories ({collections.length})
          </button>
        </div>
      </div>

      {activeTab === 'collections' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={submitCol}
            className="space-y-4 border border-[#D6AD62]/30 bg-white p-6 lg:col-span-4"
          >
            <h2 className="font-display text-xl font-medium text-[#541322]">
              {editingCol ? 'Edit Main Category' : 'Add Main Category'}
            </h2>
            <div>
              <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
                Main Category Name
              </label>
              <input
                type="text"
                required
                value={colName}
                onChange={(e) => setColName(e.target.value)}
                className="mt-1.5 w-full border border-[#D6AD62]/45 px-3 py-2 text-sm focus:border-[#761B2D] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
                Description
              </label>
              <textarea
                rows={3}
                value={colDesc}
                onChange={(e) => setColDesc(e.target.value)}
                className="mt-1.5 w-full resize-none border border-[#D6AD62]/45 px-3 py-2 text-sm focus:border-[#761B2D] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
                Cover Image
              </label>
              <input
                type="text"
                value={colCover}
                onChange={(e) => setColCover(e.target.value)}
                className="mt-1.5 w-full border border-[#D6AD62]/45 px-3 py-2 text-sm focus:border-[#761B2D] focus:outline-none"
              />
              <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#761B2D]">
                <ImagePlus className="h-3.5 w-3.5" />
                {uploading ? 'Uploading...' : 'Upload Cover'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleUpload(e, setColCover)}
                  className="hidden"
                />
              </label>
            </div>
            <div>
              <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
                Display Order
              </label>
              <input
                type="number"
                value={colOrder}
                onChange={(e) => setColOrder(Number(e.target.value))}
                className="mt-1.5 w-full border border-[#D6AD62]/45 px-3 py-2 text-sm"
              />
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={colActive}
                onChange={(e) => setColActive(e.target.checked)}
                className="h-4 w-4 accent-[#761B2D]"
              />
              Active & visible on site
            </label>
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex flex-1 items-center justify-center gap-1.5 bg-[#761B2D] px-4 py-2.5 text-xs font-medium tracking-[0.14em] text-[#FFF9F0] uppercase"
              >
                <Plus className="h-3.5 w-3.5" />
                {editingCol ? 'Update' : 'Add'}
              </button>
              {editingCol && (
                <button
                  type="button"
                  onClick={resetCol}
                  className="border border-[#D6AD62]/60 px-4 py-2.5 text-xs uppercase text-[#541322]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="space-y-3 lg:col-span-8">
            {collections.map((c) => (
              <div
                key={c.id}
                className="flex items-center gap-4 border border-[#D6AD62]/30 bg-white p-4"
              >
                <img
                  src={c.coverImage}
                  alt={c.name}
                  className="h-16 w-24 shrink-0 object-cover border border-[#D6AD62]/30"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-display text-lg font-medium text-[#541322]">{c.name}</p>
                    {!c.isActive && (
                      <span className="bg-[#352329]/10 px-2 py-0.5 text-[10px] uppercase text-[#6A5158]">
                        Hidden
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-[#6A5158]">{c.description}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCol(c);
                      setColName(c.name);
                      setColDesc(c.description);
                      setColCover(c.coverImage);
                      setColOrder(c.displayOrder);
                      setColActive(c.isActive);
                    }}
                    className="p-2 text-[#541322] hover:bg-[#F4EBDD]"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Delete main category "${c.name}"?`)) return;
                      await removeCollection(c.id);
                      await refresh();
                    }}
                    className="p-2 text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form
            onSubmit={submitCat}
            className="space-y-4 border border-[#D6AD62]/30 bg-white p-6 lg:col-span-4"
          >
            <h2 className="font-display text-xl font-medium text-[#541322]">
              {editingCat ? 'Edit Type / Sub-category' : 'Add Type / Sub-category'}
            </h2>
            <div>
              <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
                Parent Category
              </label>
              <select
                value={catCollectionId}
                onChange={(e) => setCatCollectionId(e.target.value)}
                className="mt-1.5 w-full border border-[#D6AD62]/45 bg-white px-3 py-2 text-sm focus:border-[#761B2D] focus:outline-none"
              >
                {collections.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
                Type Name (e.g. Chocolate Bouquets)
              </label>
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                className="mt-1.5 w-full border border-[#D6AD62]/45 px-3 py-2 text-sm focus:border-[#761B2D] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
                Description
              </label>
              <textarea
                rows={3}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                className="mt-1.5 w-full resize-none border border-[#D6AD62]/45 px-3 py-2 text-sm focus:border-[#761B2D] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
                Cover Image
              </label>
              <input
                type="text"
                value={catCover}
                onChange={(e) => setCatCover(e.target.value)}
                className="mt-1.5 w-full border border-[#D6AD62]/45 px-3 py-2 text-sm focus:border-[#761B2D] focus:outline-none"
              />
              <label className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#761B2D]">
                <ImagePlus className="h-3.5 w-3.5" />
                {uploading ? 'Uploading...' : 'Upload Cover'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleUpload(e, setCatCover)}
                  className="hidden"
                />
              </label>
            </div>
            <div>
              <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
                Display Order
              </label>
              <input
                type="number"
                value={catOrder}
                onChange={(e) => setCatOrder(Number(e.target.value))}
                className="mt-1.5 w-full border border-[#D6AD62]/45 px-3 py-2 text-sm"
              />
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={catActive}
                onChange={(e) => setCatActive(e.target.checked)}
                className="h-4 w-4 accent-[#761B2D]"
              />
              Enabled & visible on site
            </label>
            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex flex-1 items-center justify-center gap-1.5 bg-[#761B2D] px-4 py-2.5 text-xs font-medium tracking-[0.14em] text-[#FFF9F0] uppercase"
              >
                <Plus className="h-3.5 w-3.5" />
                {editingCat ? 'Update' : 'Add'}
              </button>
              {editingCat && (
                <button
                  type="button"
                  onClick={resetCat}
                  className="border border-[#D6AD62]/60 px-4 py-2.5 text-xs uppercase text-[#541322]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="space-y-3 lg:col-span-8">
            <div className="flex flex-wrap gap-2 pb-2">
              <button
                type="button"
                onClick={() => setCatFilter('all')}
                className={cn(
                  'border px-3 py-1.5 text-[11px] uppercase',
                  catFilter === 'all'
                    ? 'border-[#541322] bg-[#541322] text-[#E8CC91]'
                    : 'border-[#D6AD62]/40 bg-white text-[#541322]'
                )}
              >
                All ({categories.length})
              </button>
              {collections.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setCatFilter(col.id)}
                  className={cn(
                    'border px-3 py-1.5 text-[11px] uppercase',
                    catFilter === col.id
                      ? 'border-[#541322] bg-[#541322] text-[#E8CC91]'
                      : 'border-[#D6AD62]/40 bg-white text-[#541322]'
                  )}
                >
                  {col.name} ({categories.filter((c) => c.collectionId === col.id).length})
                </button>
              ))}
            </div>

            {visibleCats.map((c) => {
              const parentName =
                collections.find((col) => col.id === c.collectionId)?.name || c.collectionId;
              return (
                <div
                  key={c.id}
                  className="flex items-center gap-4 border border-[#D6AD62]/30 bg-white p-3.5"
                >
                  <img
                    src={c.coverImage || c.imageUrl}
                    alt={c.name}
                    className="h-14 w-16 shrink-0 object-cover border border-[#D6AD62]/30"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-base font-medium text-[#541322]">{c.name}</p>
                      <span className="bg-[#F4EBDD] px-2 py-0.5 text-[10px] text-[#761B2D]">
                        {parentName}
                      </span>
                      {c.isActive === false && (
                        <span className="bg-[#352329]/10 px-2 py-0.5 text-[10px] uppercase text-[#6A5158]">
                          Disabled
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-[#6A5158]">{c.description}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCat(c);
                        setCatCollectionId(c.collectionId);
                        setCatName(c.name);
                        setCatDesc(c.description);
                        setCatCover(c.coverImage || c.imageUrl);
                        setCatOrder(c.displayOrder);
                        setCatActive(c.isActive !== false);
                      }}
                      className="p-2 text-[#541322] hover:bg-[#F4EBDD]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`Remove type "${c.name}"?`)) return;
                        await removeCategory(c.id);
                        await refresh();
                      }}
                      className="p-2 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
