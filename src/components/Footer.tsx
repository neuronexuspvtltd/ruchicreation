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

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid grid-cols-2 gap-x-6 gap-y-7 md:grid-cols-2 lg:grid-cols-12 lg:gap-12">
          {/* Brand Column */}
          <div className="col-span-2 lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-3 sm:gap-3.5">
              <img
                src={BRAND_LOGO_PATH}
                alt="Ruchi Creation Logo"
                className="h-12 w-12 rounded-full bg-white object-cover ring-2 ring-[#D6AD62]/70 sm:h-16 sm:w-16"
              />
              <div>
                <h2 className="font-display text-xl font-semibold tracking-wide text-[#FFF9F0] sm:text-2xl">
                  {settings.brandName}
                </h2>
                <p className="mt-0.5 text-[10px] tracking-[0.26em] text-[#E8CC91] uppercase sm:text-[11px] sm:tracking-[0.28em]">
                  {settings.tagline}
                </p>
              </div>
            </Link>
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-[#FFF9F0]/75 sm:mt-6 sm:text-sm">
              Crafting bespoke bouquets, gift hampers, festive arrangements, and personalized
              creations designed to make every celebration deeply memorable.
            </p>
            <div className="mt-4 flex items-center gap-2.5 sm:mt-6 sm:gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Ruchi Creation"
                className="inline-flex h-9 w-9 items-center justify-center border border-[#D6AD62]/40 text-[#E8CC91] transition-colors hover:border-[#D6AD62] hover:bg-[#D6AD62] hover:text-[#541322] sm:h-10 sm:w-10"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Ruchi Creation Instagram"
                className="inline-flex h-9 w-9 items-center justify-center border border-[#D6AD62]/40 text-[#E8CC91] transition-colors hover:border-[#D6AD62] hover:bg-[#D6AD62] hover:text-[#541322] sm:h-10 sm:w-10"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${settings.businessEmail}`}
                aria-label="Email Ruchi Creation"
                className="inline-flex h-9 w-9 items-center justify-center border border-[#D6AD62]/40 text-[#E8CC91] transition-colors hover:border-[#D6AD62] hover:bg-[#D6AD62] hover:text-[#541322] sm:h-10 sm:w-10"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="col-span-1 lg:col-span-2">
            <h3 className="text-[11px] font-medium tracking-[0.22em] text-[#E8CC91] uppercase sm:text-xs">
              Explore
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#FFF9F0]/75 sm:mt-5 sm:space-y-3 sm:text-sm">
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
          <div className="col-span-1 lg:col-span-3">
            <h3 className="text-[11px] font-medium tracking-[0.22em] text-[#E8CC91] uppercase sm:text-xs">
              Collections
            </h3>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#FFF9F0]/75 sm:mt-5 sm:space-y-3 sm:text-sm">
              {activeCollections.map((col) => (
                <li key={col.id}>
                  <Link
                    to={`/category/${col.slug}`}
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
          <div className="col-span-2 lg:col-span-3">
            <h3 className="text-[11px] font-medium tracking-[0.22em] text-[#E8CC91] uppercase sm:text-xs">
              Get in Touch
            </h3>
            <div className="mt-2.5 space-y-1.5 text-xs text-[#FFF9F0]/75 sm:mt-5 sm:space-y-3 sm:text-sm">
              <p>{settings.businessAddress}</p>
              <p className="text-[11px] text-[#FFF9F0]/55 sm:text-xs">{settings.businessHours}</p>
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
                className="mt-3 inline-flex items-center gap-2 border border-[#D6AD62] px-4 py-2 text-[11px] font-medium tracking-[0.16em] text-[#E8CC91] uppercase transition-colors hover:bg-[#D6AD62] hover:text-[#541322] sm:mt-4 sm:px-5 sm:py-2.5 sm:text-xs"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-8 flex flex-col items-center justify-between gap-2.5 border-t border-[#D6AD62]/20 pt-5 text-center text-[11px] text-[#FFF9F0]/55 sm:mt-14 sm:flex-row sm:gap-4 sm:pt-8 sm:text-left sm:text-xs">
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
