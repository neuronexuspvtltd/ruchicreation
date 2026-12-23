import { CustomGiftSettings, SiteSettings } from '@/types';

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
    'Thoughtfully crafted bouquets, luxury hampers, festive creations, and personalized gifts to make every moment unforgettable.',
};

export const DEFAULT_CUSTOM_GIFT_SETTINGS: CustomGiftSettings = {
  isEnabled: true,
  heading: 'Your Imagination. Our Creation.',
  description:
    "Have a special gifting idea? Tell us what you have in mind, and we'll bring it to life. From personalized bouquets and beautiful hampers to completely unique creations, we customize gifts according to your occasion, preferences, and budget.",
  showcaseImages: [
    '/images/cat-custom.jpg',
    '/images/hero-bouquet.jpg',
    '/images/cat-money.jpg',
    '/images/cat-bride-groom.jpg',
  ],
  giftTypes: [
    'Custom Bouquets',
    'Personalized Gift Hampers',
    'Custom Chocolate Arrangements',
    'Money Bouquets',
    'Personalized Bride & Groom Gifts',
    'Birthday Surprise Gifts',
    'Anniversary Gifts',
    'Custom Festival Gifts',
    'Completely Unique Gift Ideas',
  ],
  whatsappMessage:
    'Hello Ruchi Creation! I would like to create a customized gift. I have an idea that I would love to discuss. Please help me with the customization options.',
};

export const BRAND_LOGO_PATH = '/logo.jpg';

export const CURRENCY_SYMBOL = '₹';

export const OCCASIONS = [
  {
    id: 'birthdays',
    title: 'Birthdays',
    subtitle: 'Sweet surprises crafted to brighten their special day.',
    image: '/images/occasion-birthday.jpg',
    link: '/collections/bouquets',
  },
  {
    id: 'anniversaries',
    title: 'Anniversaries',
    subtitle: 'Romantic keepsakes wrapped in burgundy velvet & gold.',
    image: '/images/occasion-anniversary.jpg',
    link: '/collections/gift-hampers-and-boxes',
  },
  {
    id: 'weddings',
    title: 'Weddings & Trousseau',
    subtitle: 'Heirloom-style bride & groom gift boxes, ring platters & packing.',
    image: '/images/occasion-wedding.jpg',
    link: '/collections/festive-and-occasion-gifts',
  },
  {
    id: 'festivals',
    title: 'Festivals',
    subtitle: 'Luminous hampers for Diwali, Rakhi, Ganpati, Holi & Sankranti.',
    image: '/images/occasion-festive.jpg',
    link: '/collections/festive-and-occasion-gifts',
  },
  {
    id: 'engagements',
    title: 'Engagements',
    subtitle: 'Celebrate new beginnings with ring platters & currency bouquets.',
    image: '/images/cat-money.jpg',
    link: '/collections/bouquets?category=money-bouquets',
  },
  {
    id: 'surprises',
    title: 'Surprise Celebrations',
    subtitle: 'Thoughtful "just because" gestures that leave lasting smiles.',
    image: '/images/cat-snack.jpg',
    link: '/collections/bouquets?category=snacks-bouquets',
  },
] as const;

export const WHY_CHOOSE_FEATURES = [
  {
    number: '01',
    title: 'Thoughtfully Designed',
    description:
      'Every bouquet, hamper, and festive thali is hand-arranged with creativity, balance, and deep care.',
  },
  {
    number: '02',
    title: 'Personalized Touch',
    description:
      'Custom colour palettes, favourite treats, names, photos, and heartfelt notes tailored to your occasion.',
  },
  {
    number: '03',
    title: 'Beautiful Presentation',
    description:
      'Layered satin ribbons, warm matte wraps, and signature champagne-gold finishes designed to delight.',
  },
  {
    number: '04',
    title: 'Made for Every Occasion',
    description:
      'From birthdays, weddings, and anniversaries to Ganpati, Diwali, Rakhi, and custom bulk return gifts.',
  },
] as const;
