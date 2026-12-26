import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Mail,
  X,
  ZoomIn,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { OFFICIAL_DLLE_EMAIL, TEAM_MEMBERS, TeamGroup, TeamMember } from '../data/dlleData';
import { sanitizeImageUrl } from '../lib/imageUtils';
import { ProtectedPortrait } from './ProtectedPortrait';

type HierarchyFilter = 'All' | TeamGroup;

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const HIERARCHY_TABS: { id: HierarchyFilter; label: string }[] = [
  { id: 'All', label: 'All Tiers' },
  { id: 'Leadership & Faculty', label: 'Leadership & Faculty' },
  { id: 'Student Managers', label: 'Student Managers (SM)' },
  { id: 'Deputy Student Managers', label: 'Deputy S.M. (DSM)' },
  { id: 'Student Executives', label: 'Student Executives' },
];

const EXECUTIVE_WING_META: Record<string, { shortLabel: string; description: string }> = {
  'Documents & Tech Wing': {
    shortLabel: 'Documents & Tech',
    description:
      'Official DLLE documentation, event reporting, digital assets & technical coordination.',
  },
  'Social Media Wing': {
    shortLabel: 'Social Media',
    description:
      'Official DLLE social media strategy, event coverage, reels & campus digital outreach.',
  },
  'Creatives & Design Wing': {
    shortLabel: 'Creatives & Design',
    description:
      'Visual design, event posters, banners, stage creatives & institutional graphics.',
  },
  'Discipline Wing': {
    shortLabel: 'Discipline',
    description:
      'Volunteer code of conduct, event orderliness, attendance discipline & crowd coordination.',
  },
  'Logistics & Operations Wing': {
    shortLabel: 'Logistics & Operations',
    description:
      'Event logistics, venue setup, resource management & on-ground operational coordination.',
  },
  'Marketing & PR Wing': {
    shortLabel: 'Marketing & PR',
    description:
      'Public relations, campus promotions, sponsorship outreach & external communications.',
  },
  'Finance Wing': {
    shortLabel: 'Finance',
    description:
      'Event budgeting, expense tracking, sponsorship accounts & financial coordination.',
  },
  'Events Wing': {
    shortLabel: 'Events',
    description:
      'Event planning, stage execution, programme coordination & on-campus activities.',
  },
  'Anchoring Wing': {
    shortLabel: 'Anchoring',
    description:
      'Event hosting, stage compering, programme scripting & audience engagement.',
  },
};

const COUNCIL_SIGNATURE_TITLES: Record<string, string> = {
  // Documents & Tech Wing
  'tm-exec-docs-tech': 'Docs & Tech Architect',
  'tm-exec-puja-pal': 'Archive & Records Lead',
  'tm-exec-aish-jain': 'Editorial & Minutes Desk',
  'tm-exec-aayan-koradia': 'Digital & AV Systems',
  // Social Media Wing
  'tm-exec-minakshi-shaw': 'Digital Voice & Strategy',
  'tm-exec-devarsh-mohile': 'Reels & Motion Creator',
  'tm-exec-sidak-saini': 'Live Stories & Coverage',
  'tm-exec-teesha-tawde': 'Feed & Grid Curator',
  // Creatives & Design Wing
  'tm-exec-krti-nagdev': 'Visual Identity & Posters',
  'tm-exec-diya-bhansali': 'Layout & Typography',
  'tm-exec-dhanashree-naik': 'Campus Art & Standees',
  'tm-exec-shreya-gore': 'Graphics & Illustration',
  // Discipline Wing
  'tm-exec-jayti-savaj': 'Protocol & Hospitality',
  'tm-exec-joydip-mahajan': 'Auditorium & Flow Lead',
  'tm-exec-vedika-biradar': 'Conduct & Attendance',
  'tm-exec-mandar-dhuri': 'Field Safety & Transit',
  // Logistics & Operations Wing
  'tm-exec-adesh-gaikwad': 'Venue & Stage Readiness',
  'tm-exec-ketan-solanki': 'Inventory & Drive Kits',
  'tm-exec-hussain-dhilawala': 'On-Ground Operations',
  'tm-exec-pranay-umale': 'Backstage & Dispatch',
  // Marketing & PR Wing
  'tm-exec-om': 'Campus Buzz & Outreach',
  'tm-exec-vashu-gupta': 'Partnerships & NGO Desk',
  'tm-exec-rushil-shetty': 'Sponsorship & Campaigns',
  'tm-exec-aayush-vasat': 'Public Relations Desk',
  // Finance Wing
  'tm-exec-arya': 'Budget & Forecasting',
  'tm-exec-shaurya-sharma': 'Procurement & Funds',
  'tm-exec-rohan-udakant': 'Vouchers & Accounts',
  'tm-exec-harshvi-jain': 'Ledger & Audit Desk',
  // Events Wing
  'tm-exec-soham-mantri': 'Showflow & Execution',
  'tm-exec-omkar-soneone': 'Experience & Stage Ops',
  'tm-exec-araya-pednekar': 'Programme & Event Curation',
  // Anchoring Wing
  'tm-exec-riya-choudhary': 'Stage Host & Scripting',
  'tm-exec-ajay-yadav': 'Live Compere & Energy',
  'tm-exec-mariya-ansari': 'Ceremony Voice & Moderation',
  'tm-exec-kashvi-poojari': 'Dialogue & Audience Flow',
};

