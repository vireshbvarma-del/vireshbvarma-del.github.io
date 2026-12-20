import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { GalleryItem } from '../data/dlleData';
import { EditorialImage } from './EditorialImage';
import { CinemaPhotoCard } from './PhotoMotionFrame';

interface MomentsShowcaseStripProps {
  items: GalleryItem[];
  onOpenPhoto: (items: GalleryItem[], index: number) => void;
  onExploreGallery: () => void;
}

/**
 * Curated horizontal photo filmstrip with live smooth auto-glide (pauses on hover),
 * desktop scroll arrows, soft fade edges, 3D tilt, and shutter-wipe photo reveals.
 */
export function MomentsShowcaseStrip({
  items,
  onOpenPhoto,
  onExploreGallery,
}: MomentsShowcaseStripProps) {
  const railRef = useRef<HTMLDivElement | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [autoPlay, setAutoPlay] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  const curated = items.slice(0, 10);

  const syncScrollBounds = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    syncScrollBounds();
    window.addEventListener('resize', syncScrollBounds, { passive: true });
    return () => window.removeEventListener('resize', syncScrollBounds);
  }, [syncScrollBounds, curated.length]);

  // Smooth step-based auto-glide that wraps cleanly back to the start
  useEffect(() => {
    if (!autoPlay || isHovered || curated.length <= 2) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      const el = railRef.current;
      if (!el) return;
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 12;
      if (atEnd) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: 320, behavior: 'smooth' });
      }
    }, 3200);

    return () => window.clearInterval(timer);
  }, [autoPlay, isHovered, curated.length]);

  const scrollRail = (direction: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    const distance = Math.max(300, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  if (items.length === 0) return null;

  return (
    <section
      aria-label="DLLE moments across Mumbai"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative overflow-hidden border-y border-[#D4AF60]/25 heritage-gallery-dark text-[#FBF9F5] py-11 sm:py-14"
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

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAutoPlay((prev) => !prev)}
              aria-label={autoPlay ? 'Pause photo strip auto-scroll' : 'Play photo strip auto-scroll'}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#D4AF60]/35 bg-white/[0.06] px-2.5 text-[11px] font-mono text-[#E2C174] hover:border-[#E2C174] hover:bg-white/[0.12] transition-all cursor-pointer"
            >
              {autoPlay ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Auto</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Paused</span>
                </>
              )}
            </button>

            <div className="hidden md:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollRail(-1)}
                disabled={!canPrev}
                aria-label="Scroll moments left"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-[#D4AF60]/35 bg-white/[0.06] text-[#E2C174] hover:border-[#E2C174] hover:bg-white/[0.12] disabled:opacity-35 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollRail(1)}
                disabled={!canNext}
                aria-label="Scroll moments right"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-[#D4AF60]/35 bg-white/[0.06] text-[#E2C174] hover:border-[#E2C174] hover:bg-white/[0.12] disabled:opacity-35 disabled:cursor-not-allowed transition-all cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={onExploreGallery}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#D4AF60]/40 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-[#FBF9F5] hover:border-[#E2C174] hover:bg-white/[0.10] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore All {items.length} Photos</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#E2C174]" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="relative">
          {/* Soft Desktop Edge Fade Masks */}
          <div
            aria-hidden="true"
            className={`pointer-events-none hidden md:block absolute inset-y-0 left-0 z-20 w-14 bg-gradient-to-r from-[#0B1526] to-transparent transition-opacity duration-200 ${
              canPrev ? 'opacity-100' : 'opacity-0'
            }`}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none hidden md:block absolute inset-y-0 right-0 z-20 w-14 bg-gradient-to-l from-[#0B1526] to-transparent transition-opacity duration-200 ${
              canNext ? 'opacity-100' : 'opacity-0'
            }`}
          />

          <div
            ref={railRef}
            onScroll={syncScrollBounds}
            className="flex gap-5 overflow-x-auto py-2 px-1 snap-x snap-mandatory scroll-smooth no-scrollbar"
          >
            {curated.map((photo, idx) => (
              <CinemaPhotoCard
                key={photo.id}
                index={idx}
                as="div"
                tiltStrength={8}
                className="w-[268px] sm:w-[316px] shrink-0 snap-start"
              >
                <button
                  type="button"
                  onClick={() => onOpenPhoto(curated, idx)}
                  aria-label={`View full photograph: ${photo.title}`}
                  className="group relative block w-full text-left overflow-hidden rounded-2xl border border-white/18 bg-[#0F1E36] shadow-[0_16px_36px_-14px_rgba(0,0,0,0.75)] hover:border-[#D4AF60]/90 transition-colors duration-300 cursor-pointer"
                >
                  <div className="relative overflow-hidden bg-[#071122]">
                    <EditorialImage
                      src={photo.image}
                      alt={photo.title}
                      title={photo.title}
                      priority={idx < 4}
                      className="aspect-[16/10] w-full"
                      imgClassName="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.12] group-hover:rotate-[0.6deg]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060D1A]/90 via-[#060D1A]/20 to-transparent"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3 top-3 rounded-md border border-[#D4AF60]/45 bg-[#071122]/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#E2C174] tabular-nums transition-transform duration-300 group-hover:scale-110"
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3.5 transition-transform duration-300 ease-out group-hover:-translate-y-1">
                      <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#E2C174] tabular-nums">
                        {photo.category} · {photo.date}
                      </p>
                      <p className="mt-0.5 truncate font-serif text-sm sm:text-[15px] font-semibold text-[#FBF9F5] group-hover:text-[#F6E2A8] transition-colors">
                        {photo.title}
                      </p>
                    </div>
                  </div>
                </button>
              </CinemaPhotoCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
