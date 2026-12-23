import { MessageCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCatalogue } from '@/hooks/useCatalogue';
import { buildWhatsAppUrl } from '@/utils/whatsapp';

export function FloatingWhatsApp() {
  const { settings } = useCatalogue();
  const whatsappUrl = buildWhatsAppUrl({ whatsappNumber: settings.whatsappNumber });

  return (
    <motion.a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Enquire with Ruchi Creation on WhatsApp"
      initial={{ opacity: 0, scale: 0.85, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 1.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.96 }}
      className="fixed right-5 bottom-5 z-40 inline-flex items-center gap-2.5 rounded-full border border-[#D6AD62]/60 bg-[#541322] px-4 py-3 text-[#FFF9F0] shadow-[0_12px_32px_rgba(84,19,34,0.32)] transition-colors hover:bg-[#761B2D] sm:right-7 sm:bottom-7 sm:px-5"
    >
      <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-[#25D366] text-white">
        <MessageCircle className="h-3.5 w-3.5 fill-current" />
      </span>
      <span className="hidden text-xs font-medium tracking-[0.14em] uppercase sm:inline">
        WhatsApp Us
      </span>
    </motion.a>
  );
}
