import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, MessageCircle, Sparkles, X } from 'lucide-react';
import { BRAND_LOGO_PATH } from '@/config/siteConfig';
import { useCatalogue } from '@/hooks/useCatalogue';
import { buildWhatsAppUrl } from '@/utils/whatsapp';
import { cn } from '@/utils/cn';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Our Collection', to: '/collection' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function Navbar() {
  const { settings } = useCatalogue();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const whatsappUrl = buildWhatsAppUrl({ whatsappNumber: settings.whatsappNumber });

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Slim Burgundy Announcement Bar */}
      {settings.showAnnouncement && settings.announcementText && (
        <div className="bg-[#541322] px-4 py-2 text-center text-[11px] font-medium tracking-[0.18em] text-[#FFF9F0] uppercase sm:text-xs">
          <span className="inline-flex items-center gap-2">
            <Sparkles className="h-3 w-3 text-[#E8CC91]" aria-hidden="true" />
            <span>{settings.announcementText}</span>
            <Sparkles className="h-3 w-3 text-[#E8CC91]" aria-hidden="true" />
          </span>
        </div>
      )}

      {/* Primary Sticky Navigation */}
      <nav
        aria-label="Primary navigation"
        className={cn(
          'w-full border-b transition-all duration-300',
          scrolled
            ? 'border-[#D6AD62]/30 bg-[#FFF9F0]/95 shadow-[0_8px_30px_rgba(84,19,34,0.06)] backdrop-blur-md'
            : 'border-[#D6AD62]/20 bg-[#FFF9F0]/90 backdrop-blur-sm'
        )}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand Logo */}
          <Link
            to="/"
            className="group flex shrink-0 items-center gap-3 focus-visible:outline-[#D6AD62]"
          >
            <img
              src={BRAND_LOGO_PATH}
              alt="Ruchi Creation — Gifting Moments"
              className="h-12 w-12 rounded-full object-cover ring-1 ring-[#D6AD62]/60 transition-transform duration-500 group-hover:scale-105 sm:h-14 sm:w-14"
            />
            <div className="flex flex-col leading-none">
              <span className="font-display text-lg font-semibold tracking-[0.04em] text-[#541322] sm:text-xl">
                {settings.brandName}
              </span>
              <span className="mt-1 text-[10px] font-medium tracking-[0.26em] text-[#761B2D]/80 uppercase">
                {settings.tagline}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden items-center gap-8 md:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'group relative py-1 text-[13px] font-medium tracking-[0.12em] uppercase transition-colors',
                    isActive ? 'text-[#761B2D]' : 'text-[#352329]/80 hover:text-[#761B2D]'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    <span
                      className={cn(
                        'absolute -bottom-0.5 left-0 h-[1.5px] bg-[#D6AD62] transition-all duration-300',
                        isActive ? 'w-full' : 'w-0 group-hover:w-full'
                      )}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </div>

          {/* Desktop CTA */}
          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/collection"
              className="inline-flex items-center justify-center border border-[#761B2D] bg-[#761B2D] px-6 py-2.5 text-xs font-medium tracking-[0.16em] text-[#FFF9F0] uppercase transition-all duration-300 hover:border-[#541322] hover:bg-[#541322]"
            >
              Explore Gifts
            </Link>
          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 items-center justify-center border border-[#D6AD62]/40 text-[#541322] transition-colors hover:bg-[#F4EBDD] md:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-[#352329]/60 backdrop-blur-xs md:hidden"
              aria-hidden="true"
            />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Mobile menu"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 right-0 bottom-0 z-[60] flex w-[84vw] max-w-sm flex-col bg-[#FFF9F0] px-6 py-6 shadow-2xl md:hidden"
            >
              <div className="flex items-center justify-between border-b border-[#D6AD62]/30 pb-5">
                <div className="flex items-center gap-3">
                  <img
                    src={BRAND_LOGO_PATH}
                    alt="Ruchi Creation"
                    className="h-11 w-11 rounded-full object-cover ring-1 ring-[#D6AD62]/60"
                  />
                  <div>
                    <p className="font-display text-base font-semibold text-[#541322]">
                      {settings.brandName}
                    </p>
                    <p className="text-[10px] tracking-[0.22em] text-[#761B2D]/75 uppercase">
                      {settings.tagline}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-10 w-10 items-center justify-center text-[#541322] hover:bg-[#F4EBDD]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-8 flex flex-col gap-1">
                {NAV_ITEMS.map((item, idx) => (
                  <motion.div
                    key={item.to}
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.08 + idx * 0.05 }}
                  >
                    <NavLink
                      to={item.to}
                      end={item.to === '/'}
                      className={({ isActive }) =>
                        cn(
                          'block border-b border-[#F4EBDD] py-4 font-display text-2xl transition-colors',
                          isActive ? 'text-[#761B2D]' : 'text-[#352329]'
                        )
                      }
                    >
                      {item.label}
                    </NavLink>
                  </motion.div>
                ))}
              </div>

              <div className="mt-auto space-y-3 pt-8">
                <Link
                  to="/collection"
                  className="flex w-full items-center justify-center bg-[#761B2D] px-6 py-3.5 text-xs font-medium tracking-[0.18em] text-[#FFF9F0] uppercase"
                >
                  Explore Gifts
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 border border-[#D6AD62] bg-white px-6 py-3.5 text-xs font-medium tracking-[0.16em] text-[#541322] uppercase"
                >
                  <MessageCircle className="h-4 w-4 text-[#25D366]" />
                  Enquire on WhatsApp
                </a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
