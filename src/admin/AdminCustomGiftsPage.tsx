import { FormEvent, useEffect, useState } from 'react';
import { Check, ImagePlus, Plus, Save, Trash2, X } from 'lucide-react';
import { uploadProductImage } from '@/cloudinary/upload';
import { useCatalogue } from '@/hooks/useCatalogue';
import {
  deleteCustomEnquiry,
  fetchCustomEnquiries,
  saveCustomGiftSettings,
} from '@/services/catalogueService';
import { CustomEnquiry, CustomGiftSettings } from '@/types';

export function AdminCustomGiftsPage() {
  const { customGiftSettings, refresh } = useCatalogue();
  const [form, setForm] = useState<CustomGiftSettings>(customGiftSettings);
  const [newGiftType, setNewGiftType] = useState('');
  const [enquiries, setEnquiries] = useState<CustomEnquiry[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm(customGiftSettings);
  }, [customGiftSettings]);

  const loadEnquiries = async () => {
    try {
      const list = await fetchCustomEnquiries();
      setEnquiries(list);
    } catch {
      // Ignore if rules block read in misconfigured state
    }
  };

  useEffect(() => {
    loadEnquiries();
  }, []);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await saveCustomGiftSettings(form);
      await refresh();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleShowcaseUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const urls: string[] = [];
      for (const file of files) {
        const res = await uploadProductImage(file);
        urls.push(res.url);
      }
      setForm((prev) => ({
        ...prev,
        showcaseImages: [...prev.showcaseImages, ...urls],
      }));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const addGiftType = () => {
    const trimmed = newGiftType.trim();
    if (!trimmed || form.giftTypes.includes(trimmed)) return;
    setForm((prev) => ({ ...prev, giftTypes: [...prev.giftTypes, trimmed] }));
    setNewGiftType('');
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] font-medium tracking-[0.22em] text-[#761B2D] uppercase">
          Bespoke Experience
        </p>
        <h1 className="mt-1 font-display text-3xl font-medium text-[#541322]">
          Custom Gifts Management
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-6 border border-[#D6AD62]/30 bg-white p-6 sm:p-8"
      >
        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-[#541322]">
          <input
            type="checkbox"
            checked={form.isEnabled}
            onChange={(e) => setForm({ ...form, isEnabled: e.target.checked })}
            className="h-4 w-4 accent-[#761B2D]"
          />
          Enable “Your Imagination. Our Creation.” Custom Gift section & page
        </label>

        <div className="grid grid-cols-1 gap-5">
          <div>
            <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
              Section Heading
            </label>
            <input
              type="text"
              value={form.heading}
              onChange={(e) => setForm({ ...form, heading: e.target.value })}
              className="mt-1.5 w-full border border-[#D6AD62]/45 px-3.5 py-2.5 text-sm focus:border-[#761B2D] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="mt-1.5 w-full resize-none border border-[#D6AD62]/45 px-3.5 py-2.5 text-sm focus:border-[#761B2D] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
              Default WhatsApp Enquiry Message
            </label>
            <textarea
              rows={3}
              value={form.whatsappMessage}
              onChange={(e) => setForm({ ...form, whatsappMessage: e.target.value })}
              className="mt-1.5 w-full resize-none border border-[#D6AD62]/45 px-3.5 py-2.5 text-sm focus:border-[#761B2D] focus:outline-none"
            />
          </div>
        </div>

        {/* Gift Types Manager */}
        <div>
          <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
            Types of Custom Gifts Displayed
          </label>
          <div className="mt-2 flex gap-2">
            <input
              type="text"
              value={newGiftType}
              onChange={(e) => setNewGiftType(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addGiftType();
                }
              }}
              placeholder="e.g. Custom Corporate Hampers"
              className="flex-1 border border-[#D6AD62]/45 px-3.5 py-2 text-sm focus:border-[#761B2D] focus:outline-none"
            />
            <button
              type="button"
              onClick={addGiftType}
              className="inline-flex items-center gap-1 bg-[#541322] px-4 py-2 text-xs font-medium uppercase text-[#E8CC91]"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {form.giftTypes.map((type) => (
              <span
                key={type}
                className="inline-flex items-center gap-1.5 border border-[#D6AD62]/45 bg-[#FFF9F0] px-3 py-1.5 text-xs text-[#541322]"
              >
                {type}
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      giftTypes: prev.giftTypes.filter((t) => t !== type),
                    }))
                  }
                  className="text-[#761B2D]"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Showcase Images */}
        <div>
          <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
            Showcase Images
          </label>
          <label className="mt-2 inline-flex cursor-pointer items-center gap-2 border border-dashed border-[#D6AD62] bg-[#FFF9F0] px-4 py-2.5 text-xs font-medium text-[#541322]">
            <ImagePlus className="h-4 w-4 text-[#761B2D]" />
            {uploading ? 'Uploading...' : 'Upload Showcase Images'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={uploading}
              onChange={handleShowcaseUpload}
              className="hidden"
            />
          </label>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {form.showcaseImages.map((img, i) => (
              <div key={img + i} className="relative aspect-[4/5] border border-[#D6AD62]/30">
                <img src={img} alt="" className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({
                      ...prev,
                      showcaseImages: prev.showcaseImages.filter((_, idx) => idx !== i),
                    }))
                  }
                  className="absolute top-1.5 right-1.5 bg-[#352329]/80 p-1 text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 border-t border-[#F4EBDD] pt-4">
          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center gap-2 bg-[#761B2D] px-7 py-3 text-xs font-medium tracking-[0.16em] text-[#FFF9F0] uppercase hover:bg-[#541322]"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Custom Gift Settings'}
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <Check className="h-4 w-4" /> Saved
            </span>
          )}
        </div>
      </form>

      {/* Submitted Custom Enquiries */}
      <div className="border border-[#D6AD62]/30 bg-white p-6 sm:p-8">
        <h2 className="font-display text-2xl font-medium text-[#541322]">
          Submitted Custom Enquiries ({enquiries.length})
        </h2>
        {enquiries.length === 0 ? (
          <p className="mt-3 text-sm text-[#6A5158]">
            No custom gift enquiry form submissions yet. Submissions from{' '}
            <code className="bg-[#F4EBDD] px-1">/custom-gifts</code> will appear here.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {enquiries.map((enq) => (
              <div
                key={enq.id}
                className="flex flex-col justify-between gap-4 border border-[#D6AD62]/30 bg-[#FFF9F0]/45 p-5 sm:flex-row"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-lg font-medium text-[#541322]">
                      {enq.customerName}
                    </p>
                    <span className="bg-[#F4EBDD] px-2 py-0.5 text-[10px] font-medium text-[#761B2D] uppercase">
                      {enq.occasion}
                    </span>
                    <span className="text-[10px] text-[#6A5158]">{enq.budgetRange}</span>
                  </div>
                  <p className="text-xs font-medium text-[#541322]">{enq.giftType}</p>
                  <p className="text-sm text-[#6A5158]">{enq.description}</p>
                  {enq.referenceImageUrl && (
                    <img
                      src={enq.referenceImageUrl}
                      alt="Customer reference"
                      className="mt-2 h-20 w-20 object-cover border border-[#D6AD62]/40"
                    />
                  )}
                  <p className="text-[11px] text-[#6A5158]/70">
                    {new Date(enq.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm('Delete this enquiry record?')) return;
                    await deleteCustomEnquiry(enq.id);
                    loadEnquiries();
                  }}
                  className="self-start p-2 text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
