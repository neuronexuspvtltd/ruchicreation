import { FormEvent, useState } from 'react';
import { Clock, Instagram, Mail, MapPin, MessageCircle, Send } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { useCatalogue } from '@/hooks/useCatalogue';
import { buildWhatsAppUrl } from '@/utils/whatsapp';

export function ContactPage() {
  const { settings, categories } = useCatalogue();
  const [name, setName] = useState('');
  const [occasion, setOccasion] = useState('Birthday');
  const [category, setCategory] = useState(categories[0]?.name || 'Chocolate Bouquets');
  const [notes, setNotes] = useState('');

  const handleWhatsAppSubmit = (e: FormEvent) => {
    e.preventDefault();
    const message = [
      `Hello Ruchi Creation! My name is ${name || 'a guest'}.`,
      `I am looking for a "${category}" gift for a ${occasion}.`,
      notes.trim() ? `Details / preferences: ${notes.trim()}` : '',
      'Could you please share options and pricing?',
    ]
      .filter(Boolean)
      .join(' ');

    const url = buildWhatsAppUrl({
      whatsappNumber: settings.whatsappNumber,
      customMessage: message,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const directWhatsappUrl = buildWhatsAppUrl({ whatsappNumber: settings.whatsappNumber });

  return (
    <div className="min-h-screen bg-[#FFF9F0] pb-24">
      <section className="border-b border-[#D6AD62]/30 bg-white py-16 text-center sm:py-22">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <Reveal>
            <p className="text-xs font-medium tracking-[0.26em] text-[#761B2D] uppercase">
              Personalized Concierge
            </p>
            <h1 className="mt-3 font-display text-4xl font-medium text-[#541322] sm:text-5xl">
              Let’s Create Something Special
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#6A5158] sm:text-base">
              We take all custom orders warmly over WhatsApp so we can discuss colours, treats,
              personal notes, and your occasion date directly.
            </p>
          </Reveal>
        </div>
      </section>

      <div className="mx-auto mt-14 grid max-w-6xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Direct Contact Details */}
        <Reveal className="space-y-6 lg:col-span-5">
          <div className="border border-[#D6AD62]/35 bg-[#541322] p-8 text-[#FFF9F0]">
            <h2 className="font-display text-2xl font-medium text-[#E8CC91]">Reach Us Directly</h2>
            <p className="mt-2 text-sm text-[#FFF9F0]/75">
              Fastest response on WhatsApp during studio hours.
            </p>

            <div className="mt-8 space-y-5 text-sm">
              <a
                href={directWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3.5 text-[#FFF9F0] transition-colors hover:text-[#E8CC91]"
              >
                <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#E8CC91]" />
                <div>
                  <p className="text-[10px] tracking-[0.2em] text-[#E8CC91] uppercase">WhatsApp</p>
                  <p className="mt-0.5">+{settings.whatsappNumber}</p>
                </div>
              </a>

              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-3.5 text-[#FFF9F0] transition-colors hover:text-[#E8CC91]"
              >
                <Instagram className="mt-0.5 h-5 w-5 shrink-0 text-[#E8CC91]" />
                <div>
                  <p className="text-[10px] tracking-[0.2em] text-[#E8CC91] uppercase">Instagram</p>
                  <p className="mt-0.5 break-all">{settings.instagramUrl.replace(/^https?:\/\//, '')}</p>
                </div>
              </a>

              <a
                href={`mailto:${settings.businessEmail}`}
                className="flex items-start gap-3.5 text-[#FFF9F0] transition-colors hover:text-[#E8CC91]"
              >
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#E8CC91]" />
                <div>
                  <p className="text-[10px] tracking-[0.2em] text-[#E8CC91] uppercase">Email</p>
                  <p className="mt-0.5">{settings.businessEmail}</p>
                </div>
              </a>

              <div className="flex items-start gap-3.5 text-[#FFF9F0]/85">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#E8CC91]" />
                <div>
                  <p className="text-[10px] tracking-[0.2em] text-[#E8CC91] uppercase">Studio</p>
                  <p className="mt-0.5">{settings.businessAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 text-[#FFF9F0]/85">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#E8CC91]" />
                <div>
                  <p className="text-[10px] tracking-[0.2em] text-[#E8CC91] uppercase">Hours</p>
                  <p className="mt-0.5">{settings.businessHours}</p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Custom WhatsApp Enquiry Composer */}
        <Reveal delay={0.1} className="lg:col-span-7">
          <form
            onSubmit={handleWhatsAppSubmit}
            className="border border-[#D6AD62]/35 bg-white p-8 shadow-[0_14px_40px_rgba(84,19,34,0.05)] sm:p-10"
          >
            <h2 className="font-display text-2xl font-medium text-[#541322] sm:text-3xl">
              Craft Your Enquiry
            </h2>
            <p className="mt-2 text-sm text-[#6A5158]">
              Share a few details below and we’ll open WhatsApp with your personalized message ready
              to send.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="block text-[11px] font-medium tracking-[0.16em] text-[#541322] uppercase"
                >
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Neha Patel"
                  className="mt-2 w-full border border-[#D6AD62]/45 bg-[#FFF9F0]/50 px-4 py-3 text-sm text-[#352329] focus:border-[#761B2D] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-occasion"
                  className="block text-[11px] font-medium tracking-[0.16em] text-[#541322] uppercase"
                >
                  Occasion
                </label>
                <select
                  id="contact-occasion"
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="mt-2 w-full border border-[#D6AD62]/45 bg-[#FFF9F0]/50 px-4 py-3 text-sm text-[#352329] focus:border-[#761B2D] focus:outline-none"
                >
                  <option>Birthday</option>
                  <option>Anniversary</option>
                  <option>Wedding / Engagement</option>
                  <option>Festival / Celebration</option>
                  <option>Surprise Gift</option>
                </select>
              </div>
            </div>

            <div className="mt-5">
              <label
                htmlFor="contact-category"
                className="block text-[11px] font-medium tracking-[0.16em] text-[#541322] uppercase"
              >
                Preferred Gift Category
              </label>
              <select
                id="contact-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-2 w-full border border-[#D6AD62]/45 bg-[#FFF9F0]/50 px-4 py-3 text-sm text-[#352329] focus:border-[#761B2D] focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-5">
              <label
                htmlFor="contact-notes"
                className="block text-[11px] font-medium tracking-[0.16em] text-[#541322] uppercase"
              >
                Customization Ideas / Budget / Date
              </label>
              <textarea
                id="contact-notes"
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tell us favourite chocolates, colours, message card text, or when you need it..."
                className="mt-2 w-full resize-none border border-[#D6AD62]/45 bg-[#FFF9F0]/50 px-4 py-3 text-sm text-[#352329] focus:border-[#761B2D] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="mt-7 inline-flex w-full items-center justify-center gap-2.5 bg-[#761B2D] px-8 py-4 text-xs font-medium tracking-[0.18em] text-[#FFF9F0] uppercase transition-colors hover:bg-[#541322]"
            >
              <Send className="h-4 w-4 text-[#E8CC91]" />
              Send Enquiry on WhatsApp
            </button>
          </form>
        </Reveal>
      </div>
    </div>
  );
}
