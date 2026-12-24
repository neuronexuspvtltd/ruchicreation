import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Menu, MessageCircle, Sparkles, X } from 'lucide-react';
import { BRAND_LOGO_PATH } from '@/config/siteConfig';
import { useCatalogue } from '@/hooks/useCatalogue';
import { buildWhatsAppUrl } from '@/utils/whatsapp';
import { cn } from '@/utils/cn';

export function Navbar() {
  const { collections, settings, customGiftSettings } = useCatalogue();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  const activeCollections = collections.filter((c) => c.isActive !== false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setCollectionsOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCollectionsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (mobileOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const whatsappUrl = buildWhatsAppUrl({ whatsappNumber: settings.whatsappNumber });
  const isCollectionRoute =
    location.pathname.startsWith('/collection') ||
    location.pathname.startsWith('/collections') ||
    location.pathname.startsWith('/category');

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Slim Burgundy Announcement Bar (hidden on mobile) */}
      {settings.showAnnouncement && settings.announcementText && (
        <div className="hidden bg-[#541322] px-4 py-2 text-center text-[11px] font-medium tracking-[0.18em] text-[#FFF9F0] uppercase sm:text-xs md:block">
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
          <Link to="/" className="group flex shrink-0 items-center gap-3">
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
          <div className="hidden items-center gap-7 md:flex">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                cn(
                  'group relative py-1 text-[13px] font-medium tracking-[0.12em] uppercase transition-colors',
                  isActive ? 'text-[#761B2D]' : 'text-[#352329]/80 hover:text-[#761B2D]'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span>Home</span>
                  <span
                    className={cn(
                      'absolute -bottom-0.5 left-0 h-[1.5px] bg-[#D6AD62] transition-all duration-300',
                      isActive ? 'w-full' : 'w-0 group-hover:w-full'
                    )}
                  />
                </>
              )}
            </NavLink>

            {/* Collections Dropdown */}
            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={() => setCollectionsOpen(true)}
              onMouseLeave={() => setCollectionsOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCollectionsOpen((prev) => !prev)}
                aria-expanded={collectionsOpen}
                aria-haspopup="true"
                className={cn(
                  'group relative inline-flex items-center gap-1 py-1 text-[13px] font-medium tracking-[0.12em] uppercase transition-colors',
                  isCollectionRoute ? 'text-[#761B2D]' : 'text-[#352329]/80 hover:text-[#761B2D]'
                )}
              >
                <span>Collections</span>
                <ChevronDown
                  className={cn(
                    'h-3.5 w-3.5 transition-transform duration-200',
                    collectionsOpen && 'rotate-180'
                  )}
                />
                <span
                  className={cn(
                    'absolute -bottom-0.5 left-0 h-[1.5px] bg-[#D6AD62] transition-all duration-300',
                    isCollectionRoute ? 'w-full' : 'w-0 group-hover:w-full'
                  )}
                />
              </button>

              <AnimatePresence>
                {collectionsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.2 }}
                    className="absolute top-full left-0 z-50 mt-2 w-72 border border-[#D6AD62]/40 bg-[#FFF9F0] p-2 shadow-[0_18px_45px_rgba(84,19,34,0.12)]"
                  >
                    <Link
                      to="/collection"
                      className="block border-b border-[#D6AD62]/20 px-4 py-3 text-xs font-semibold tracking-[0.16em] text-[#761B2D] uppercase transition-colors hover:bg-[#F4EBDD]"
                    >
                      All Collections & Gifts
                    </Link>
                    <div className="py-1">
                      {activeCollections.map((col) => (
                        <Link
                          key={col.id}
                          to={`/category/${col.slug}`}
                          className="group flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-[#F4EBDD]"
                        >
                          <img
                            src={col.coverImage}
                            alt=""
                            className="h-10 w-10 shrink-0 object-cover border border-[#D6AD62]/30"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-display text-sm font-medium text-[#541322] group-hover:text-[#761B2D]">
                              {col.name}
                            </p>
                            <p className="truncate text-[11px] text-[#6A5158]">Browse varieties</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {customGiftSettings.isEnabled && (
              <NavLink
                to="/custom-gifts"
                className={({ isActive }) =>
                  cn(
                    'group relative py-1 text-[13px] font-medium tracking-[0.12em] uppercase transition-colors',
                    isActive ? 'text-[#761B2D]' : 'text-[#352329]/80 hover:text-[#761B2D]'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span>Custom Gifts</span>
                    <span
                      className={cn(
                        'absolute -bottom-0.5 left-0 h-[1.5px] bg-[#D6AD62] transition-all duration-300',
                        isActive ? 'w-full' : 'w-0 group-hover:w-full'
                      )}
                    />
                  </>
                )}
              </NavLink>
            )}

            <NavLink
              to="/about"
              className={({ isActive }) =>
                cn(
                  'group relative py-1 text-[13px] font-medium tracking-[0.12em] uppercase transition-colors',
                  isActive ? 'text-[#761B2D]' : 'text-[#352329]/80 hover:text-[#761B2D]'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span>About</span>
                  <span
                    className={cn(
                      'absolute -bottom-0.5 left-0 h-[1.5px] bg-[#D6AD62] transition-all duration-300',
                      isActive ? 'w-full' : 'w-0 group-hover:w-full'
                    )}
                  />
                </>
              )}
            </NavLink>

            <NavLink
              to="/contact"
              className={({ isActive }) =>
                cn(
                  'group relative py-1 text-[13px] font-medium tracking-[0.12em] uppercase transition-colors',
                  isActive ? 'text-[#761B2D]' : 'text-[#352329]/80 hover:text-[#761B2D]'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span>Contact</span>
                  <span
                    className={cn(
                      'absolute -bottom-0.5 left-0 h-[1.5px] bg-[#D6AD62] transition-all duration-300',
                      isActive ? 'w-full' : 'w-0 group-hover:w-full'
                    )}
                  />
                </>
              )}
            </NavLink>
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
              className="fixed top-0 right-0 bottom-0 z-[60] flex w-[84vw] max-w-sm flex-col overflow-y-auto bg-[#FFF9F0] px-6 py-6 shadow-2xl md:hidden"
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

              <div className="mt-6 flex flex-col gap-1">
                <NavLink
                  to="/"
                  end
                  className="border-b border-[#F4EBDD] py-3.5 font-display text-xl text-[#352329]"
                >
                  Home
                </NavLink>
                <NavLink
                  to="/collection"
                  className="border-b border-[#F4EBDD] py-3.5 font-display text-xl text-[#761B2D]"
                >
                  All Collections
                </NavLink>
                <div className="border-b border-[#F4EBDD] py-2 pl-4 space-y-1.5">
                  {activeCollections.map((col) => (
                    <Link
                      key={col.id}
                      to={`/category/${col.slug}`}
                      className="block py-1 text-sm text-[#6A5158] hover:text-[#761B2D]"
                    >
                      {col.name}
                    </Link>
                  ))}
                </div>
                {customGiftSettings.isEnabled && (
                  <NavLink
                    to="/custom-gifts"
                    className="border-b border-[#F4EBDD] py-3.5 font-display text-xl text-[#352329]"
                  >
                    Custom Gifts
                  </NavLink>
                )}
                <NavLink
                  to="/about"
                  className="border-b border-[#F4EBDD] py-3.5 font-display text-xl text-[#352329]"
                >
                  About Us
                </NavLink>
                <NavLink
                  to="/contact"
                  className="border-b border-[#F4EBDD] py-3.5 font-display text-xl text-[#352329]"
                >
                  Contact
                </NavLink>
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