function getWingGridClass(count: number): string {
  if (count === 1) {
    return 'grid grid-cols-1 max-w-[280px] mx-auto gap-5';
  }
  if (count === 2) {
    return 'grid grid-cols-2 max-w-2xl mx-auto gap-3 sm:gap-6';
  }
  if (count === 3) {
    return 'grid grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto gap-3 sm:gap-6';
  }
  return 'grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6';
}

interface TeamHierarchySectionProps {
  members?: TeamMember[];
  copiedEmailId: string | null;
  onCopyEmail: (memberId: string, email: string) => void;
}

/* ---------- Uncropped Full-Size Portrait Stage (Never Crops to Neck Only) ---------- */
function FullPortraitFrame({
  src,
  alt,
  initials,
  aspectClass = 'aspect-[4/5]',
  tone = 'light',
  isProtected = false,
}: {
  src?: string;
  alt: string;
  initials: string;
  aspectClass?: string;
  tone?: 'light' | 'navy';
  isProtected?: boolean;
}) {
  const safeSrc = sanitizeImageUrl(src);
  const [failed, setFailed] = useState(!safeSrc);

  useEffect(() => {
    setFailed(!safeSrc);
  }, [safeSrc]);

  if (failed || !safeSrc) {
    return (
      <div
        className={`relative flex w-full flex-col items-center justify-center overflow-hidden ${aspectClass} ${
          tone === 'navy'
            ? 'bg-gradient-to-br from-[#132544] to-[#091325] text-[#E6C87D]'
            : 'bg-gradient-to-br from-[#F4EFE5] via-[#EDE5D7] to-[#E5DAC6] text-[#0F1E36]'
        }`}
        role="img"
        aria-label={alt}
      >
        <div
          className={`flex h-16 w-16 items-center justify-center rounded-full border font-serif text-xl font-semibold ${
            tone === 'navy'
              ? 'border-[#D4AF60]/45 bg-white/[0.06] text-[#E6C87D]'
              : 'border-[#8B6B2E]/35 bg-white/85 text-[#0F1E36]'
          }`}
        >
          {initials}
        </div>
        <p
          className={`mt-3 font-mono text-[10px] uppercase tracking-[0.14em] ${
            tone === 'navy' ? 'text-[#E6C87D]/75' : 'text-[#8B6B2E]'
          }`}
        >
          DLLE · Hinduja College
        </p>
      </div>
    );
  }

  return (
    <div
      onContextMenu={isProtected ? (e) => e.preventDefault() : undefined}
      className={`${isProtected ? 'protected-portrait-surface select-none ' : ''}relative w-full overflow-hidden ${aspectClass} ${
        tone === 'navy' ? 'bg-[#0B172C]' : 'bg-[#F3EEE4]'
      }`}
    >
      {/* Subtle color-matched ambient backdrop so full uncropped portraits sit edge-to-edge gracefully */}
      <img
        src={safeSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        referrerPolicy="no-referrer"
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full scale-115 object-cover blur-2xl opacity-45 saturate-90"
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${
          tone === 'navy' ? 'bg-[#081224]/35' : 'bg-[#FBF9F5]/30'
        }`}
      />
      <div className="relative z-10 h-full w-full">
        {isProtected ? (
          <ProtectedPortrait
            src={safeSrc}
            alt={alt}
            tone={tone}
            lazy
            onError={() => setFailed(true)}
          />
        ) : (
          <img
            src={safeSrc}
            alt={alt}
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            onError={() => setFailed(true)}
            className="h-full w-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        )}
      </div>
    </div>
  );
}

/* ---------- Graceful Hierarchy Stem Connector ---------- */
function HierarchyStem() {
  return (
    <div aria-hidden="true" className="my-10 sm:my-12 flex flex-col items-center">
      <span className="h-7 w-px bg-gradient-to-b from-[#0F1E36]/15 via-[#8B6B2E]/50 to-[#8B6B2E]/60" />
      <span className="h-2 w-2 rotate-45 border border-[#8B6B2E]/70 bg-[#FBF9F5]" />
      <span className="h-7 w-px bg-gradient-to-b from-[#8B6B2E]/60 via-[#8B6B2E]/35 to-transparent" />
    </div>
  );
}

/* ---------- Refined Centered Tier Masthead ---------- */
function TierMasthead({
  tierNo,
  title,
  subtitle,
  count,
}: {
  tierNo: string;
  title: string;
  subtitle: string;
  count: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
      className="mx-auto max-w-2xl text-center mb-8"
    >
      <p className="inline-flex items-center justify-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8B6B2E]">
        <span>Tier {tierNo}</span>
        <span aria-hidden="true" className="text-[#8B6B2E]/45">
          ·
        </span>
        <span className="tabular-nums">
          {count} {count === 1 ? 'Member' : 'Members'}
        </span>
      </p>
      <h3 className="mt-1.5 font-serif text-2xl sm:text-[28px] font-semibold tracking-[-0.01em] text-[#0F1E36] text-balance">
        {title}
      </h3>
      <p className="mt-1.5 text-xs sm:text-sm text-[#57534E] leading-relaxed">{subtitle}</p>
    </motion.div>
  );
}

/* ---------- Tiers 01 & 02: Regal Leadership Portrait Plaque ---------- */
function RegalLeadershipCard({
  member,
  index,
  copied,
  onCopyEmail,
  onInspectPhoto,
}: {
  member: TeamMember;
  index: number;
  copied: boolean;
  onCopyEmail: (memberId: string, email: string) => void;
  onInspectPhoto: () => void;
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.4, delay: index * 0.08, ease: EASE_OUT_EXPO }}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl heritage-navy-plaque border border-[#D4AF60]/40 text-[#FBF9F5] shadow-[0_14px_34px_-18px_rgba(10,20,38,0.72)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#E8C97E]/80 hover:shadow-[0_24px_48px_-18px_rgba(10,20,38,0.85)]"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2.5px] bg-gradient-to-r from-[#D4AF60]/30 via-[#F4DE9D] to-[#D4AF60]/30"
      />

      {/* Full-Size Portrait Frame */}
      <button
        type="button"
        onClick={onInspectPhoto}
        aria-label={`View full portrait of ${member.name}`}
        className="relative block w-full overflow-hidden text-left cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D4AF60]"
      >
        <FullPortraitFrame
          src={member.photo}
          alt={member.name}
          initials={member.initials}
          aspectClass="aspect-[4/4] sm:aspect-[4/4]"
          tone="navy"
          isProtected={member.group === 'Student Executives'}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4AF60]/50 bg-[#081224]/75 text-[#E8C97E] opacity-0 scale-90 transition-all duration-200 group-hover:opacity-100 group-hover:scale-100"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </span>
      </button>

      {/* Clean Editorial Bio Below Photo */}
      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6 text-center">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-[#E8C97E]">
            {member.role}
          </p>
          <h4 className="mt-1.5 font-serif text-xl sm:text-2xl font-semibold leading-snug text-[#FBF9F5] group-hover:text-[#F6E2A8] transition-colors">
            {member.name}
          </h4>
          <p className="mt-1 text-xs text-[#FBF9F5]/65">{member.streamOrDept}</p>
          <p className="mt-3 text-sm leading-relaxed text-[#FBF9F5]/82">{member.portfolio}</p>
        </div>

        <div className="mt-5 flex items-center justify-center gap-3 border-t border-white/12 pt-4">
          <button
            type="button"
            onClick={() => onCopyEmail(member.id, member.email)}
            className="inline-flex min-h-[40px] max-w-full items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3.5 py-1.5 font-mono text-[11px] text-[#E8C97E] hover:border-[#D4AF60]/65 hover:bg-white/[0.12] transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Email Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{member.email}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
}

/* ---------- Tiers 03, 04, 05, 06: Clean Full-Portrait Archival Member Card ---------- */
function ArchivalMemberCard({
  member,
  index,
  kicker,
  mobileKicker,
  designationCode,
  subtitle,
  showPortfolio = false,
  variant = 'default',
  onInspectPhoto,
}: {
  member: TeamMember;
  index: number;
  kicker: string;
  mobileKicker?: string;
  designationCode?: string;
  subtitle?: string;
  showPortfolio?: boolean;
  variant?: 'default' | 'faculty' | 'sm' | 'dsm';
  onInspectPhoto: () => void;
}) {
  const isCouncilLead = variant === 'sm' || variant === 'dsm';
  const hasWarmNameplate = isCouncilLead || variant === 'faculty';

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 16, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.38,
        delay: Math.min((index % 4) * 0.05, 0.2),
        ease: EASE_OUT_EXPO,
      }}
      onClick={onInspectPhoto}
      aria-label={`View full portrait and details for ${member.name}, ${member.role}`}
      className={`group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border text-center transition-all duration-300 ease-out hover:-translate-y-1.5 active:scale-[0.985] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B6B2E] focus-visible:ring-offset-2 ${
        variant === 'sm'
          ? 'border-[#8B6B2E]/28 bg-white shadow-[0_10px_28px_-14px_rgba(15,30,54,0.2)] hover:border-[#8B6B2E]/75 hover:shadow-[0_24px_42px_-16px_rgba(15,30,54,0.28)]'
          : variant === 'dsm' || variant === 'faculty'
            ? 'border-[#0F1E36]/18 bg-white shadow-[0_8px_24px_-14px_rgba(15,30,54,0.17)] hover:border-[#8B6B2E]/70 hover:shadow-[0_22px_38px_-16px_rgba(15,30,54,0.25)]'
            : 'border-[#0F1E36]/12 bg-white shadow-[0_4px_18px_-10px_rgba(15,30,54,0.14)] hover:border-[#8B6B2E]/65 hover:shadow-[0_22px_38px_-18px_rgba(15,30,54,0.24)]'
      }`}
    >
      {/* Top Engraved Crest Hairline */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 z-20 h-[2.5px] origin-center transition-transform duration-300 ease-out ${
          variant === 'sm'
            ? 'scale-x-100 bg-gradient-to-r from-[#0F1E36] via-[#D4AF60] to-[#0F1E36]'
            : variant === 'faculty'
              ? 'scale-x-100 bg-gradient-to-r from-[#0F1E36]/80 via-[#C69C45]/90 to-[#0F1E36]/80'
              : variant === 'dsm'
                ? 'scale-x-100 bg-gradient-to-r from-[#8B6B2E]/50 via-[#0F1E36] to-[#8B6B2E]/50'
                : 'scale-x-0 bg-gradient-to-r from-[#0F1E36] via-[#C69C45] to-[#0F1E36] group-hover:scale-x-100'
        }`}
      />

      {/* Full-Size Uncropped Portrait (Zero Text Blocking the Photo!) */}
      <div className="relative w-full overflow-hidden border-b border-[#0F1E36]/10">
        <FullPortraitFrame
          src={member.photo}
          alt={member.name}
          initials={member.initials}
          aspectClass="aspect-[4/5]"
          tone="light"
          isProtected={member.group === 'Student Executives'}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2.5 top-2.5 z-20 flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4AF60]/50 bg-[#0A1426]/75 text-[#E8C97E] opacity-0 scale-90 transition-all duration-200 ease-out group-hover:opacity-100 group-hover:scale-100"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </span>
      </div>

      {/* Warm Crisp Archival Nameplate Beneath Portrait */}
      <div
        className={`flex flex-1 flex-col justify-between px-2.5 py-3 sm:px-4 sm:py-4 ${
          hasWarmNameplate ? 'bg-gradient-to-b from-[#FCF9F2] to-white' : ''
        }`}
      >
        <div>
          <div className="flex items-center justify-center gap-1.5 sm:gap-2 min-w-0">
            <span
              aria-hidden="true"
              className="hidden sm:block h-px w-3 shrink-0 bg-[#C69C45]/60 transition-all duration-300 group-hover:w-5 group-hover:bg-[#8B6B2E]"
            />
            <p className="font-mono text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.06em] sm:tracking-[0.12em] text-[#8B6B2E] truncate">
              {designationCode && (
                <span className="font-bold text-[#0F1E36]">{designationCode} · </span>
              )}
              {mobileKicker ? (
                <>
                  <span className="sm:hidden">{mobileKicker}</span>
                  <span className="hidden sm:inline">{kicker}</span>
                </>
              ) : (
                kicker
              )}
            </p>
            <span
              aria-hidden="true"
              className="hidden sm:block h-px w-3 shrink-0 bg-[#C69C45]/60 transition-all duration-300 group-hover:w-5 group-hover:bg-[#8B6B2E]"
            />
          </div>
          <h4 className="mt-1 sm:mt-1.5 font-serif text-[14.5px] sm:text-lg font-semibold leading-snug text-[#0F1E36] group-hover:text-[#8B6B2E] transition-colors">
            {member.name}
          </h4>
          {subtitle && (
            <p className="mt-0.5 font-mono text-[9.5px] sm:text-[10.5px] font-medium uppercase tracking-[0.09em] sm:tracking-[0.12em] text-[#57534E]/85 truncate">
              {subtitle}
            </p>
          )}
        </div>

        {showPortfolio && (
          <p
            className={`hidden sm:line-clamp-2 text-xs leading-relaxed text-[#57534E] ${
              hasWarmNameplate ? 'mt-2.5 border-t border-[#0F1E36]/8 pt-2.5' : 'mt-1.5'
            }`}
          >
            {member.portfolio}
          </p>
        )}
      </div>
    </motion.button>
  );
}

