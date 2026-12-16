import { ArrowUpRight } from 'lucide-react';
import { GalleryItem } from '../data/dlleData';
import { EditorialImage } from './EditorialImage';

interface MomentsShowcaseStripProps {
  items: GalleryItem[];
  onOpenPhoto: (items: GalleryItem[], index: number) => void;
  onExploreGallery: () => void;
}

/**
 * Curated horizontal photo strip showcasing real campus & community moments.
 * Every frame opens straight into the full-screen lightbox.
 */
export function MomentsShowcaseStrip({
  items,
  onOpenPhoto,
  onExploreGallery,
}: MomentsShowcaseStripProps) {
  if (items.length === 0) return null;

  const curated = items.slice(0, 10);

  return (
    <section
      aria-label="DLLE moments across Mumbai"
      className="border-y border-[#D4AF60]/25 heritage-gallery-dark text-[#FBF9F5] py-10 sm:py-12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#E2C174]">
              Life at DLLE Hinduja · Visual Chronicle
            </p>
            <h2 className="mt-1.5 font-serif text-xl sm:text-2xl font-semibold text-[#FBF9F5]">
              Moments From Beaches, Stages &amp; Classrooms Across Mumbai
            </h2>
          </div>

          <button
            type="button"
            onClick={onExploreGallery}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#D4AF60]/40 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-[#FBF9F5] hover:border-[#E2C174] hover:bg-white/[0.10] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Explore All {items.length} Photos</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#E2C174]" aria-hidden="true" />
          </button>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory">
          {curated.map((photo, idx) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => onOpenPhoto(curated, idx)}
              aria-label={`View full photograph: ${photo.title}`}
              className="group relative w-[260px] sm:w-[300px] shrink-0 snap-start text-left overflow-hidden rounded-lg border border-white/15 bg-[#0F1E36] hover:border-[#D4AF60]/70 transition-colors duration-150 cursor-pointer"
            >
              <div className="relative overflow-hidden bg-[#071122]">
                <EditorialImage
                  src={photo.image}
                  alt={photo.title}
                  title={photo.title}
                  priority={idx < 4}
                  className="aspect-[16/10] w-full"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060D1A]/85 via-[#060D1A]/20 to-transparent"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#E2C174] tabular-nums">
                    {photo.category} · {photo.date}
                  </p>
                  <p className="mt-0.5 truncate font-serif text-sm font-semibold text-[#FBF9F5]">
                    {photo.title}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
