import { ReactNode, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { AchievementItem } from '../data/dlleData';
import hindujaCollegeLogo from '../assets/images/logo_hinduja_college.png';
import dlleMuLogo from '../assets/images/logo_dlle_mu.png';

export const HINDUJA_LOGO = hindujaCollegeLogo;
export const DLLE_LOGO = dlleMuLogo;

/* ---------- Official K.P.B. Hinduja College + University of Mumbai DLLE Logo Lockup ---------- */
interface InstitutionalLogosProps {
  variant?: 'light' | 'dark' | 'hero';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function InstitutionalLogos({
  variant = 'light',
  size = 'md',
  className = '',
}: InstitutionalLogosProps) {
  const isDark = variant === 'dark' || variant === 'hero';

  const hindujaImgClass =
    size === 'lg'
      ? 'h-12 sm:h-14 w-auto'
      : size === 'sm'
      ? 'h-8 sm:h-9 w-auto'
      : 'h-10 sm:h-11 w-auto';

  const dlleImgClass =
    size === 'lg'
      ? 'h-12 w-12 sm:h-14 sm:w-14'
      : size === 'sm'
      ? 'h-8 w-8 sm:h-9 sm:w-9'
      : 'h-10 w-10 sm:h-11 sm:w-11';

  const dividerClass =
    size === 'lg'
      ? 'h-9 w-px'
      : size === 'sm'
      ? 'h-6 w-px'
      : 'h-7 w-px';

  return (
    <div className={`inline-flex items-center gap-2 sm:gap-2.5 shrink-0 ${className}`}>
      <span
        className={
          isDark
            ? 'inline-flex items-center justify-center rounded-lg bg-[#FBF9F5] p-1 ring-1 ring-[#D4AF60]/45'
            : 'inline-flex items-center justify-center'
        }
      >
        <img
          src={HINDUJA_LOGO}
          alt="K.P.B. Hinduja College of Commerce Official Emblem"
          decoding="async"
          className={`${hindujaImgClass} object-contain select-none`}
        />
      </span>

      <span
        aria-hidden="true"
        className={`${dividerClass} ${isDark ? 'bg-[#D4AF60]/40' : 'bg-[#8B6B2E]/30'}`}
      />

      <span
        className={
          isDark
            ? 'inline-flex items-center justify-center rounded-full bg-[#FBF9F5] p-0.5 ring-1 ring-[#D4AF60]/45'
            : 'inline-flex items-center justify-center rounded-full ring-1 ring-[#8B6B2E]/25'
        }
      >
        <img
          src={DLLE_LOGO}
          alt="University of Mumbai DLLE Official Seal"
          decoding="async"
          className={`${dlleImgClass} rounded-full object-contain select-none`}
        />
      </span>
    </div>
  );
}

/* ---------- 1. Collegiate Heritage Crest ---------- */
interface HeritageCrestProps {
  variant?: 'navy' | 'gold' | 'watermark';
  className?: string;
}

export function HeritageCrest({ variant = 'navy', className = 'h-8 w-8' }: HeritageCrestProps) {
  const strokeMain =
    variant === 'gold'
      ? '#D4AF60'
      : variant === 'watermark'
      ? '#D4AF60'
      : '#0F1E36';
  const strokeAccent =
    variant === 'gold'
      ? '#FBF9F5'
      : variant === 'watermark'
      ? '#FBF9F5'
      : '#8B6B2E';
  const shieldFill =
    variant === 'gold'
      ? 'rgba(212, 175, 96, 0.12)'
      : variant === 'watermark'
      ? 'none'
      : 'rgba(139, 107, 46, 0.08)';

  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M20 3.2L32.5 7.4V18.8C32.5 27.1 26.8 33.4 20 36.6C13.2 33.4 7.5 27.1 7.5 18.8V7.4L20 3.2Z"
        fill={shieldFill}
        stroke={strokeMain}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M20 6.1L29.7 9.4V18.6C29.7 25.3 25.2 30.4 20 33.2C14.8 30.4 10.3 25.3 10.3 18.6V9.4L20 6.1Z"
        stroke={strokeAccent}
        strokeWidth="0.9"
        strokeOpacity="0.7"
        strokeLinejoin="round"
      />
      <path
        d="M13.5 23.8C15.6 22.8 18.1 23 20 24.4C21.9 23 24.4 22.8 26.5 23.8V16.6C24.4 15.6 21.9 15.8 20 17.2C18.1 15.8 15.6 15.6 13.5 16.6V23.8Z"
        stroke={strokeMain}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M20 17.2V24.4" stroke={strokeAccent} strokeWidth="1.2" />
      <path
        d="M20 9.6L21.3 12.2L20 13.7L18.7 12.2L20 9.6Z"
        fill={strokeAccent}
      />
      <path
        d="M15.4 12.6L16.8 13.6M24.6 12.6L23.2 13.6"
        stroke={strokeAccent}
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <circle cx="20" cy="28.6" r="1.25" fill={strokeAccent} />
    </svg>
  );
}

/* ---------- 2. Quiet Editorial Section Divider ---------- */
interface EngravedDividerProps {
  label?: string;
  tone?: 'paper' | 'stone' | 'navy';
}

export function EngravedDivider({ label, tone = 'paper' }: EngravedDividerProps) {
  const bgClass =
    tone === 'navy'
      ? 'bg-[#0B1629]'
      : tone === 'stone'
      ? 'bg-[#F1ECE2]'
      : 'bg-[#FBF9F5]';
  const lineClass = tone === 'navy' ? 'bg-white/12' : 'bg-[#0F1E36]/12';
  const labelColor = tone === 'navy' ? 'text-[#D4AF60]/85' : 'text-[#8B6B2E]';

  return (
    <div aria-hidden="true" className={`w-full ${bgClass}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {label ? (
          <div className="flex items-center gap-4 py-1">
            <span className={`h-px flex-1 ${lineClass}`} />
            <span className={`font-mono text-[10px] uppercase tracking-[0.18em] ${labelColor}`}>
              {label}
            </span>
            <span className={`h-px flex-1 ${lineClass}`} />
          </div>
        ) : (
          <div className={`h-px w-full ${lineClass}`} />
        )}
      </div>
    </div>
  );
}

/* ---------- 3. Impact Metric Value ---------- */
interface AnimatedMetricValueProps {
  value: string;
}

export function AnimatedMetricValue({ value }: AnimatedMetricValueProps) {
  const match = value.match(/^([^0-9]*)(\d+)(.*)$/);
  const prefix = match ? match[1] : '';
  const targetNum = match ? Number(match[2]) : null;
  const suffix = match ? match[3] : '';

  const [display, setDisplay] = useState<string>(value);
  const hasAnimated = useRef(false);
  const spanRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (targetNum === null || hasAnimated.current) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(value);
      hasAnimated.current = true;
      return;
    }

    const node = spanRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || hasAnimated.current) return;
        hasAnimated.current = true;
        observer.disconnect();

        const duration = 700;
        const start = performance.now();

        const tick = (now: number) => {
          const elapsed = now - start;
          const progress = Math.min(1, elapsed / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = Math.round(eased * targetNum);
          setDisplay(`${prefix}${current}${suffix}`);
          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            setDisplay(value);
          }
        };

        requestAnimationFrame(tick);
      },
      { threshold: 0.25 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [prefix, targetNum, suffix, value]);

  return (
    <span ref={spanRef} className="tabular-nums">
      {display}
    </span>
  );
}

/* ---------- 4. Subtle Scroll-Reveal Wrapper ---------- */
interface RevealOnScrollProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function RevealOnScroll({
  children,
  className = '',
}: RevealOnScrollProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ---------- 5. Visual Year-by-Year DLLE Journey Strip ---------- */
export type JourneyYear = '2023–24' | '2024–25' | '2025–26' | '2026–27';

const JOURNEY_MILESTONES: {
  year: JourneyYear;
  headline: string;
  subline: string;
}[] = [
  {
    year: '2023–24',
    headline: 'BMC Civic Appreciation',
    subline: '4 South Mumbai waterfront sustainability drives',
  },
  {
    year: '2024–25',
    headline: 'Best Extension Work Unit',
    subline: '99.2% verified diaries across 450+ volunteers',
  },
  {
    year: '2025–26',
    headline: 'NAAC "A+" Grade Distinction',
    subline: 'Holistic extension work & social outreach honours',
  },
  {
    year: '2026–27',
    headline: '1,000+ kg Coastal Cleanup & 10 Tracks',
    subline: 'Featured in Aapla Mahanagar · 10 Official Extension Tracks',
  },
];

interface JourneyTimelineProps {
  selectedYear: 'All' | JourneyYear;
  onSelectYear: (year: 'All' | JourneyYear) => void;
  achievements: AchievementItem[];
}

export function JourneyTimeline({
  selectedYear,
  onSelectYear,
  achievements,
}: JourneyTimelineProps) {
  return (
    <div className="mb-10 rounded-lg border border-[#0F1E36]/12 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8B6B2E]">
          Institutional Chronicle · 2023 – 2027
        </p>
        {selectedYear !== 'All' && (
          <button
            type="button"
            onClick={() => onSelectYear('All')}
            className="text-xs font-semibold text-[#0F1E36] underline underline-offset-4 hover:text-[#8B6B2E] cursor-pointer"
          >
            Show All Years
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {JOURNEY_MILESTONES.map((milestone) => {
          const awardCount = achievements.filter((a) => a.year === milestone.year).length;

          return (
            <div
              key={milestone.year}
              className="flex flex-col text-left rounded-md border border-[#0F1E36]/12 bg-[#FBF9F5] p-4 text-[#1A1A1A] select-text"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold tabular-nums text-[#8B6B2E]">
                  {milestone.year}
                </span>
                <span className="font-mono text-[11px] tabular-nums text-[#57534E]">
                  {awardCount > 0 ? `${awardCount} ${awardCount === 1 ? 'Honour' : 'Honours'}` : 'Active'}
                </span>
              </div>

              <p className="mt-2.5 font-serif text-[16px] font-semibold leading-snug text-[#0F1E36]">
                {milestone.headline}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
                {milestone.subline}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- 6. Archival Monograph Preface / Curatorial Statement Strip ---------- */
export function MonographPrefaceStrip() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="text-center">
        <div className="flex items-center justify-center gap-4">
          <span className="h-px w-12 sm:w-20 bg-[#8B6B2E]/35" aria-hidden="true" />
          <HeritageCrest variant="navy" className="h-7 w-7 shrink-0 opacity-85" />
          <span className="h-px w-12 sm:w-20 bg-[#8B6B2E]/35" aria-hidden="true" />
        </div>

        <p className="mt-4 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8B6B2E]">
          ॥ शीलं परं वरम् ॥ · Character is Supreme · Reach to Unreached
        </p>
        <p className="mx-auto mt-3.5 max-w-3xl font-serif text-xl sm:text-2xl lg:text-[27px] italic font-medium leading-[1.52] text-[#0F1E36]">
          &ldquo;True commerce education extends beyond lecture halls — uniting academic rigour,
          enterprise, and social conscience in service of Mumbai&rsquo;s communities.&rdquo;
        </p>
      </div>
    </div>
  );
}

/* ---------- 7. Corner Filigree (Disabled for clean institutional look) ---------- */
interface CornerFiligreeProps {
  tone?: 'gold' | 'brass';
  inset?: string;
}

export function CornerFiligree(_props: CornerFiligreeProps) {
  return null;
}

/* ---------- 8. Static University of Mumbai DLLE Pillars Strip ---------- */
const DLLE_PILLAR_ITEMS = [
  'Career Project (CP)',
  'Industry Orientation (IOP)',
  'Anna Poorna Yojana (APY)',
  'Population Education Club (PEC)',
  'Survey Research (SR)',
  'Education for All (EFA)',
  'Environment Education (EEP)',
  'Citizenship & Civic Sense (CEP)',
  'Consumer Guidance (CGP)',
  'Skill Development (SDP)',
];

export function HeritagePillarsFrieze() {
  return (
    <div
      aria-label="University of Mumbai DLLE Extension Pillars"
      className="border-y border-[#D4AF60]/25 bg-[#0A1426] py-3 text-[#FBF9F5]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-x-3 gap-y-1.5 overflow-x-auto no-scrollbar sm:flex-wrap sm:justify-center">
          {DLLE_PILLAR_ITEMS.map((label, idx) => (
            <span
              key={label}
              className="inline-flex items-center gap-3 font-mono text-[11px] font-medium tracking-[0.06em] text-[#E2C174]/90 whitespace-nowrap"
            >
              <span>{label}</span>
              {idx < DLLE_PILLAR_ITEMS.length - 1 && (
                <span aria-hidden="true" className="text-[#D4AF60]/40">
                  ·
                </span>
              )}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- 9. Quiet Back-to-Top Button ---------- */
export function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 640);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      className="fixed bottom-20 md:bottom-7 right-4 sm:right-7 z-30 flex h-10 w-10 items-center justify-center rounded-md border border-[#D4AF60]/40 bg-[#0F1E36] text-[#FBF9F5] shadow-sm hover:bg-[#1A3154] transition-colors cursor-pointer"
    >
      <ArrowUp className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}
