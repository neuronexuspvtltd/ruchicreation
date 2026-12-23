import { Link } from 'react-router-dom';
import { ArrowRight, Heart, MessageCircle, Sparkles } from 'lucide-react';
import { Reveal } from '@/components/Reveal';
import { BRAND_LOGO_PATH } from '@/config/siteConfig';
import { useCatalogue } from '@/hooks/useCatalogue';
import { buildWhatsAppUrl } from '@/utils/whatsapp';

export function AboutPage() {
  const { settings } = useCatalogue();
  const whatsappUrl = buildWhatsAppUrl({ whatsappNumber: settings.whatsappNumber });

  return (
    <div className="bg-[#FFF9F0]">
      <section className="border-b border-[#D6AD62]/30 bg-white py-20 text-center sm:py-28">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <Reveal>
            <img
              src={BRAND_LOGO_PATH}
              alt="Ruchi Creation Medallion"
              className="mx-auto h-24 w-24 rounded-full object-cover ring-2 ring-[#D6AD62]/70"
            />
            <p className="mt-6 text-xs font-medium tracking-[0.26em] text-[#761B2D] uppercase">
              Our Story
            </p>
            <h1 className="mt-3 font-display text-4xl font-medium text-[#541322] sm:text-5xl lg:text-6xl">
              Crafting Moments Wrapped in Warmth
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-[#6A5158]">
              Ruchi Creation — Gifting Moments was born from a simple love for turning ordinary
              occasions into cherished keepsakes.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-28">
        <Reveal className="lg:col-span-6">
          <div className="aspect-[4/5] overflow-hidden border border-[#D6AD62]/30 bg-[#F4EBDD]">
            <img
              src="/images/cat-custom.jpg"
              alt="Handcrafted Ruchi Creation keepsake hamper"
              className="h-full w-full object-cover"
            />
          </div>
        </Reveal>

        <Reveal delay={0.12} className="space-y-5 lg:col-span-6 lg:pl-8">
          <h2 className="font-display text-3xl font-medium text-[#541322] sm:text-4xl">
            Every Ribbon, Fold & Note Is Chosen with Care
          </h2>
          <div className="h-[1.5px] w-16 bg-[#D6AD62]" />
          <p className="text-base leading-relaxed text-[#6A5158]">
            We believe the finest gifts are never rushed or generic. From decadent chocolate
            bouquets and playful snack arrangements to graceful money bouquets and heirloom bride &
            groom trousseau boxes, every piece is thoughtfully tailored around the person receiving
            it.
          </p>
          <p className="text-base leading-relaxed text-[#6A5158]">
            Because we operate personally through WhatsApp, you speak directly with us while
            shaping your colour theme, treats, custom message, and delivery timing — creating a
            boutique gifting experience from start to finish.
          </p>

          <div className="grid grid-cols-2 gap-5 pt-4">
            <div className="border border-[#D6AD62]/35 bg-white p-5">
              <Heart className="h-5 w-5 text-[#761B2D]" strokeWidth={1.5} />
              <p className="mt-3 font-display text-lg text-[#541322]">Made to Order</p>
              <p className="mt-1 text-xs text-[#6A5158]">Every gift crafted fresh after enquiry.</p>
            </div>
            <div className="border border-[#D6AD62]/35 bg-white p-5">
              <Sparkles className="h-5 w-5 text-[#D6AD62]" strokeWidth={1.5} />
              <p className="mt-3 font-display text-lg text-[#541322]">Boutique Styling</p>
              <p className="mt-1 text-xs text-[#6A5158]">Signature burgundy, ivory & gold finish.</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-4">
            <Link
              to="/collection"
              className="inline-flex items-center gap-2 bg-[#761B2D] px-7 py-3.5 text-xs font-medium tracking-[0.18em] text-[#FFF9F0] uppercase hover:bg-[#541322]"
            >
              Explore Gifts
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-[#D6AD62] bg-white px-6 py-3.5 text-xs font-medium tracking-[0.16em] text-[#541322] uppercase hover:bg-[#F4EBDD]"
            >
              <MessageCircle className="h-4 w-4 text-[#25D366]" />
              Chat With Us
            </a>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
