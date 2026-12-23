export interface Product {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  description: string;
  shortDescription?: string;
  price?: number | null;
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

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  displayOrder: number;
  featured?: boolean;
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
