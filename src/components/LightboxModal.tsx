import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface LightboxImage {
  src: string;
  caption: string;
}

interface LightboxModalProps {
  images: LightboxImage[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export function LightboxModal({
  images,
  activeIndex,
  onClose,
  onNavigate,
}: LightboxModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activeIndex !== null) {
      if (!dialog.open) dialog.showModal();
      document.body.style.overflow = 'hidden';
    } else {
      if (dialog.open) dialog.close();
      document.body.style.overflow = '';
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (activeIndex === null) return;
      if (e.key === 'ArrowRight') onNavigate((activeIndex + 1) % images.length);
      if (e.key === 'ArrowLeft') onNavigate((activeIndex - 1 + images.length) % images.length);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [activeIndex, images.length, onNavigate]);

  const current = activeIndex !== null ? images[activeIndex] : null;

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-label="Gallery image viewer"
      className="m-auto max-h-[94vh] w-full max-w-[94vw] overflow-visible bg-transparent p-0 outline-none sm:w-auto"
    >
      {current && activeIndex !== null && (
        <div className="relative flex flex-col items-center px-1 sm:px-0">
          {/* Close button: cleanly aligned top-right above image on mobile, unchanged on desktop */}
          <div className="mb-3 flex w-full justify-end sm:mb-0">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close lightbox"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D6AD62]/50 bg-[#541322] text-[#FFF9F0] shadow-lg transition-colors hover:bg-[#761B2D] sm:absolute sm:-top-2 sm:right-0 sm:z-10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex w-full items-center justify-center sm:mt-10 sm:w-auto">
            {/* Desktop-only left arrow */}
            <button
              type="button"
              onClick={() => onNavigate((activeIndex - 1 + images.length) % images.length)}
              aria-label="Previous gallery image"
              className="mr-3 hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D6AD62]/50 bg-[#541322]/90 text-[#FFF9F0] transition-colors hover:bg-[#761B2D] sm:inline-flex"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <img
              src={current.src}
              alt={current.caption}
              className="max-h-[68vh] w-full border border-[#D6AD62]/40 object-contain shadow-2xl sm:max-h-[75vh] sm:w-auto sm:max-w-[74vw]"
            />

            {/* Desktop-only right arrow */}
            <button
              type="button"
              onClick={() => onNavigate((activeIndex + 1) % images.length)}
              aria-label="Next gallery image"
              className="ml-3 hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D6AD62]/50 bg-[#541322]/90 text-[#FFF9F0] transition-colors hover:bg-[#761B2D] sm:inline-flex"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <p className="mt-4 text-center font-serif-editorial text-lg tracking-wide text-[#FFF9F0]">
            {current.caption}
          </p>

          {/* Mobile-only centered navigation controls */}
          <div className="mt-4 flex items-center justify-center gap-5 sm:hidden">
            <button
              type="button"
              onClick={() => onNavigate((activeIndex - 1 + images.length) % images.length)}
              aria-label="Previous gallery image"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D6AD62]/60 bg-[#541322]/95 text-[#FFF9F0] shadow-md transition-colors active:bg-[#761B2D]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <span className="text-xs font-medium tracking-[0.2em] text-[#FFF9F0]/90">
              {String(activeIndex + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
            </span>

            <button
              type="button"
              onClick={() => onNavigate((activeIndex + 1) % images.length)}
              aria-label="Next gallery image"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D6AD62]/60 bg-[#541322]/95 text-[#FFF9F0] shadow-md transition-colors active:bg-[#761B2D]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
