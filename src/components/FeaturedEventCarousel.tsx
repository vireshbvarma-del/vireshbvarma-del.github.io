import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Calendar, Check, ChevronLeft, ChevronRight, MapPin, Share2 } from 'lucide-react';
import { EventItem } from '../data/dlleData';
import { EventThemeMode } from '../lib/dlleStore';
import { EditorialImage } from './EditorialImage';

interface FeaturedEventCarouselProps {
  events: EventItem[];
  themeMode: EventThemeMode;
  onSelectEvent: (event: EventItem) => void;
  onShareEvent?: (event: EventItem) => void;
  sharedEventId?: string | null;
}

export function FeaturedEventCarousel({
  events,
  themeMode,
  onSelectEvent,
  onShareEvent,
  sharedEventId,
}: FeaturedEventCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const slideCount = events.length;
  const safeIndex = slideCount > 0 ? activeIndex % slideCount : 0;

  useEffect(() => {
    setActiveIndex(0);
  }, [slideCount]);

  useEffect(() => {
    if (slideCount <= 1 || paused) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, 6500);

    return () => window.clearInterval(timer);
  }, [slideCount, paused]);

  if (slideCount === 0) return null;

  const current = events[safeIndex];
  const isShared = sharedEventId === current.id;

  const goPrev = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
  };
  const goNext = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % slideCount);
  };

  const borderAccent =
    themeMode === 'convocation'
      ? 'border-[#8B6B2E]/45 hover:border-[#8B6B2E]/75'
      : 'border-[#0F1E36]/15 hover:border-[#8B6B2E]/65';

  return (
    <div
      className="mt-8"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null || slideCount <= 1) return;
        const delta = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(delta) > 45) {
          if (delta < 0) goNext();
          else goPrev();
        }
        touchStartX.current = null;
      }}
    >
      <div
        className={`group/featured relative overflow-hidden rounded-xl border bg-white shadow-[0_2px_12px_-4px_rgba(15,30,54,0.08)] transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_22px_44px_-18px_rgba(15,30,54,0.22)] motion-reduce:transform-none ${borderAccent}`}
      >
        {/* Subtle brushed-gold top accent reveal on hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2.5px] origin-left scale-x-0 bg-gradient-to-r from-[#8B6B2E] via-[#D4AF60] to-[#8B6B2E] transition-transform duration-300 ease-out group-hover/featured:scale-x-100 motion-reduce:transition-none"
        />

        <AnimatePresence mode="wait" custom={direction}>
          <motion.article
            key={current.id}
            custom={direction}
            initial={{ opacity: 0, x: direction > 0 ? 28 : -28 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction > 0 ? -28 : 28 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => onSelectEvent(current)}
            className="group grid grid-cols-1 lg:grid-cols-12 cursor-pointer"
          >
            {/* Left: Framed Event Photograph with Contrast Scrim & Ken Burns Settle */}
            <div className="relative lg:col-span-6 heritage-navy-plaque p-3 sm:p-4 flex">
              <div className="relative flex-1 overflow-hidden rounded-md border border-[#D4AF60]/25 bg-[#0B1424]">
                <motion.div
                  key={`kb-${current.id}`}
                  initial={{ scale: 1.07 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full w-full"
                >
                  <EditorialImage
                    src={current.image!}
                    alt={current.title}
                    title={current.title}
                    priority
                    className="aspect-[4/3] lg:aspect-auto lg:h-full w-full min-h-[250px] lg:min-h-[360px] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06] motion-reduce:transform-none"
                  />
                </motion.div>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#091220]/85 via-[#091220]/15 to-transparent"
                />

                {slideCount > 1 && (
                  <div className="pointer-events-none absolute top-3 left-3 rounded-sm border border-[#D4AF60]/35 bg-[#0A1426]/85 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#E2C174] tabular-nums">
                    {String(safeIndex + 1).padStart(2, '0')} / {String(slideCount).padStart(2, '0')}
                  </div>
                )}

                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-4 sm:px-5 py-3.5 text-[#FBF9F5]">
                  <span className="font-mono text-xs text-[#E2C174] tabular-nums">
                    {current.status} · {current.category}
                  </span>
                  <span className="font-mono text-xs text-[#FBF9F5]/88 tabular-nums">
                    {current.date}
                  </span>
                </div>

                {/* Auto-advance Gold Progress Line */}
                {slideCount > 1 && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/15"
                  >
                    <motion.span
                      key={`timer-${safeIndex}-${paused ? 'p' : 'r'}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: paused ? 0 : 1 }}
                      transition={{
                        duration: paused ? 0.12 : 6.5,
                        ease: 'linear',
                      }}
                      className="block h-full w-full origin-left bg-gradient-to-r from-[#8B6B2E] via-[#D4AF60] to-[#F4DE9D]"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Right: Editorial Feature Sheet */}
            <div className="relative lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between bg-white">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8B6B2E]">
                  Coming Up Next · Featured Spotlight
                </p>

                <h3 className="mt-2.5 font-serif text-2xl sm:text-3xl font-semibold text-[#0F1E36] group-hover:text-[#8B6B2E] transition-colors duration-200 leading-[1.16]">
                  {current.title}
                </h3>

                <p className="mt-3.5 text-sm sm:text-[15px] leading-[1.75] text-[#57534E]">
                  {current.summary}
                </p>

                <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5 border-t border-[#0F1E36]/10 pt-5 text-xs sm:text-sm">
                  <div className="flex min-w-0 items-center gap-2.5 text-[#1A1A1A]">
                    <Calendar className="h-4 w-4 text-[#8B6B2E] shrink-0" aria-hidden="true" />
                    <span className="font-mono tabular-nums truncate">{current.date} · {current.time}</span>
                  </div>
                  <div className="flex min-w-0 items-center gap-2.5 text-[#1A1A1A]">
                    <MapPin className="h-4 w-4 text-[#8B6B2E] shrink-0" aria-hidden="true" />
                    <span className="truncate">{current.venue}</span>
                  </div>
                </dl>
              </div>

              <div className="relative mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#0F1E36]/10 pt-5">
                <span className="font-mono text-xs font-medium text-[#57534E] tabular-nums">
                  {current.projectCode} · Open to Hinduja Students
                </span>
                <div className="flex items-center gap-2">
                  {onShareEvent && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onShareEvent(current);
                      }}
                      aria-label={`Share ${current.title}`}
                      title="Share event"
                      className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-md border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all duration-200 active:scale-95 cursor-pointer ${
                        isShared
                          ? 'border-[#8B6B2E]/60 bg-[#0F1E36] text-[#E2C174]'
                          : 'border-[#0F1E36]/15 bg-[#FBF9F5] text-[#0F1E36] hover:border-[#8B6B2E]/65 hover:bg-[#0F1E36] hover:text-[#FBF9F5]'
                      }`}
                    >
                      {isShared ? (
                        <>
                          <Check className="h-4 w-4 text-[#E2C174]" aria-hidden="true" />
                          <span>Shared</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="h-4 w-4 text-[#8B6B2E] group-hover:text-current" aria-hidden="true" />
                          <span>Share</span>
                        </>
                      )}
                    </button>
                  )}
                  <span className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#0F1E36] px-4 py-2 text-xs sm:text-sm font-semibold text-[#FBF9F5] group-hover:bg-[#1A3154] transition-colors">
                    <span>View Highlights</span>
                    <ArrowRight
                      className="h-4 w-4 text-[#E2C174] transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </div>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>

      {/* Carousel Controls */}
      {slideCount > 1 && (
        <div className="mt-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1" role="tablist" aria-label="Featured event slides">
            {events.map((ev, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={ev.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`View featured event ${idx + 1}: ${ev.title}`}
                  onClick={() => {
                    setDirection(idx >= safeIndex ? 1 : -1);
                    setActiveIndex(idx);
                  }}
                  className="flex min-h-[40px] items-center px-1 cursor-pointer"
                >
                  <span
                    className={`block h-1.5 rounded-sm transition-all duration-200 ${
                      active
                        ? 'w-9 bg-[#0F1E36]'
                        : 'w-4 bg-[#8B6B2E]/35 hover:bg-[#8B6B2E]/70'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous featured event"
              className="flex h-11 w-11 items-center justify-center rounded-md border border-[#0F1E36]/15 bg-white text-[#0F1E36] hover:border-[#8B6B2E]/60 hover:bg-[#FBF9F5] transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next featured event"
              className="flex h-11 w-11 items-center justify-center rounded-md border border-[#0F1E36]/15 bg-white text-[#0F1E36] hover:border-[#8B6B2E]/60 hover:bg-[#FBF9F5] transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
