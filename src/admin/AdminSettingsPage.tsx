import { FormEvent, useEffect, useState } from 'react';
import { Check, Save } from 'lucide-react';
import { useCatalogue } from '@/hooks/useCatalogue';
import { saveSiteSettings } from '@/services/catalogueService';
import { SiteSettings } from '@/types';

export function AdminSettingsPage() {
  const { settings, refresh } = useCatalogue();
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await saveSiteSettings(form);
      await refresh();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="text-[11px] font-medium tracking-[0.22em] text-[#761B2D] uppercase">
          Configuration
        </p>
        <h1 className="mt-1 font-display text-3xl font-medium text-[#541322]">
          Website & Contact Settings
        </h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 border border-[#D6AD62]/30 bg-white p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
              WhatsApp Number (with country code)
            </label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              placeholder="919876543210"
              className="mt-1.5 w-full border border-[#D6AD62]/45 px-3.5 py-2.5 text-sm focus:border-[#761B2D] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
              Instagram URL
            </label>
            <input
              type="url"
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              className="mt-1.5 w-full border border-[#D6AD62]/45 px-3.5 py-2.5 text-sm focus:border-[#761B2D] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
              Business Email
            </label>
            <input
              type="email"
              value={form.businessEmail}
              onChange={(e) => setForm({ ...form, businessEmail: e.target.value })}
              className="mt-1.5 w-full border border-[#D6AD62]/45 px-3.5 py-2.5 text-sm focus:border-[#761B2D] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
              Studio Hours
            </label>
            <input
              type="text"
              value={form.businessHours}
              onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
              className="mt-1.5 w-full border border-[#D6AD62]/45 px-3.5 py-2.5 text-sm focus:border-[#761B2D] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
            Announcement Bar Text
          </label>
          <input
            type="text"
            value={form.announcementText}
            onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
            className="mt-1.5 w-full border border-[#D6AD62]/45 px-3.5 py-2.5 text-sm focus:border-[#761B2D] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
            Hero Subheading
          </label>
          <textarea
            rows={2}
            value={form.heroSubheading}
            onChange={(e) => setForm({ ...form, heroSubheading: e.target.value })}
            className="mt-1.5 w-full resize-none border border-[#D6AD62]/45 px-3.5 py-2.5 text-sm focus:border-[#761B2D] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-6 border-t border-[#F4EBDD] pt-4">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.showAnnouncement}
              onChange={(e) => setForm({ ...form, showAnnouncement: e.target.checked })}
              className="h-4 w-4 accent-[#761B2D]"
            />
            Show announcement bar
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.showTestimonials}
              onChange={(e) => setForm({ ...form, showTestimonials: e.target.checked })}
              className="h-4 w-4 accent-[#761B2D]"
            />
            Show testimonials section
          </label>
        </div>

        <div className="flex items-center gap-4 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-[#761B2D] px-7 py-3 text-xs font-medium tracking-[0.18em] text-[#FFF9F0] uppercase hover:bg-[#541322] disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <Check className="h-4 w-4" /> Settings saved
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
