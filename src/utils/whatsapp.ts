import { CURRENCY_SYMBOL } from '@/config/siteConfig';

/**
 * Clean WhatsApp phone number to digits only for wa.me links.
 */
export function sanitizeWhatsAppNumber(raw: string): string {
  return raw.replace(/[^\d]/g, '') || '919999999999';
}

export interface WhatsAppEnquiryOptions {
  whatsappNumber: string;
  productName?: string;
  categoryName?: string;
  productUrl?: string;
  customMessage?: string;
}

/**
 * Generates an official WhatsApp click-to-chat URL:
 * https://wa.me/WHATSAPP_NUMBER?text=ENCODED_MESSAGE
 */
export function buildWhatsAppUrl({
  whatsappNumber,
  productName,
  categoryName,
  productUrl,
  customMessage,
}: WhatsAppEnquiryOptions): string {
  const number = sanitizeWhatsAppNumber(whatsappNumber);

  let message = customMessage;
  if (!message) {
    if (productName) {
      const parts = [
        `Hello Ruchi Creation! I am interested in your "${productName}"${categoryName ? ` (${categoryName})` : ''}.`,
        'Please share more details, customization options, and availability.',
      ];
      if (productUrl) {
        parts.push(`\nProduct link: ${productUrl}`);
      }
      message = parts.join(' ');
    } else {
      message =
        'Hello Ruchi Creation! I would love to enquire about a customized gift or bouquet for an upcoming occasion. Please share more details.';
    }
  }

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function formatPrice(price?: number | null): string | null {
  if (price === undefined || price === null || Number.isNaN(price) || price <= 0) {
    return null;
  }
  return `${CURRENCY_SYMBOL}${price.toLocaleString('en-IN')}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
