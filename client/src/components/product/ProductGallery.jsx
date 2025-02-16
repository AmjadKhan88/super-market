import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react';
import { cn } from '@/utils/cn';

export default function ProductGallery({ images = [], title }) {
  const [active, setActive] = useState(0);
  const safeImages = images.filter(Boolean);

  useEffect(() => {
    setActive(0);
  }, [title]);

  if (!safeImages.length) {
    return (
      <div className="flex aspect-[4/5] w-full items-center justify-center rounded-3xl bg-paper-100 text-ink-muted/40">
        <ShoppingBag className="h-12 w-12" strokeWidth={1.2} />
      </div>
    );
  }

  const previous = () => setActive((index) => (index - 1 + safeImages.length) % safeImages.length);
  const next = () => setActive((index) => (index + 1) % safeImages.length);

  return (
    <div>
      <div className="group relative overflow-hidden rounded-3xl bg-paper-100">
        <div className="aspect-[4/5] w-full">
          <img
            key={safeImages[active]}
            src={safeImages[active]}
            alt={`${title} — view ${active + 1}`}
            className="h-full w-full animate-fade-in object-cover"
          />
        </div>

        {safeImages.length > 1 ? (
          <>
            <button
              type="button"
              onClick={previous}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 shadow-card backdrop-blur transition group-hover:opacity-100 focus:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next image"
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink opacity-0 shadow-card backdrop-blur transition group-hover:opacity-100 focus:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        ) : null}
      </div>

      {safeImages.length > 1 ? (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-1 no-scrollbar">
          {safeImages.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`View image ${index + 1}`}
              aria-current={active === index}
              className={cn(
                'h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 bg-paper-100 transition sm:h-24 sm:w-20',
                active === index ? 'border-ink' : 'border-transparent opacity-70 hover:opacity-100'
              )}
            >
              <img src={image} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
