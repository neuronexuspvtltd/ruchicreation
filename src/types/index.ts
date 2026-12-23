export type PricingType = 'fixed' | 'starting_from' | 'enquiry' | 'custom';

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string;
  coverImage: string;
  displayOrder: number;
  isActive: boolean;
}

export interface Category {
  id: string;
  collectionId: string;
  name: string;
  slug: string;
  description: string;
  /** Maintained alongside coverImage for backward compatibility with existing data */
  imageUrl: string;
  coverImage?: string;
  displayOrder: number;
  isActive?: boolean;
  featured?: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  collectionId: string;
  categoryId: string;
  categoryName: string;
  description: string;
  shortDescription?: string;
  pricingType?: PricingType;
  price?: number | null;
  startingPrice?: number | null;
  isCustomizable?: boolean;
  images: string[];
  primaryImage: string;
  available: boolean;
  featured: boolean;
  displayOrder: number;
  tags?: string[];
  isDemo?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CustomGiftSettings {
  isEnabled: boolean;
  heading: string;
  description: string;
  showcaseImages: string[];
  giftTypes: string[];
  whatsappMessage: string;
}

export interface CustomEnquiry {
  id: string;
  customerName: string;
  occasion: string;
  giftType: string;
  budgetRange: string;
  description: string;
  referenceImageUrl?: string;
  createdAt: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  announcementText: string;
  showAnnouncement: boolean;
  whatsappNumber: string;
  instagramUrl: string;
  businessEmail: string;
  businessAddress: string;
  businessHours: string;
  showTestimonials: boolean;
  heroHeading: string;
  heroSubheading: string;
}

export interface Testimonial {
  id: string;
  name: string;
  occasion: string;
  quote: string;
  isDemo?: boolean;
}

export type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'name-asc';
