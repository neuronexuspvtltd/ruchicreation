import { Link } from 'react-router-dom';
import { Instagram, Lock, Mail, MessageCircle } from 'lucide-react';
import { BRAND_LOGO_PATH } from '@/config/siteConfig';
import { useCatalogue } from '@/hooks/useCatalogue';
import { buildWhatsAppUrl } from '@/utils/whatsapp';

export function Footer() {
  const { collections, settings, customGiftSettings } = useCatalogue();
  const whatsappUrl = buildWhatsAppUrl({ whatsappNumber: settings.whatsappNumber });
  const activeCollections = collections.filter((c) => c.isActive !== false);

  return (
    <footer className="relative overflow-hidden bg-[#541322] text-[#FFF9F0]">
      <div className="gold-rule" />

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-3.5">
              <img
                src={BRAND_LOGO_PATH}
                alt="Ruchi Creation Logo"
                className="h-16 w-16 rounded-full bg-white object-cover ring-2 ring-[#D6AD62]/70"
              />
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-wide text-[#FFF9F0]">
                  {settings.brandName}
                </h2>
                <p className="mt-0.5 text-[11px] tracking-[0.28em] text-[#E8CC91] uppercase">
                  {settings.tagline}
                </p>
              </div>
            </Link>
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-[#FFF9F0]/75">
              Crafting bespoke bouquets, gift hampers, festive arrangements, and personalized
              creations designed to make every celebration deeply memorable.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Ruchi Creation"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#D6AD62]/40 text-[#E8CC91] transition-colors hover:border-[#D6AD62] hover:bg-[#D6AD62] hover:text-[#541322]"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Ruchi Creation Instagram"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#D6AD62]/40 text-[#E8CC91] transition-colors hover:border-[#D6AD62] hover:bg-[#D6AD62] hover:text-[#541322]"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${settings.businessEmail}`}
                aria-label="Email Ruchi Creation"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#D6AD62]/40 text-[#E8CC91] transition-colors hover:border-[#D6AD62] hover:bg-[#D6AD62] hover:text-[#541322]"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-medium tracking-[0.22em] text-[#E8CC91] uppercase">
              Explore
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#FFF9F0]/75">
              <li>
                <Link to="/" className="transition-colors hover:text-[#E8CC91]">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/collection" className="transition-colors hover:text-[#E8CC91]">
                  All Gifts
                </Link>
              </li>
              {customGiftSettings.isEnabled && (
                <li>
                  <Link to="/custom-gifts" className="transition-colors hover:text-[#E8CC91]">
                    Custom Gifts
                  </Link>
                </li>
              )}
              <li>
                <Link to="/about" className="transition-colors hover:text-[#E8CC91]">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition-colors hover:text-[#E8CC91]">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Main Collections Column */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-medium tracking-[0.22em] text-[#E8CC91] uppercase">
              Main Collections
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#FFF9F0]/75">
              {activeCollections.map((col) => (
                <li key={col.id}>
                  <Link
                    to={`/collections/${col.slug}`}
                    className="transition-colors hover:text-[#E8CC91]"
                  >
                    {col.name}
                  </Link>
                </li>
              ))}
              {customGiftSettings.isEnabled && (
                <li>
                  <Link
                    to="/custom-gifts"
                    className="text-[#E8CC91]/90 transition-colors hover:text-[#E8CC91]"
                  >
                    Personalized Creations →
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Contact Column */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-medium tracking-[0.22em] text-[#E8CC91] uppercase">
              Get in Touch
            </h3>
            <div className="mt-5 space-y-3 text-sm text-[#FFF9F0]/75">
              <p>{settings.businessAddress}</p>
              <p className="text-xs text-[#FFF9F0]/55">{settings.businessHours}</p>
              <p>
                <a
                  href={`mailto:${settings.businessEmail}`}
                  className="transition-colors hover:text-[#E8CC91]"
                >
                  {settings.businessEmail}
                </a>
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 border border-[#D6AD62] px-5 py-2.5 text-xs font-medium tracking-[0.16em] text-[#E8CC91] uppercase transition-colors hover:bg-[#D6AD62] hover:text-[#541322]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#D6AD62]/20 pt-8 text-xs text-[#FFF9F0]/55 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.brandName}. All rights reserved. Crafted with
            love.
          </p>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-[#FFF9F0]/45 transition-colors hover:text-[#E8CC91]"
          >
            <Lock className="h-3 w-3" />
            Admin Console
          </Link>
        </div>
      </div>
    </footer>
  );
}