interface MemberLightboxState {
  groupTitle: string;
  members: TeamMember[];
  index: number;
}

function MemberLightbox({
  state,
  copiedEmailId,
  onCopyEmail,
  onChangeIndex,
  onClose,
}: {
  state: MemberLightboxState | null;
  copiedEmailId: string | null;
  onCopyEmail: (memberId: string, email: string) => void;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
}) {
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (!state) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && state.members.length > 1) {
        onChangeIndex((state.index + 1) % state.members.length);
      } else if (e.key === 'ArrowLeft' && state.members.length > 1) {
        onChangeIndex((state.index - 1 + state.members.length) % state.members.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [state, onChangeIndex, onClose]);

  if (!state) return null;

  const current = state.members[state.index];
  if (!current) return null;

  const safeSrc = sanitizeImageUrl(current.photo);
  const copied = copiedEmailId === current.id;
  const goPrev = () =>
    onChangeIndex((state.index - 1 + state.members.length) % state.members.length);
  const goNext = () => onChangeIndex((state.index + 1) % state.members.length);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex flex-col heritage-gallery-dark text-[#FBF9F5]"
      role="dialog"
      aria-modal="true"
      aria-label={`Portrait viewer: ${current.name}`}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const delta = e.changedTouches[0].clientX - touchStartX.current;
        if (Math.abs(delta) > 45 && state.members.length > 1) {
          if (delta < 0) goNext();
          else goPrev();
        }
        touchStartX.current = null;
      }}
    >
      {/* Top Bar */}
      <div className="relative flex h-14 items-center justify-between gap-3 border-b border-[#D4AF60]/25 bg-[#060D1A]/85 backdrop-blur-md px-4 sm:px-6 shrink-0">
        <p className="font-mono text-xs text-[#E2C174] tabular-nums truncate">
          {String(state.index + 1).padStart(2, '0')} / {String(state.members.length).padStart(2, '0')}
          <span className="text-white/45 mx-2">·</span>
          <span className="text-[#FBF9F5]/85">{state.groupTitle}</span>
        </p>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close portrait viewer"
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-white/85 hover:bg-white/15 hover:text-white transition-colors cursor-pointer shrink-0"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Main Enlarged Full Portrait & Description Stage */}
      <div
        className="relative flex flex-1 items-center justify-center p-4 sm:px-16 sm:py-6 overflow-y-auto"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {state.members.length > 1 && (
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous member"
            className="hidden sm:flex absolute left-4 lg:left-7 z-10 h-11 w-11 items-center justify-center rounded-full border border-[#D4AF60]/40 bg-[#0A1426]/80 text-[#E2C174] hover:bg-[#132645] hover:border-[#F0D58F] transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        )}

        <div className="max-w-3xl w-full flex flex-col items-center my-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
              className="w-full flex flex-col items-center"
            >
              <div className="inline-flex max-w-full rounded-xl bg-[#FBF9F5] p-2 sm:p-2.5 border border-[#D4AF60]/45 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.85)]">
                <div className="overflow-hidden rounded-lg bg-[#0A1426] flex items-center justify-center">
                  {safeSrc ? (
                    <div className="h-[58dvh] sm:h-[66dvh] w-[88vw] sm:w-[560px] lg:w-[680px] max-w-[92vw]">
                      {current.group === 'Student Executives' ? (
                        <ProtectedPortrait
                          src={safeSrc}
                          alt={current.name}
                          tone="navy"
                          lazy={false}
                        />
                      ) : (
                        <img
                          src={safeSrc}
                          alt={current.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-contain"
                        />
                      )}
                    </div>
                  ) : (
                    <div className="flex h-64 w-64 items-center justify-center font-serif text-3xl font-semibold text-[#E2C174]">
                      {current.initials}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 w-full max-w-2xl text-center px-2">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#E2C174]">
                  {current.group === 'Student Managers'
                    ? `S.M. · Student Manager${current.streamOrDept ? ` · ${current.streamOrDept}` : ''}`
                    : current.group === 'Deputy Student Managers'
                      ? `D.S.M. · Deputy Student Manager${current.streamOrDept ? ` · ${current.streamOrDept}` : ''}`
                      : COUNCIL_SIGNATURE_TITLES[current.id]
                        ? `${COUNCIL_SIGNATURE_TITLES[current.id]} · ${current.streamOrDept}`
                        : `${current.role}${current.streamOrDept ? ` · ${current.streamOrDept}` : ''}`}
                </p>
                <h3 className="mt-1.5 font-serif text-2xl sm:text-3xl font-semibold text-[#FBF9F5] leading-snug">
                  {current.name}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-[#FBF9F5]/85 leading-relaxed">
                  {current.portfolio}
                </p>
                <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-[#FBF9F5]/70">
                  <span>{current.officeHours}</span>
                  <button
                    type="button"
                    onClick={() => onCopyEmail(current.id, current.email)}
                    className="inline-flex min-h-[38px] max-w-full items-center gap-1.5 rounded-md border border-white/15 bg-white/[0.06] px-3 py-1 font-mono text-[11px] text-[#FBF9F5] hover:border-[#D4AF60]/60 hover:bg-white/[0.12] transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#E2C174] shrink-0" aria-hidden="true" />
                        <span>Email Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-[#E2C174] shrink-0" aria-hidden="true" />
                        <span className="truncate">{current.email}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {state.members.length > 1 && (
          <button
            type="button"
            onClick={goNext}
            aria-label="Next member"
            className="hidden sm:flex absolute right-4 lg:right-7 z-10 h-11 w-11 items-center justify-center rounded-full border border-[#D4AF60]/40 bg-[#0A1426]/80 text-[#E2C174] hover:bg-[#132645] hover:border-[#F0D58F] transition-colors cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Mobile Prev / Next Quick Bar */}
      {state.members.length > 1 && (
        <div className="flex sm:hidden items-center justify-between gap-2.5 border-t border-white/10 bg-[#050B16]/90 px-4 py-3 pb-safe shrink-0">
          <button
            type="button"
            onClick={goPrev}
            className="flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] text-xs font-semibold text-white cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4 text-[#E2C174]" aria-hidden="true" />
            <span>Previous</span>
          </button>
          <button
            type="button"
            onClick={goNext}
            className="flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] text-xs font-semibold text-white cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4 text-[#E2C174]" aria-hidden="true" />
          </button>
        </div>
      )}
    </motion.div>
  );
}

export function TeamHierarchySection({
  members,
  copiedEmailId,
  onCopyEmail,
}: TeamHierarchySectionProps) {
  const roster = members ?? TEAM_MEMBERS;
  const [activeFilter, setActiveFilter] = useState<HierarchyFilter>('All');
  const [activeWingFilter, setActiveWingFilter] = useState<string>('All');
  const [collapsedWings, setCollapsedWings] = useState<Record<string, boolean>>({});
  const [lightboxState, setLightboxState] = useState<MemberLightboxState | null>(null);

  const tiers = useMemo(() => {
    const patrons = roster.filter(
      (m) => m.group === 'Leadership & Faculty' && m.role.includes('Principal')
    );
    const conveners = roster.filter(
      (m) => m.group === 'Leadership & Faculty' && m.role.includes('Convener')
    );
    const faculty = roster.filter(
      (m) =>
        m.group === 'Leadership & Faculty' &&
        !m.role.includes('Principal') &&
        !m.role.includes('Convener')
    );
    const studentManagers = roster.filter((m) => m.group === 'Student Managers');
    const deputyManagers = roster.filter((m) => m.group === 'Deputy Student Managers');
    const studentExecutives = roster.filter((m) => m.group === 'Student Executives');

    const wingMap = new Map<string, TeamMember[]>();
    for (const exec of studentExecutives) {
      const wingName = exec.streamOrDept || 'Other Wing';
      const existing = wingMap.get(wingName);
      if (existing) {
        existing.push(exec);
      } else {
        wingMap.set(wingName, [exec]);
      }
    }

    const executiveWings = Array.from(wingMap.entries()).map(([name, members], index) => {
      const meta = EXECUTIVE_WING_META[name];
      return {
        wingNo: String(index + 1).padStart(2, '0'),
        name,
        shortLabel: meta?.shortLabel ?? name.replace(/\s+Wing$/i, ''),
        description: meta?.description ?? members[0]?.portfolio ?? '',
        members,
      };
    });

    return {
      patrons,
      conveners,
      faculty,
      studentManagers,
      deputyManagers,
      studentExecutives,
      executiveWings,
    };
  }, [roster]);

  const visibleExecutiveWings = useMemo(() => {
    if (activeWingFilter === 'All') return tiers.executiveWings;
    return tiers.executiveWings.filter((wing) => wing.name === activeWingFilter);
  }, [tiers.executiveWings, activeWingFilter]);

  const toggleWing = (wingName: string) => {
    setCollapsedWings((prev) => ({
      ...prev,
      [wingName]: !prev[wingName],
    }));
  };

  const showLeadership = activeFilter === 'All' || activeFilter === 'Leadership & Faculty';
  const showStudentManagers = activeFilter === 'All' || activeFilter === 'Student Managers';
  const showDeputyManagers = activeFilter === 'All' || activeFilter === 'Deputy Student Managers';
  const showStudentExecutives = activeFilter === 'All' || activeFilter === 'Student Executives';
  const deskCopied = copiedEmailId === 'dlle-team-desk';

  return (
    <section id="team" className="scroll-mt-16 heritage-linen-surface">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        {/* Graceful Centered Editorial Masthead & Single Clean Hierarchy Switcher */}
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#8B6B2E]">
            Institutional Governance · Academic Year 2026–27
          </p>
          <h2 className="mt-2.5 font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-[-0.015em] text-[#0F1E36] text-balance leading-tight">
            DLLE Leadership &amp; Student Council
          </h2>
          <p className="mt-3 text-sm sm:text-[15px] text-[#57534E] leading-relaxed">
            From our Institutional Patrons, Unit Conveners, and Faculty Committee to the Student
            Managers, Deputy Student Managers, and Department Wings driving every initiative.
          </p>

          {/* Single Unified Tier Switcher (no redundant stacked nav bars) */}
          <div className="mt-8 flex justify-center">
            <div
              role="tablist"
              aria-label="Filter institutional hierarchy"
              className="inline-flex max-w-full items-center gap-1 overflow-x-auto no-scrollbar rounded-xl border border-[#0F1E36]/12 bg-white p-1.5 shadow-[0_4px_16px_-10px_rgba(15,30,54,0.14)]"
            >
              {HIERARCHY_TABS.map((tab) => {
                const active = activeFilter === tab.id;
                const count =
                  tab.id === 'All'
                    ? roster.length
                    : roster.filter((m) => m.group === tab.id).length;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveFilter(tab.id)}
                    className={`relative min-h-[38px] rounded-lg px-3.5 py-2 text-xs sm:text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                      active ? 'text-[#FBF9F5]' : 'text-[#57534E] hover:text-[#0F1E36]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="hierarchy-active-tab"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-lg bg-[#0F1E36]"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">
                      {tab.label}{' '}
                      <span className={active ? 'text-[#E8C97E]' : 'text-[#8B6B2E]'}>
                        ({count})
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Smoothly Animated Hierarchy Pyramid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeFilter}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
            className="mt-12 sm:mt-14"
          >
            {/* ==================== TIERS 01 – 03: PATRONS, CONVENERS & FACULTY ==================== */}
            {showLeadership && (
              <div>
                <TierMasthead
                  tierNo="01"
                  title="Institutional Patrons"
                  subtitle="Principal & Chief Patron and Vice-Principal guiding the Autonomous college’s extension mission."
                  count={tiers.patrons.length}
                />
                <div className="mx-auto max-w-4xl grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 items-stretch">
                  {tiers.patrons.map((member, idx) => (
                    <RegalLeadershipCard
                      key={member.id}
                      member={member}
                      index={idx}
                      copied={copiedEmailId === member.id}
                      onCopyEmail={onCopyEmail}
                      onInspectPhoto={() =>
                        setLightboxState({
                          groupTitle: 'Institutional Patrons',
                          members: tiers.patrons,
                          index: idx,
                        })
                      }
                    />
                  ))}
                </div>

                <HierarchyStem />

                <TierMasthead
                  tierNo="02"
                  title="DLLE Unit Conveners"
                  subtitle="Official University of Mumbai DLLE coordination, academic governance, and unit mentorship."
                  count={tiers.conveners.length}
                />
                <div className="mx-auto max-w-4xl grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 items-stretch">
                  {tiers.conveners.map((member, idx) => (
                    <RegalLeadershipCard
                      key={member.id}
                      member={member}
                      index={idx}
                      copied={copiedEmailId === member.id}
                      onCopyEmail={onCopyEmail}
                      onInspectPhoto={() =>
                        setLightboxState({
                          groupTitle: 'DLLE Unit Conveners',
                          members: tiers.conveners,
                          index: idx,
                        })
                      }
                    />
                  ))}
                </div>

                <HierarchyStem />

                <TierMasthead
                  tierNo="03"
                  title="DLLE Faculty Committee"
                  subtitle="Aided & Self-Finance faculty coordinators mentoring extension projects and field audits."
                  count={tiers.faculty.length}
                />
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 items-stretch">
                  {tiers.faculty.map((member, idx) => (
                    <ArchivalMemberCard
                      key={member.id}
                      member={member}
                      index={idx}
                      kicker={member.role}
                      showPortfolio
                      variant="faculty"
                      onInspectPhoto={() =>
                        setLightboxState({
                          groupTitle: 'DLLE Faculty Committee',
                          members: tiers.faculty,
                          index: idx,
                        })
                      }
                    />
                  ))}
                </div>
              </div>
            )}

            {/* ==================== TIER 04: STUDENT MANAGERS (S.M.) ==================== */}
            {showStudentManagers && (
              <div>
                {showLeadership && <HierarchyStem />}
                <TierMasthead
                  tierNo="04"
                  title="Student Managers (S.M.)"
                  subtitle="Senior student leaders overseeing volunteer cohorts, training programmes, and festival contingents."
                  count={tiers.studentManagers.length}
                />
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 items-stretch">
                  {tiers.studentManagers.map((member, idx) => (
                    <ArchivalMemberCard
                      key={member.id}
                      member={member}
                      index={idx}
                      designationCode="S.M."
                      kicker="Student Manager"
                      mobileKicker="Student Mgr"
                      subtitle={member.streamOrDept}
                      showPortfolio
                      variant="sm"
                      onInspectPhoto={() =>
                        setLightboxState({
                          groupTitle: 'Student Managers (S.M.)',
                          members: tiers.studentManagers,
                          index: idx,
                        })
                      }
                    />
                  ))}
                </div>
              </div>
            )}

            {/* ==================== TIER 05: DEPUTY STUDENT MANAGERS (D.S.M.) ==================== */}
            {showDeputyManagers && (
              <div>
                {(showLeadership || showStudentManagers) && <HierarchyStem />}
                <TierMasthead
                  tierNo="05"
                  title="Deputy Student Managers (D.S.M.)"
                  subtitle="Field execution, batch coordination, attendance discipline, and community drive operations."
                  count={tiers.deputyManagers.length}
                />
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 items-stretch">
                  {tiers.deputyManagers.map((member, idx) => (
                    <ArchivalMemberCard
                      key={member.id}
                      member={member}
                      index={idx}
                      designationCode="D.S.M."
                      kicker="Deputy Student Manager"
                      mobileKicker="Deputy S.M."
                      subtitle={member.streamOrDept}
                      showPortfolio
                      variant="dsm"
                      onInspectPhoto={() =>
                        setLightboxState({
                          groupTitle: 'Deputy Student Managers (D.S.M.)',
                          members: tiers.deputyManagers,
                          index: idx,
                        })
                      }
                    />
                  ))}
                </div>
              </div>
            )}

            {/* ==================== TIER 06: STUDENT EXECUTIVES ==================== */}
            {showStudentExecutives && (
              <div id="student-executives" className="scroll-mt-20">
                {(showLeadership || showStudentManagers || showDeputyManagers) && (
                  <HierarchyStem />
                )}
                <TierMasthead
                  tierNo="06"
                  title="Student Executives"
                  subtitle="Nine specialized department wings powering Documents & Tech, Social Media, Creatives & Design, Discipline, Logistics & Operations, Marketing & PR, Finance, Events, and Anchoring."
                  count={tiers.studentExecutives.length}
                />

                {/* Centered Department Wing Filter Bar */}
                <div className="mb-10 flex justify-center">
                  <div
                    role="tablist"
                    aria-label="Filter student executives by department wing"
                    className="inline-flex max-w-full items-center gap-1 overflow-x-auto no-scrollbar rounded-xl border border-[#0F1E36]/12 bg-white p-1.5 shadow-[0_2px_12px_-8px_rgba(15,30,54,0.12)]"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={activeWingFilter === 'All'}
                      onClick={() => setActiveWingFilter('All')}
                      className={`relative inline-flex min-h-[36px] items-center rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                        activeWingFilter === 'All'
                          ? 'text-[#FBF9F5]'
                          : 'text-[#57534E] hover:text-[#0F1E36]'
                      }`}
                    >
                      {activeWingFilter === 'All' && (
                        <motion.span
                          layoutId="wing-active-tab"
                          transition={{ type: 'spring', stiffness: 440, damping: 35 }}
                          className="absolute inset-0 rounded-lg bg-[#0F1E36]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">
                        All Wings{' '}
                        <span
                          className={
                            activeWingFilter === 'All' ? 'text-[#E8C97E]' : 'text-[#8B6B2E]'
                          }
                        >
                          ({tiers.studentExecutives.length})
                        </span>
                      </span>
                    </button>
                    {tiers.executiveWings.map((wing) => {
                      const isSelected = activeWingFilter === wing.name;
                      return (
                        <button
                          key={wing.name}
                          type="button"
                          role="tab"
                          aria-selected={isSelected}
                          onClick={() => {
                            setActiveWingFilter(wing.name);
                            setCollapsedWings((prev) => ({ ...prev, [wing.name]: false }));
                          }}
                          className={`relative inline-flex min-h-[36px] items-center rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                            isSelected
                              ? 'text-[#FBF9F5]'
                              : 'text-[#57534E] hover:text-[#0F1E36]'
                          }`}
                        >
                          {isSelected && (
                            <motion.span
                              layoutId="wing-active-tab"
                              transition={{ type: 'spring', stiffness: 440, damping: 35 }}
                              className="absolute inset-0 rounded-lg bg-[#0F1E36]"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">
                            {wing.shortLabel}{' '}
                            <span className={isSelected ? 'text-[#E8C97E]' : 'text-[#8B6B2E]'}>
                              ({wing.members.length})
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Department Wing Chapters */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeWingFilter}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                    className="space-y-12"
                  >
                    {visibleExecutiveWings.map((wing) => {
                      const isCollapsed = Boolean(collapsedWings[wing.name]);
                      return (
                        <section key={wing.name} aria-label={wing.name}>
                          <button
                            type="button"
                            onClick={() => toggleWing(wing.name)}
                            aria-expanded={!isCollapsed}
                            className="group relative flex w-full items-end justify-between gap-4 border-b border-[#0F1E36]/14 pb-3.5 text-left transition-colors hover:border-[#8B6B2E]/65 cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                                <span className="font-mono text-xs font-semibold tracking-[0.14em] text-[#8B6B2E] tabular-nums">
                                  {wing.wingNo} /
                                </span>
                                <h4 className="font-serif text-xl sm:text-2xl font-semibold text-[#0F1E36] group-hover:text-[#8B6B2E] transition-colors">
                                  {wing.name}
                                </h4>
                              </div>
                              <p className="mt-1 text-xs sm:text-sm text-[#57534E] max-w-2xl">
                                {wing.description}
                              </p>
                            </div>

                            <div className="flex items-center gap-2.5 shrink-0 pb-0.5">
                              <span className="font-mono text-xs font-medium text-[#57534E] tabular-nums whitespace-nowrap">
                                {wing.members.length}{' '}
                                {wing.members.length === 1 ? 'Executive' : 'Executives'}
                              </span>
                              <span className="flex h-7 w-7 items-center justify-center rounded-md border border-[#0F1E36]/12 bg-white text-[#8B6B2E] transition-colors group-hover:border-[#8B6B2E]/55 group-hover:bg-[#FCF9F2]">
                                <ChevronDown
                                  className={`h-4 w-4 transition-transform duration-250 ease-out ${
                                    isCollapsed ? '-rotate-90' : 'rotate-0'
                                  }`}
                                  aria-hidden="true"
                                />
                              </span>
                            </div>
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute bottom-[-1px] left-0 h-[2px] w-16 bg-gradient-to-r from-[#8B6B2E] via-[#D4AF60] to-transparent transition-all duration-300 group-hover:w-28"
                            />
                          </button>

                          <AnimatePresence initial={false}>
                            {!isCollapsed && (
                              <motion.div
                                key={`${wing.name}-grid`}
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                                className="overflow-hidden"
                              >
                                <div className="pt-6">
                                  <div
                                    className={`${getWingGridClass(
                                      wing.members.length
                                    )} items-stretch`}
                                  >
                                    {wing.members.map((member, idx) => (
                                      <ArchivalMemberCard
                                        key={member.id}
                                        member={member}
                                        index={idx}
                                        kicker={
                                          COUNCIL_SIGNATURE_TITLES[member.id] ?? wing.shortLabel
                                        }
                                        onInspectPhoto={() =>
                                          setLightboxState({
                                            groupTitle: wing.name,
                                            members: wing.members,
                                            index: idx,
                                          })
                                        }
                                      />
                                    ))}
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </section>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Quiet Official DLLE Council Desk Footer Bar */}
        <div className="mt-16 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#0F1E36]/14 pt-6">
          <div className="flex items-start sm:items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#8B6B2E]/30 bg-white text-[#8B6B2E]">
              <Mail className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#8B6B2E]">
                Official DLLE Council Desk · Mon – Sat · 10:00 AM – 04:00 PM
              </p>
              <p className="mt-0.5 text-xs sm:text-sm text-[#57534E]">
                Tap any member portrait to inspect full details, or copy the official DLLE email.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onCopyEmail('dlle-team-desk', OFFICIAL_DLLE_EMAIL)}
            className="inline-flex min-h-[44px] w-full sm:w-auto max-w-full items-center justify-between sm:justify-center gap-2.5 rounded-lg border border-[#0F1E36]/15 bg-white px-4 py-2 font-mono text-xs font-medium text-[#0F1E36] hover:border-[#8B6B2E]/65 hover:bg-[#FBF9F5] transition-colors cursor-pointer shrink-0"
          >
            <span className="truncate">{OFFICIAL_DLLE_EMAIL}</span>
            <span className="inline-flex items-center gap-1 font-sans font-semibold text-[#8B6B2E] shrink-0">
              {deskCopied ? (
                <>
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {lightboxState && (
          <MemberLightbox
            state={lightboxState}
            copiedEmailId={copiedEmailId}
            onCopyEmail={onCopyEmail}
            onChangeIndex={(nextIndex) =>
              setLightboxState((prev) => (prev ? { ...prev, index: nextIndex } : null))
            }
            onClose={() => setLightboxState(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
