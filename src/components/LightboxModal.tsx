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
      className="m-auto max-h-[94vh] max-w-[94vw] bg-transparent p-0 outline-none"
    >
      {current && activeIndex !== null && (
        <div className="relative flex flex-col items-center">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="absolute -top-2 right-0 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D6AD62]/50 bg-[#541322] text-[#FFF9F0] transition-colors hover:bg-[#761B2D]"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="relative mt-10 flex items-center justify-center">
            <button
              type="button"
              onClick={() => onNavigate((activeIndex - 1 + images.length) % images.length)}
              aria-label="Previous gallery image"
              className="mr-3 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D6AD62]/50 bg-[#541322]/90 text-[#FFF9F0] transition-colors hover:bg-[#761B2D]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <img
              src={current.src}
              alt={current.caption}
              className="max-h-[75vh] max-w-[74vw] border border-[#D6AD62]/40 object-contain shadow-2xl"
            />

            <button
              type="button"
              onClick={() => onNavigate((activeIndex + 1) % images.length)}
              aria-label="Next gallery image"
              className="ml-3 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#D6AD62]/50 bg-[#541322]/90 text-[#FFF9F0] transition-colors hover:bg-[#761B2D]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>

          <p className="mt-4 font-serif-editorial text-lg tracking-wide text-[#FFF9F0]">
            {current.caption}
          </p>
        </div>
      )}
    </dialog>
  );
}
