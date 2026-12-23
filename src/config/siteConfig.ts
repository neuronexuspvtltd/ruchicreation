import { SiteSettings } from '@/types';

/**
 * Central brand & contact configuration.
 * Values here act as defaults when Firestore `/settings/site` is not yet set.
 * Update via Admin Dashboard -> Settings, or via environment variables.
 */
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'Ruchi Creation',
  tagline: 'Gifting Moments',
  announcementText: 'Making Every Celebration Extra Special',
  showAnnouncement: true,
  whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER as string) || '919999999999',
  instagramUrl: (import.meta.env.VITE_INSTAGRAM_URL as string) || 'https://instagram.com/ruchicreation',
  businessEmail: (import.meta.env.VITE_BUSINESS_EMAIL as string) || 'hello@ruchicreation.in',
  businessAddress: 'Personalized Gifting Studio · India',
  businessHours: 'Mon – Sun · 10:00 AM – 8:00 PM IST',
  showTestimonials: true,
  heroHeading: 'Every Gift Tells a Beautiful Story.',
  heroSubheading:
    'Thoughtfully crafted bouquets and personalized gifts to make every moment unforgettable.',
};

export const BRAND_LOGO_PATH = '/logo.jpg';

export const CURRENCY_SYMBOL = '₹';

export const OCCASIONS = [
  {
    id: 'birthdays',
    title: 'Birthdays',
    subtitle: 'Sweet surprises crafted to brighten their special day.',
    image: '/images/occasion-birthday.jpg',
    query: 'Birthday Gifts',
  },
  {
    id: 'anniversaries',
    title: 'Anniversaries',
    subtitle: 'Romantic keepsakes wrapped in burgundy velvet & gold.',
    image: '/images/occasion-anniversary.jpg',
    query: 'Anniversary Gifts',
  },
  {
    id: 'weddings',
    title: 'Weddings & Trousseau',
    subtitle: 'Heirloom-style bride & groom gift boxes made to treasure.',
    image: '/images/occasion-wedding.jpg',
    query: 'Bride & Groom Gift Boxes',
  },
  {
    id: 'festivals',
    title: 'Festivals',
    subtitle: 'Warm, luminous hampers for Diwali, Rakhi & family gatherings.',
    image: '/images/occasion-festive.jpg',
    query: 'Special Occasion Gifts',
  },
  {
    id: 'engagements',
    title: 'Engagements',
    subtitle: 'Celebrate new beginnings with timeless floral & chocolate art.',
    image: '/images/cat-money.jpg',
    query: 'Money Bouquets',
  },
  {
    id: 'surprises',
    title: 'Surprise Celebrations',
    subtitle: 'Thoughtful "just because" gestures that leave lasting smiles.',
    image: '/images/cat-snack.jpg',
    query: 'Snack Bouquets',
  },
] as const;

export const WHY_CHOOSE_FEATURES = [
  {
    number: '01',
    title: 'Thoughtfully Designed',
    description:
      'Every bouquet and gift box is hand-arranged with creativity, balance, and deep care for the person receiving it.',
  },
  {
    number: '02',
    title: 'Personalized Touch',
    description:
      'Custom colour palettes, favourite treats, names, and heartfelt notes tailored uniquely to your celebration.',
  },
  {
    number: '03',
    title: 'Beautiful Presentation',
    description:
      'Layered satin ribbons, warm matte wraps, and signature champagne-gold finishes designed to delight on first sight.',
  },
  {
    number: '04',
    title: 'Made for Every Occasion',
    description:
      'From intimate birthdays and anniversaries to grand weddings and festive hampers, crafted to make memories last.',
  },
] as const;
