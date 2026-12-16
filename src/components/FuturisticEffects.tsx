import { ReactNode, useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/* ---------- 1. Hero Overlay (Kept clean — no animated particle canvas) ---------- */
export function HeroConstellationCanvas() {
  return null;
}

/* ---------- 2. Card Container (Plain wrapper — no cursor spotlight glow) ---------- */
interface SpatialSpotlightCardProps {
  children: ReactNode;
  className?: string;
}

export function SpatialSpotlightCard({ children, className = '' }: SpatialSpotlightCardProps) {
  return <div className={className}>{children}</div>;
}

/* ---------- 3. Clean Back-to-Top Button ---------- */
export function CircularScrollMedallion() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const nextVisible = window.scrollY > 520;
      setVisible((prev) => (prev === nextVisible ? prev : nextVisible));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`fixed bottom-[4.75rem] md:bottom-7 right-4 sm:right-7 z-30 flex h-11 w-11 items-center justify-center rounded-md border border-[#D4AF60]/40 bg-[#0F1E36] text-[#FBF9F5] shadow-md transition-opacity duration-200 hover:bg-[#1A3154] cursor-pointer ${
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      <ArrowUp className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
