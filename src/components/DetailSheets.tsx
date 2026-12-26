import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Pencil,
  Share2,
  X,
} from 'lucide-react';
import { EventItem, GalleryItem, NoticeItem } from '../data/dlleData';
import { sanitizeImageUrl } from '../lib/imageUtils';
import { EditorialImage } from './EditorialImage';

const PHOTO_STAGE_VARIANTS = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? 48 : -48,
    scale: 0.95,
    filter: 'blur(4px)',
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
    filter: 'blur(0px)',
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir > 0 ? -48 : 48,
    scale: 0.95,
    filter: 'blur(4px)',
  }),
};

const PHOTO_STAGE_TRANSITION = {
  duration: 0.34,
  ease: [0.16, 1, 0.3, 1] as const,
};

function useModalLock(isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);
}

/* ---------- Notice Detail Bottom Sheet / Modal (Public Read-Only) ---------- */
interface NoticeSheetProps {
  notice: NoticeItem | null;
  onClose: () => void;
  onEditNotice?: (notice: NoticeItem) => void;
}

export function NoticeSheet({ notice, onClose, onEditNotice }: NoticeSheetProps) {
  const [copied, setCopied] = useState(false);
  useModalLock(Boolean(notice), onClose);

  useEffect(() => {
    setCopied(false);
  }, [notice?.id]);

  const handleCopy = async () => {
    if (!notice) return;
    const text = `${notice.referenceNo} — ${notice.title}\nDate: ${notice.date}\nIssued by: ${notice.issuedBy}\n\n${notice.summary}\n\n${notice.details.map((d, i) => `${i + 1}. ${d}`).join('\n')}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <AnimatePresence>
      {notice && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#060D1A]/65 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="notice-sheet-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="relative flex max-h-[90dvh] w-full sm:max-w-xl flex-col overflow-hidden rounded-t-3xl sm:rounded-2xl bg-[#FBF9F5] border border-[#D4AF60]/35 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.65)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Collegiate Navy & Brushed Gold Masthead */}
            <div className="relative heritage-navy-plaque text-[#FBF9F5] border-b border-[#D4AF60]/35">
              <div
                aria-hidden="true"
                className="heritage-gold-rule absolute inset-x-0 top-0 h-[2.5px]"
              />
              <div className="sm:hidden flex justify-center pt-2.5 pb-0.5">
                <span className="h-1.5 w-10 rounded-full bg-white/25" aria-hidden="true" />
              </div>
              <div className="flex items-start justify-between gap-4 px-5 sm:px-7 py-4 sm:py-5">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#E5C67A] tabular-nums">
                    {notice.referenceNo} · {notice.category} · {notice.date}
                  </p>
                  <h3
                    id="notice-sheet-title"
                    className="mt-1.5 font-serif text-xl sm:text-2xl font-semibold text-[#FBF9F5] leading-snug"
                  >
                    {notice.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close circular"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white/85 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-5">
              <p className="text-[15px] leading-[1.75] text-[#1A1A1A]">{notice.summary}</p>

              <div className="border-t border-[#0F1E36]/10 pt-4">
                <h4 className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[#8B6B2E] mb-3">
                  Key Highlights &amp; Guidelines
                </h4>
                <ol className="space-y-3 text-sm leading-relaxed text-[#1A1A1A]">
                  {notice.details.map((clause, index) => (
                    <li key={clause} className="flex gap-3">
                      <span className="font-mono text-xs font-semibold text-[#8B6B2E] pt-0.5 tabular-nums shrink-0">
                        0{index + 1}.
                      </span>
                      <span>{clause}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-[#8B6B2E]/20 bg-white p-4 text-sm">
                <div>
                  <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#8B6B2E]">
                    Issued By
                  </dt>
                  <dd className="mt-1 font-medium text-[#0F1E36]">{notice.issuedBy}</dd>
                </div>
                {notice.actionDeadline && (
                  <div>
                    <dt className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#8B6B2E]">
                      Key Date
                    </dt>
                    <dd className="mt-1 font-mono font-semibold text-[#0F1E36] tabular-nums">
                      {notice.actionDeadline}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 border-t border-[#0F1E36]/10 bg-white/80 px-5 sm:px-7 py-4 pb-safe">
              <button
                type="button"
                onClick={handleCopy}
                className="heritage-btn-sheen flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F1E36] px-4 py-2 text-sm font-semibold text-[#FBF9F5] hover:bg-[#1A3154] transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[#E5C67A]" aria-hidden="true" />
                    <span>Copied Notice Text</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-[#E5C67A]" aria-hidden="true" />
                    <span>Copy Notice to Share</span>
                  </>
                )}
              </button>

              {onEditNotice && (
                <button
                  type="button"
                  onClick={() => onEditNotice(notice)}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#8B6B2E]/50 bg-[#FCF6E6] px-4 py-2 text-sm font-semibold text-[#6F521D] hover:bg-[#F5E9CB] transition-colors cursor-pointer"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  <span>Edit Notice</span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="flex min-h-[44px] items-center justify-center rounded-xl border border-[#0F1E36]/15 bg-[#FBF9F5] px-5 py-2 text-sm font-semibold text-[#0F1E36] hover:bg-[#EFEAE0] transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------- Public Event Story & Highlights Sheet (Zero Personal Forms) ---------- */
interface EventSheetProps {
  event: EventItem | null;
  onClose: () => void;
  onEditEvent?: (event: EventItem) => void;
}

export function EventSheet({ event, onClose, onEditEvent }: EventSheetProps) {
  const [shared, setShared] = useState(false);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [photoDir, setPhotoDir] = useState(1);
  const touchStartX = useRef<number | null>(null);

  useModalLock(Boolean(event), onClose);

  useEffect(() => {
    setShared(false);
    setPhotoIdx(0);
    setPhotoDir(1);
  }, [event?.id]);

  const eventPhotos = event
    ? event.galleryImages && event.galleryImages.length > 0
      ? event.galleryImages
      : event.image
      ? [event.image]
      : []
    : [];
  const activePhoto = eventPhotos[photoIdx] ?? eventPhotos[0];

  const selectEventPhoto = (nextIdx: number, dirHint?: number) => {
    if (eventPhotos.length <= 1) return;
    const bounded = (nextIdx + eventPhotos.length) % eventPhotos.length;
    setPhotoDir(dirHint ?? (bounded >= photoIdx ? 1 : -1));
    setPhotoIdx(bounded);
  };

  // Preload adjacent event photos & support Left/Right arrow navigation
  useEffect(() => {
    if (!event || eventPhotos.length <= 1) return;
    const prevSrc = sanitizeImageUrl(eventPhotos[(photoIdx - 1 + eventPhotos.length) % eventPhotos.length]);
    const nextSrc = sanitizeImageUrl(eventPhotos[(photoIdx + 1) % eventPhotos.length]);
    for (const url of [prevSrc, nextSrc]) {
      if (url) {
        const img = new Image();
        img.src = url;
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setPhotoDir(1);
        setPhotoIdx((prev) => (prev + 1) % eventPhotos.length);
      } else if (e.key === 'ArrowLeft') {
        setPhotoDir(-1);
        setPhotoIdx((prev) => (prev - 1 + eventPhotos.length) % eventPhotos.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [event, eventPhotos, photoIdx]);

  const handleShareEvent = async () => {
    if (!event) return;
    const shareText = `DLLE · K.P.B. Hinduja College\n${event.title}\nDate: ${event.date} (${event.time})\nVenue: ${event.venue}\n\n${event.summary}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: event.title,
          text: shareText,
        });
      } else {
        await navigator.clipboard.writeText(shareText);
      }
      setShared(true);
      window.setTimeout(() => setShared(false), 2200);
    } catch {
      // User cancelled share dialog
    }
  };

  return (
    <AnimatePresence>
      {event && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#060D1A]/65 backdrop-blur-sm sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-sheet-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="relative flex max-h-[94dvh] w-full sm:max-w-3xl lg:max-w-4xl flex-col rounded-t-3xl sm:rounded-2xl bg-[#FBF9F5] border border-[#D4AF60]/35 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.65)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Collegiate Navy & Brushed Gold Masthead */}
            <div className="relative heritage-navy-plaque text-[#FBF9F5] border-b border-[#D4AF60]/35">
              <div
                aria-hidden="true"
                className="heritage-gold-rule absolute inset-x-0 top-0 h-[2.5px]"
              />
              <div className="sm:hidden flex justify-center pt-2.5 pb-0.5">
                <span className="h-1.5 w-10 rounded-full bg-white/25" aria-hidden="true" />
              </div>
              <div className="flex items-start justify-between gap-4 px-5 sm:px-7 py-4 sm:py-5">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#E5C67A]">
                    {event.projectCode} · {event.category} · {event.status}
                  </p>
                  <h3
                    id="event-sheet-title"
                    className="mt-1.5 font-serif text-xl sm:text-2xl font-semibold text-[#FBF9F5] leading-snug"
                  >
                    {event.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close event details"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-white/85 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-5 space-y-5">
              {activePhoto && (
                <figure>
                  <div
                    className="group/stage relative rounded-2xl bg-white p-2 border border-[#8B6B2E]/25 shadow-[0_14px_34px_-16px_rgba(15,30,54,0.22)]"
                    onTouchStart={(e) => {
                      touchStartX.current = e.touches[0].clientX;
                    }}
                    onTouchEnd={(e) => {
                      if (touchStartX.current === null || eventPhotos.length <= 1) return;
                      const delta = e.changedTouches[0].clientX - touchStartX.current;
                      if (Math.abs(delta) > 40) {
                        if (delta < 0) selectEventPhoto(photoIdx + 1, 1);
                        else selectEventPhoto(photoIdx - 1, -1);
                      }
                      touchStartX.current = null;
                    }}
                  >
                    <div className="relative overflow-hidden rounded-xl bg-[#EFEAE0]">
                      <AnimatePresence mode="wait" custom={photoDir}>
                        <motion.div
                          key={activePhoto}
                          custom={photoDir}
                          variants={PHOTO_STAGE_VARIANTS}
                          initial="enter"
                          animate="center"
                          exit="exit"
                          transition={PHOTO_STAGE_TRANSITION}
                        >
                          <EditorialImage
                            src={activePhoto}
                            alt={`${event.title} — Photo ${photoIdx + 1}`}
                            title={event.title}
                            priority
                            className="aspect-[16/10] sm:aspect-[16/9] max-h-[62dvh] w-full rounded-xl"
                            imgClassName="object-cover"
                          />
                        </motion.div>
                      </AnimatePresence>

                      {eventPhotos.length > 1 && (
                        <>
                          <button
                            type="button"
                            onClick={() => selectEventPhoto(photoIdx - 1, -1)}
                            aria-label="Previous event photo"
                            className="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF60]/45 bg-[#0A1426]/70 text-[#E5C67A] backdrop-blur-sm opacity-90 sm:opacity-0 sm:group-hover/stage:opacity-100 hover:bg-[#0F1E36] transition-all cursor-pointer"
                          >
                            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => selectEventPhoto(photoIdx + 1, 1)}
                            aria-label="Next event photo"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#D4AF60]/45 bg-[#0A1426]/70 text-[#E5C67A] backdrop-blur-sm opacity-90 sm:opacity-0 sm:group-hover/stage:opacity-100 hover:bg-[#0F1E36] transition-all cursor-pointer"
                          >
                            <ChevronRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <div className="pointer-events-none absolute right-2.5 bottom-2.5 rounded-md border border-[#D4AF60]/35 bg-[#0A1426]/78 px-2 py-0.5 font-mono text-[10.5px] font-medium text-[#E5C67A] backdrop-blur-xs tabular-nums">
                            {photoIdx + 1} / {eventPhotos.length}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                  {eventPhotos.length > 1 && (
                    <div className="mt-2.5 flex items-center gap-2 overflow-x-auto pb-1">
                      {eventPhotos.map((src, idx) => {
                        const isActive = idx === photoIdx;
                        return (
                          <button
                            key={src}
                            type="button"
                            onClick={() => selectEventPhoto(idx)}
                            aria-label={`View event photo ${idx + 1} of ${eventPhotos.length}`}
                            className={`relative shrink-0 overflow-hidden rounded-lg border-2 p-0.5 transition-all cursor-pointer ${
                              isActive
                                ? 'border-[#8B6B2E] shadow-xs scale-[1.03]'
                                : 'border-transparent opacity-65 hover:opacity-100'
                            }`}
                          >
                            <EditorialImage
                              src={src}
                              alt={`${event.title} photo ${idx + 1}`}
                              className="h-14 w-24 rounded-md"
                            />
                          </button>
                        );
                      })}
                      <span className="ml-auto shrink-0 pl-2 font-mono text-[11px] text-[#57534E] tabular-nums">
                        Photo {photoIdx + 1} / {eventPhotos.length}
                      </span>
                    </div>
                  )}
                  {event.figureLabel && (
                    <figcaption className="mt-2.5 font-serif text-xs italic text-[#57534E]">
                      {event.figureLabel}
                    </figcaption>
                  )}
                </figure>
              )}

              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-xl border border-[#8B6B2E]/20 bg-white p-4 text-sm">
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8B6B2E]">
                    Date
                  </dt>
                  <dd className="mt-1 font-mono text-xs sm:text-sm font-semibold text-[#0F1E36] tabular-nums">
                    {event.date}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8B6B2E]">
                    Hours Allotted
                  </dt>
                  <dd className="mt-1 font-mono text-xs sm:text-sm font-semibold text-[#0F1E36] tabular-nums">
                    {event.creditHours} {event.creditHours === 1 ? 'Hour' : 'Hours'}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8B6B2E]">
                    Academic Cycle
                  </dt>
                  <dd className="mt-1 font-mono text-xs sm:text-sm font-semibold text-[#0F1E36] tabular-nums">
                    {event.academicYear ?? '2026–27'}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#8B6B2E]">
                    Schedule
                  </dt>
                  <dd className="mt-1 text-xs sm:text-sm font-medium text-[#1A1A1A]">
                    {event.time}
                  </dd>
                </div>
              </dl>

              <p className="text-[15px] leading-[1.78] text-[#1A1A1A]">{event.summary}</p>

              <div>
                <h4 className="font-mono text-[11px] font-semibold tracking-[0.14em] uppercase text-[#8B6B2E] mb-3">
                  Programme Highlights
                </h4>
                <ul className="space-y-2.5 text-sm text-[#1A1A1A]">
                  {event.highlights.map((item, idx) => (
                    <li key={item} className="flex gap-3 leading-relaxed">
                      <span
                        className="font-mono text-xs font-semibold text-[#8B6B2E] pt-0.5 tabular-nums shrink-0"
                        aria-hidden="true"
                      >
                        0{idx + 1}.
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-[#0F1E36]/10 pt-4 text-sm text-[#57534E] space-y-1.5">
                <p>
                  <span className="font-semibold text-[#0F1E36]">Venue:</span> {event.venue}
                </p>
                <p>
                  <span className="font-semibold text-[#0F1E36]">Lead Coordination:</span>{' '}
                  {event.coordinator}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 border-t border-[#0F1E36]/10 bg-white/80 px-5 sm:px-7 py-4 pb-safe">
              <button
                type="button"
                onClick={handleShareEvent}
                className="heritage-btn-sheen flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F1E36] px-5 py-2 text-sm font-semibold text-[#FBF9F5] hover:bg-[#1A3154] active:scale-[0.99] transition-all cursor-pointer"
              >
                {shared ? (
                  <>
                    <Check className="h-4 w-4 text-[#E5C67A]" aria-hidden="true" />
                    <span>Event Details Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4 text-[#E5C67A]" aria-hidden="true" />
                    <span>Share Event Details</span>
                  </>
                )}
              </button>

              {onEditEvent && (
                <button
                  type="button"
                  onClick={() => onEditEvent(event)}
                  className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#8B6B2E]/50 bg-[#FCF6E6] px-4 py-2 text-sm font-semibold text-[#6F521D] hover:bg-[#F5E9CB] transition-colors cursor-pointer"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                  <span>Edit Event</span>
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] rounded-xl border border-[#0F1E36]/15 bg-[#FBF9F5] px-5 py-2 text-sm font-semibold text-[#0F1E36] hover:bg-[#EFEAE0] transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------- Museum Darkroom Gallery Lightbox with Interactive Thumbnail Filmstrip ---------- */
interface GalleryLightboxProps {
  items: GalleryItem[];
  activeIndex: number | null;
  onChangeIndex: (index: number | null) => void;
}

export function GalleryLightbox({
  items,
  activeIndex,
  onChangeIndex,
}: GalleryLightboxProps) {
  const touchStartX = useRef<number | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const activeThumbRef = useRef<HTMLButtonElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [direction, setDirection] = useState(1);
  const [sharedPhoto, setSharedPhoto] = useState(false);
  const isOpen = activeIndex !== null && items[activeIndex] !== undefined;

  useEffect(() => {
    setSharedPhoto(false);
    activeThumbRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      inline: 'center',
      block: 'nearest',
    });
  }, [activeIndex, prefersReducedMotion]);

  useEffect(() => {
    if (isOpen) {
      dialogRef.current?.focus({ preventScroll: true });
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    // Preload adjacent gallery photographs so Prev/Next transitions render instantaneously
    if (items.length > 1) {
      const prevUrl = sanitizeImageUrl(items[(activeIndex - 1 + items.length) % items.length]?.image);
      const nextUrl = sanitizeImageUrl(items[(activeIndex + 1) % items.length]?.image);
      for (const url of [prevUrl, nextUrl]) {
        if (url) {
          const preloadImg = new Image();
          preloadImg.src = url;
        }
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onChangeIndex(null);
      } else if (e.key === 'ArrowRight' && items.length > 1) {
        e.preventDefault();
        setDirection(1);
        onChangeIndex((activeIndex + 1) % items.length);
      } else if (e.key === 'ArrowLeft' && items.length > 1) {
        e.preventDefault();
        setDirection(-1);
        onChangeIndex((activeIndex - 1 + items.length) % items.length);
      } else if (e.key === 'Home' && items.length > 1) {
        e.preventDefault();
        setDirection(-1);
        onChangeIndex(0);
      } else if (e.key === 'End' && items.length > 1) {
        e.preventDefault();
        setDirection(1);
        onChangeIndex(items.length - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, activeIndex, items, onChangeIndex]);

  const current = isOpen && activeIndex !== null ? items[activeIndex] : null;
  const goPrev = () => {
    if (activeIndex === null || items.length <= 1) return;
    setDirection(-1);
    onChangeIndex((activeIndex - 1 + items.length) % items.length);
  };
  const goNext = () => {
    if (activeIndex === null || items.length <= 1) return;
    setDirection(1);
    onChangeIndex((activeIndex + 1) % items.length);
  };
  const jumpToIndex = (idx: number) => {
    if (activeIndex === null) return;
    setDirection(idx >= activeIndex ? 1 : -1);
    onChangeIndex(idx);
  };

  const handleSharePhoto = async () => {
    if (!current) return;
    const shareText = `DLLE · K.P.B. Hinduja College\n${current.title}\n${current.caption}\n${current.location} · ${current.date}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: current.title, text: shareText });
      } else {
        await navigator.clipboard.writeText(shareText);
      }
      setSharedPhoto(true);
      window.setTimeout(() => setSharedPhoto(false), 2000);
    } catch {
      // User dismissed share sheet
    }
  };

  const lightboxPhotoVariants = {
    enter: (dir: number) => ({
      opacity: 0,
      x: prefersReducedMotion ? 0 : dir > 0 ? 110 : -110,
      scale: prefersReducedMotion ? 1 : 0.88,
      rotateY: prefersReducedMotion ? 0 : dir > 0 ? -12 : 12,
      filter: prefersReducedMotion ? 'none' : 'blur(8px)',
    }),
    center: {
      opacity: 1,
      x: 0,
      scale: 1,
      rotateY: 0,
      filter: 'blur(0px)',
    },
    exit: (dir: number) => ({
      opacity: 0,
      x: prefersReducedMotion ? 0 : dir > 0 ? -110 : 110,
      scale: prefersReducedMotion ? 1 : 0.88,
      rotateY: prefersReducedMotion ? 0 : dir > 0 ? 12 : -12,
      filter: prefersReducedMotion ? 'none' : 'blur(8px)',
    }),
  };

  return (
    <AnimatePresence>
      {isOpen && activeIndex !== null && current && (
        <motion.div
          ref={dialogRef}
          tabIndex={-1}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.08 : 0.22, ease: 'easeOut' }}
          className="fixed inset-0 z-50 flex flex-col heritage-gallery-dark text-[#FBF9F5] outline-none"
          role="dialog"
          aria-modal="true"
          aria-label={`Photograph viewer: ${current.title}`}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const delta = e.changedTouches[0].clientX - touchStartX.current;
            if (Math.abs(delta) > 45) {
              if (delta < 0) goNext();
              else goPrev();
            }
            touchStartX.current = null;
          }}
        >
          {/* Top Curatorial Header */}
          <div className="relative flex h-14 items-center justify-between gap-3 border-b border-[#D4AF60]/25 bg-[#060D1A]/80 backdrop-blur-md px-4 sm:px-6 shrink-0">
            <div
              aria-hidden="true"
              className="heritage-gold-rule absolute inset-x-0 bottom-0 h-[1px] opacity-55"
            />
            <p className="font-mono text-xs text-[#E5C67A] tabular-nums truncate">
              {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
              <span className="text-white/45 mx-2">·</span>
              <span className="text-[#FBF9F5]/85">{current.albumName || current.figureNo}</span>
            </p>

            <div className="flex items-center gap-2 shrink-0">
              {items.length > 1 && (
                <span className="hidden md:inline-flex items-center rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10.5px] text-[#FBF9F5]/65">
                  ← → Keys · Esc
                </span>
              )}
              <button
                type="button"
                onClick={handleSharePhoto}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 text-xs font-medium text-[#FBF9F5] hover:border-[#D4AF60]/60 hover:bg-white/[0.12] transition-colors cursor-pointer"
              >
                {sharedPhoto ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#E5C67A]" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-3.5 w-3.5 text-[#E5C67A]" aria-hidden="true" />
                    <span className="hidden sm:inline">Share Story</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => onChangeIndex(null)}
                aria-label="Close photograph viewer"
                className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-white/85 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Main Museum-Matted Photograph Stage */}
          <div className="relative flex flex-1 min-h-0 items-center justify-center px-2 py-2 sm:px-14 sm:py-3 overflow-hidden">
            {items.length > 1 && (
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous photograph"
                className="hidden sm:flex absolute left-3 lg:left-6 z-10 h-12 w-12 items-center justify-center rounded-full border border-[#D4AF60]/45 bg-[#0A1426]/80 text-[#E5C67A] backdrop-blur-md hover:bg-[#132645] hover:border-[#F0D58F] transition-all cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            )}

            <div className="h-full max-w-6xl w-full flex flex-col items-center justify-center min-h-0 [perspective:1200px]">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={`${current.id}-${activeIndex}`}
                  custom={direction}
                  variants={lightboxPhotoVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{
                    duration: prefersReducedMotion ? 0.08 : 0.42,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  style={{ transformStyle: 'preserve-3d' }}
                  className="w-full h-full flex flex-col items-center justify-center min-h-0 will-change-transform"
                >
                  {/* Large Full-Presence Exhibition Frame */}
                  <div className="w-full flex-1 min-h-0 flex items-center justify-center rounded-2xl bg-[#FBF9F5] p-1.5 sm:p-2 border border-[#D4AF60]/50 shadow-[0_38px_90px_-18px_rgba(0,0,0,0.9)]">
                    <div className="relative h-full w-full overflow-hidden rounded-xl bg-[#071122] flex items-center justify-center">
                      <motion.div
                        key={`lb-zoom-${current.id}-${activeIndex}`}
                        initial={prefersReducedMotion ? false : { scale: 1.07 }}
                        animate={{ scale: 1 }}
                        transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                        className="h-full w-full flex items-center justify-center"
                      >
                        <EditorialImage
                          src={current.image}
                          alt={current.title}
                          title={current.title}
                          priority
                          className="h-full w-full bg-[#071122]"
                          imgClassName="!object-contain"
                        />
                      </motion.div>
                    </div>
                  </div>

                  <div className="mt-2.5 sm:mt-3 w-full text-left sm:text-center max-w-3xl px-2 shrink-0">
                    <h3 className="font-serif text-base sm:text-xl font-semibold text-[#FBF9F5] leading-snug line-clamp-1 sm:line-clamp-2">
                      {current.title}
                    </h3>
                    <p className="mt-0.5 text-xs sm:text-[13px] text-[#FBF9F5]/78 leading-snug line-clamp-2">
                      {current.caption}
                    </p>
                    <p className="mt-1 font-mono text-[10.5px] sm:text-[11px] text-[#E5C67A]/90 truncate">
                      {current.location} · {current.date} · {current.category}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {items.length > 1 && (
              <button
                type="button"
                onClick={goNext}
                aria-label="Next photograph"
                className="hidden sm:flex absolute right-4 lg:right-7 z-10 h-12 w-12 items-center justify-center rounded-full border border-[#D4AF60]/40 bg-[#0A1426]/75 text-[#E5C67A] backdrop-blur-md hover:bg-[#132645] hover:border-[#F0D58F] transition-all cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Interactive Bottom Thumbnail Filmstrip (Desktop + Mobile) */}
          {items.length > 1 && (
            <div className="border-t border-white/10 bg-[#050B16]/90 px-4 py-2.5 pb-safe shrink-0">
              <div className="mx-auto max-w-6xl flex items-center gap-2 overflow-x-auto no-scrollbar justify-start sm:justify-center">
                {items.map((item, idx) => {
                  const selected = idx === activeIndex;
                  return (
                    <button
                      key={`${item.id}-${idx}`}
                      ref={selected ? activeThumbRef : undefined}
                      type="button"
                      onClick={() => jumpToIndex(idx)}
                      aria-label={`View photo ${idx + 1}: ${item.title}`}
                      aria-current={selected ? 'true' : undefined}
                      className={`relative h-14 w-20 sm:h-16 sm:w-24 shrink-0 overflow-hidden rounded-lg border transition-all cursor-pointer ${
                        selected
                          ? 'border-[#E5C67A] ring-2 ring-[#E5C67A]/45 opacity-100 scale-[1.04]'
                          : 'border-white/15 opacity-55 hover:opacity-90'
                      }`}
                    >
                      <EditorialImage
                        src={item.image}
                        alt={item.title}
                        title={item.title}
                        className="h-full w-full"
                      />
                    </button>
                  );
                })}
              </div>

              {/* Mobile Prev / Next Quick Bar */}
              <div className="mt-2.5 flex sm:hidden items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={goPrev}
                  className="flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] text-xs font-semibold text-white cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4 text-[#E5C67A]" aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.06] text-xs font-semibold text-white cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4 text-[#E5C67A]" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
