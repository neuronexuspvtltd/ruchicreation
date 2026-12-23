import { FormEvent, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useCatalogue } from '@/hooks/useCatalogue';
import { removeCategory, saveCategory } from '@/services/catalogueService';
import { Category } from '@/types';
import { slugify } from '@/utils/whatsapp';

export function AdminCategoriesPage() {
  const { categories, refresh } = useCatalogue();
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('/images/cat-custom.jpg');
  const [displayOrder, setDisplayOrder] = useState(categories.length + 1);
  const [featured, setFeatured] = useState(true);
  const [saving, setSaving] = useState(false);

  const resetForm = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setImageUrl('/images/cat-custom.jpg');
    setDisplayOrder(categories.length + 1);
    setFeatured(true);
  };

  const handleEdit = (c: Category) => {
    setEditing(c);
    setName(c.name);
    setDescription(c.description);
    setImageUrl(c.imageUrl);
    setDisplayOrder(c.displayOrder);
    setFeatured(c.featured !== false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const slug = slugify(name);
    try {
      await saveCategory({
        id: editing?.id || slug,
        name: name.trim(),
        slug,
        description: description.trim(),
        imageUrl: imageUrl.trim() || '/images/cat-custom.jpg',
        displayOrder: Number(displayOrder) || 1,
        featured,
      });
      await refresh();
      resetForm();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c: Category) => {
    if (!window.confirm(`Remove category "${c.name}"?`)) return;
    await removeCategory(c.id);
    await refresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-medium tracking-[0.22em] text-[#761B2D] uppercase">
          Taxonomy
        </p>
        <h1 className="mt-1 font-display text-3xl font-medium text-[#541322]">Categories</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 border border-[#D6AD62]/30 bg-white p-6 lg:col-span-4"
        >
          <h2 className="font-display text-xl font-medium text-[#541322]">
            {editing ? 'Edit Category' : 'Add Category'}
          </h2>
          <div>
            <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
              Category Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1.5 w-full border border-[#D6AD62]/45 px-3 py-2 text-sm focus:border-[#761B2D] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 w-full resize-none border border-[#D6AD62]/45 px-3 py-2 text-sm focus:border-[#761B2D] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
              Cover Image URL
            </label>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="mt-1.5 w-full border border-[#D6AD62]/45 px-3 py-2 text-sm focus:border-[#761B2D] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
              Display Order
            </label>
            <input
              type="number"
              value={displayOrder}
              onChange={(e) => setDisplayOrder(Number(e.target.value))}
              className="mt-1.5 w-full border border-[#D6AD62]/45 px-3 py-2 text-sm focus:border-[#761B2D] focus:outline-none"
            />
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-4 w-4 accent-[#761B2D]"
            />
            Show on homepage
          </label>
          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex flex-1 items-center justify-center gap-1.5 bg-[#761B2D] px-4 py-2.5 text-xs font-medium tracking-[0.14em] text-[#FFF9F0] uppercase hover:bg-[#541322]"
            >
              <Plus className="h-3.5 w-3.5" />
              {editing ? 'Update' : 'Add'}
            </button>
            {editing && (
              <button
                type="button"
                onClick={resetForm}
                className="border border-[#D6AD62]/60 px-4 py-2.5 text-xs uppercase text-[#541322]"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="space-y-3 lg:col-span-8">
          {categories.map((c) => (
            <div
              key={c.id}
              className="flex items-center gap-4 border border-[#D6AD62]/30 bg-white p-4"
            >
              <img
                src={c.imageUrl}
                alt={c.name}
                className="h-16 w-20 shrink-0 object-cover border border-[#D6AD62]/30"
              />
              <div className="min-w-0 flex-1">
                <p className="font-display text-lg font-medium text-[#541322]">{c.name}</p>
                <p className="truncate text-xs text-[#6A5158]">{c.description}</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleEdit(c)}
                  aria-label={`Edit ${c.name}`}
                  className="p-2 text-[#541322] hover:bg-[#F4EBDD]"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(c)}
                  aria-label={`Delete ${c.name}`}
                  className="p-2 text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
