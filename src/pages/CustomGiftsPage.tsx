import { FormEvent, useState } from 'react';
import { ImagePlus, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { uploadProductImage } from '@/cloudinary/upload';
import { Reveal } from '@/components/Reveal';
import { SparkleField } from '@/components/SparkleField';
import { useCatalogue } from '@/hooks/useCatalogue';
import { submitCustomEnquiry } from '@/services/catalogueService';
import { buildWhatsAppUrl } from '@/utils/whatsapp';
import { optimizeImageUrl } from '@/utils/image';

const BUDGET_RANGES = [
  'Under ₹500',
  '₹500 – ₹1,000',
  '₹1,000 – ₹2,500',
  '₹2,500 – ₹5,000',
  '₹5,000+',
  'Flexible / Discuss on WhatsApp',
];

export function CustomGiftsPage() {
  const { settings, customGiftSettings } = useCatalogue();

  const [customerName, setCustomerName] = useState('');
  const [occasion, setOccasion] = useState('Birthday');
  const [giftType, setGiftType] = useState(
    customGiftSettings.giftTypes[0] || 'Custom Bouquets'
  );
  const [budgetRange, setBudgetRange] = useState(BUDGET_RANGES[1]);
  const [description, setDescription] = useState('');
  const [referenceImageUrl, setReferenceImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const defaultWhatsAppUrl = buildWhatsAppUrl({
    whatsappNumber: settings.whatsappNumber,
    customMessage: customGiftSettings.whatsappMessage,
  });

  const handleReferenceUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    try {
      const res = await uploadProductImage(file);
      setReferenceImageUrl(res.url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to upload reference image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmittedNotice(false);

    const payload = {
      customerName: customerName.trim() || 'Guest',
      occasion,
      giftType,
      budgetRange,
      description: description.trim(),
      referenceImageUrl: referenceImageUrl || undefined,
    };

    try {
      await submitCustomEnquiry(payload);
    } catch {
      // Never block WhatsApp handoff if logging fails
    }

    const messageLines = [
      'Hello Ruchi Creation! I would like to create a customized gift.',
      `Name: ${payload.customerName}`,
      `Occasion: ${payload.occasion}`,
      `Gift Type: ${payload.giftType}`,
      `Budget Range: ${payload.budgetRange}`,
      payload.description ? `My Idea: ${payload.description}` : '',
      payload.referenceImageUrl && payload.referenceImageUrl.startsWith('http')
        ? `Reference Image: ${payload.referenceImageUrl}`
        : payload.referenceImageUrl
          ? '(I have a reference image ready to share in this chat.)'
          : '',
      'Please help me with the customization options!',
    ].filter(Boolean);

    const url = buildWhatsAppUrl({
      whatsappNumber: settings.whatsappNumber,
      customMessage: messageLines.join('\n'),
    });

    window.open(url, '_blank', 'noopener,noreferrer');
    setSubmittedNotice(true);
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-[#FFF9F0] pb-24">
      {/* Editorial Hero */}
      <section className="relative overflow-hidden border-b border-[#D6AD62]/30 bg-[#541322] py-20 text-[#FFF9F0] sm:py-26">
        <SparkleField variant="dark" />
        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6">
          <Reveal>
            <p className="inline-flex items-center gap-2 border border-[#D6AD62]/50 bg-[#761B2D]/50 px-4 py-1.5 text-[11px] font-medium tracking-[0.24em] text-[#E8CC91] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Bespoke Gifting Studio
            </p>
            <h1 className="mt-6 font-display text-4xl leading-tight font-medium sm:text-5xl lg:text-6xl">
              {customGiftSettings.heading}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#FFF9F0]/80 sm:text-lg">
              {customGiftSettings.description}
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
              <a
                href={defaultWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2.5 bg-[#D6AD62] px-8 py-4 text-xs font-semibold tracking-[0.18em] text-[#541322] uppercase transition-colors hover:bg-[#E8CC91] sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" />
                Create Your Custom Gift
              </a>
              <a
                href={defaultWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2.5 border border-[#E8CC91]/60 bg-transparent px-8 py-4 text-xs font-medium tracking-[0.18em] text-[#FFF9F0] uppercase transition-colors hover:bg-[#761B2D] sm:w-auto"
              >
                Share Your Idea on WhatsApp
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Customization Possibilities */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium tracking-[0.26em] text-[#761B2D] uppercase">
            Endless Possibilities
          </p>
          <h2 className="mt-3 font-display text-3xl font-medium text-[#541322] sm:text-4xl">
            What We Can Create Together
          </h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {customGiftSettings.giftTypes.map((type, idx) => (
            <Reveal key={type} delay={idx * 0.04}>
              <div className="flex items-center gap-3.5 border border-[#D6AD62]/30 bg-white px-5 py-4 transition-colors hover:border-[#761B2D]">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#F4EBDD] text-[#761B2D]">
                  <Sparkles className="h-4 w-4" />
                </span>
                <span className="font-display text-lg text-[#541322]">{type}</span>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Showcase Gallery */}
        {customGiftSettings.showcaseImages.length > 0 && (
          <div className="mt-16 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {customGiftSettings.showcaseImages.slice(0, 4).map((img, i) => (
              <Reveal key={img + i} delay={i * 0.05}>
                <div className="aspect-[4/5] overflow-hidden border border-[#D6AD62]/30 bg-[#F4EBDD]">
                  <img
                    src={optimizeImageUrl(img, 600)}
                    alt={`Custom gift inspiration ${i + 1}`}
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* Custom Gift Enquiry Form */}
      <section className="mx-auto max-w-4xl px-4 sm:px-6">
        <Reveal>
          <form
            onSubmit={handleSubmit}
            className="border border-[#D6AD62]/40 bg-white p-7 shadow-[0_18px_48px_rgba(84,19,34,0.06)] sm:p-10"
          >
            <div className="text-center">
              <p className="text-xs font-medium tracking-[0.24em] text-[#761B2D] uppercase">
                Custom Gift Brief
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium text-[#541322]">
                Tell Us About Your Dream Gift
              </h2>
              <p className="mt-2 text-sm text-[#6A5158]">
                No payment required — submitting opens WhatsApp with your details ready to discuss.
              </p>
            </div>

            {submittedNotice && (
              <div className="mt-6 border border-emerald-200 bg-emerald-50 px-4 py-3 text-center text-xs text-emerald-800">
                Your enquiry has been prepared and opened in WhatsApp! We look forward to crafting
                something special for you.
              </div>
            )}

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="cg-name"
                  className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase"
                >
                  Customer Name *
                </label>
                <input
                  id="cg-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your full name"
                  className="mt-1.5 w-full border border-[#D6AD62]/45 bg-[#FFF9F0]/40 px-4 py-3 text-sm focus:border-[#761B2D] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="cg-occasion"
                  className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase"
                >
                  Occasion
                </label>
                <select
                  id="cg-occasion"
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="mt-1.5 w-full border border-[#D6AD62]/45 bg-[#FFF9F0]/40 px-4 py-3 text-sm focus:border-[#761B2D] focus:outline-none"
                >
                  <option>Birthday</option>
                  <option>Anniversary</option>
                  <option>Wedding / Engagement</option>
                  <option>Baby Shower / Newborn</option>
                  <option>Diwali / Rakhi / Festival</option>
                  <option>Return Gifts / Bulk Order</option>
                  <option>Surprise / Just Because</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="cg-type"
                  className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase"
                >
                  Type of Gift
                </label>
                <select
                  id="cg-type"
                  value={giftType}
                  onChange={(e) => setGiftType(e.target.value)}
                  className="mt-1.5 w-full border border-[#D6AD62]/45 bg-[#FFF9F0]/40 px-4 py-3 text-sm focus:border-[#761B2D] focus:outline-none"
                >
                  {customGiftSettings.giftTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="cg-budget"
                  className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase"
                >
                  Budget Range
                </label>
                <select
                  id="cg-budget"
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="mt-1.5 w-full border border-[#D6AD62]/45 bg-[#FFF9F0]/40 px-4 py-3 text-sm focus:border-[#761B2D] focus:outline-none"
                >
                  {BUDGET_RANGES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5">
              <label
                htmlFor="cg-desc"
                className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase"
              >
                Description of Your Idea *
              </label>
              <textarea
                id="cg-desc"
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Share colours, favourite chocolates or snacks, photo count, message note, or when you need it..."
                className="mt-1.5 w-full resize-none border border-[#D6AD62]/45 bg-[#FFF9F0]/40 px-4 py-3 text-sm focus:border-[#761B2D] focus:outline-none"
              />
            </div>

            {/* Optional Reference Image Upload */}
            <div className="mt-5">
              <label className="block text-[11px] font-medium tracking-[0.14em] text-[#541322] uppercase">
                Reference Image (Optional)
              </label>
              {referenceImageUrl ? (
                <div className="mt-2 inline-flex items-center gap-3 border border-[#D6AD62]/50 bg-[#FFF9F0] p-2">
                  <img
                    src={referenceImageUrl}
                    alt="Uploaded reference"
                    className="h-16 w-16 object-cover"
                  />
                  <span className="text-xs text-[#541322]">Reference attached</span>
                  <button
                    type="button"
                    onClick={() => setReferenceImageUrl('')}
                    aria-label="Remove reference image"
                    className="p-1 text-[#761B2D] hover:bg-[#F4EBDD]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <label className="mt-2 flex cursor-pointer items-center justify-center gap-2.5 border border-dashed border-[#D6AD62] bg-[#FFF9F0]/60 px-4 py-4 text-xs font-medium text-[#541322] transition-colors hover:bg-[#F4EBDD]/70">
                  <ImagePlus className="h-4 w-4 text-[#761B2D]" />
                  <span>
                    {uploading ? 'Uploading reference...' : 'Upload an inspiration photo (JPG, PNG, WebP)'}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={uploading}
                    onChange={handleReferenceUpload}
                    className="hidden"
                  />
                </label>
              )}
              {uploadError && <p className="mt-1.5 text-xs text-red-700">{uploadError}</p>}
            </div>

            <button
              type="submit"
              disabled={submitting || uploading}
              className="mt-8 inline-flex w-full items-center justify-center gap-2.5 bg-[#761B2D] px-8 py-4 text-xs font-medium tracking-[0.18em] text-[#FFF9F0] uppercase transition-colors hover:bg-[#541322] disabled:opacity-60"
            >
              <Send className="h-4 w-4 text-[#E8CC91]" />
              {submitting ? 'Preparing WhatsApp...' : 'Submit & Open WhatsApp'}
            </button>
          </form>
        </Reveal>
      </section>
    </div>
  );
}
