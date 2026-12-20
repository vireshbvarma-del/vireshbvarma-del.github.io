import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, ChevronDown, MapPin } from 'lucide-react';
import {
  COMMUNITY_VOICES,
  DLLE_OBJECTIVES,
  EXTENSION_ACTIVITY_MODES,
  EXTENSION_BENEFITS,
  PORTAL_FAQS,
  PROJECT_TRACK_DETAILS,
  ProjectCategoryGroup,
} from '../data/dlleData';
import { HeritageCrest } from './HeritageDecor';

type TrackCategoryFilter = 'All' | ProjectCategoryGroup;

const TRACK_CATEGORY_FILTERS: TrackCategoryFilter[] = [
  'All',
  'Vocational Career-Oriented',
  'Community-Oriented',
  'New Projects',
];

export function TracksGuideSection() {
  const [categoryFilter, setCategoryFilter] = useState<TrackCategoryFilter>('All');
  const [activeCode, setActiveCode] = useState(PROJECT_TRACK_DETAILS[0].code);
  const [showObjectives, setShowObjectives] = useState(false);

  const visibleTracks =
    categoryFilter === 'All'
      ? PROJECT_TRACK_DETAILS
      : PROJECT_TRACK_DETAILS.filter((t) => t.categoryGroup === categoryFilter);

  const activeTrack =
    visibleTracks.find((t) => t.code === activeCode) ?? visibleTracks[0] ?? PROJECT_TRACK_DETAILS[0];

  const handleSelectCategory = (cat: TrackCategoryFilter) => {
    setCategoryFilter(cat);
    const nextList =
      cat === 'All'
        ? PROJECT_TRACK_DETAILS
        : PROJECT_TRACK_DETAILS.filter((t) => t.categoryGroup === cat);
    if (nextList.length > 0 && !nextList.some((t) => t.code === activeCode)) {
      setActiveCode(nextList[0].code);
    }
  };

  return (
    <section
      id="tracks"
      className="relative scroll-mt-16 overflow-hidden heritage-navy-plaque text-[#FBF9F5] border-y border-[#D4AF60]/25"
    >
      <HeritageCrest
        variant="watermark"
        className="pointer-events-none absolute -right-12 top-16 h-72 w-72 opacity-[0.04]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-22">
        {/* Section Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#E2C174]">
              University of Mumbai Extension Framework
            </p>
            <h2 className="mt-2.5 font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.12] tracking-[-0.015em] text-[#FBF9F5]">
              10 Extension Work{' '}
              <span className="italic font-medium text-[#E2C174]">
                Projects &amp; Initiatives
              </span>
            </h2>
            <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#FBF9F5]/80">
              Explore the ten official University of Mumbai DLLE project tracks through which
              Hinduja College undergraduates drive career research, community outreach, civic
              awareness, and environmental action across Mumbai.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowObjectives((prev) => !prev)}
            aria-expanded={showObjectives}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-[#D4AF60]/40 bg-white/[0.05] px-4 py-2 text-xs sm:text-sm font-semibold text-[#FBF9F5] hover:border-[#E2C174] hover:bg-white/[0.10] transition-colors shrink-0 cursor-pointer"
          >
            <span>
              {showObjectives ? 'Hide DLLE Objectives' : 'View Official Objectives & Outcomes'}
            </span>
            <ChevronDown
              className={`h-4 w-4 text-[#E2C174] transition-transform duration-200 ${
                showObjectives ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Collapsible Official Objectives, Outcomes & 10 Program Activity Modes */}
        <AnimatePresence initial={false}>
          {showObjectives && (
            <motion.div
              key="dlle-objectives"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="overflow-hidden"
            >
              <div className="mt-7 rounded-lg border border-white/15 bg-[#0A1527] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7">
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#E2C174]">
                    Official DLLE Objectives
                  </p>
                  <ul className="mt-4 space-y-3 text-sm text-[#FBF9F5]/90 leading-relaxed">
                    {DLLE_OBJECTIVES.map((obj, idx) => (
                      <li key={obj} className="flex gap-3">
                        <span className="font-mono text-xs font-medium text-[#E2C174] pt-0.5 tabular-nums shrink-0">
                          {idx + 1}.
                        </span>
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-5 space-y-5 lg:border-l lg:border-white/12 lg:pl-7">
                  <div>
                    <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#E2C174]">
                      Key Student Development Outcomes
                    </p>
                    <ul className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 text-sm text-[#FBF9F5]/90">
                      {EXTENSION_BENEFITS.map((benefit) => (
                        <li key={benefit} className="flex items-start gap-2.5">
                          <CheckCircle2
                            className="h-4 w-4 text-[#E2C174] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="border-t border-white/12 pt-4">
                    <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#E2C174]">
                      10 Approved Activity Formats
                    </p>
                    <p className="mt-2 text-xs sm:text-sm text-[#FBF9F5]/75 leading-relaxed">
                      {EXTENSION_ACTIVITY_MODES.join(' · ')}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 10 Official Extension Work Projects Selector + Parchment Detail Card */}
        <div className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#E2C174]">
              Explore All 10 Extension Work Projects
            </p>
            <div
              role="group"
              aria-label="Filter project categories"
              className="flex max-w-full items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
            >
              {TRACK_CATEGORY_FILTERS.map((cat) => {
                const active = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleSelectCategory(cat)}
                    className={`relative min-h-[40px] rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'text-[#0F1E36]'
                        : 'border border-white/15 bg-white/[0.05] text-[#FBF9F5]/80 hover:border-[#D4AF60]/45 hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="track-category-active"
                        transition={{ type: 'spring', stiffness: 440, damping: 35 }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-md bg-[#D4AF60]"
                      />
                    )}
                    <span className="relative z-10">
                      {cat === 'All' ? 'All Categories (10)' : cat}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            role="tablist"
            aria-label="DLLE project tracks"
            className="mt-4 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
          >
            {visibleTracks.map((track) => {
              const active = track.code === activeTrack.code;
              return (
                <button
                  key={track.code}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCode(track.code)}
                  className={`relative min-h-[40px] rounded-md px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors active:scale-[0.97] cursor-pointer ${
                    active
                      ? 'text-[#0F1E36]'
                      : 'border border-white/15 bg-white/[0.05] text-[#FBF9F5]/82 hover:border-[#D4AF60]/50 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="track-tab-active"
                      transition={{ type: 'spring', stiffness: 430, damping: 34 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-md bg-[#FBF9F5] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">
                    <span
                      className={`font-mono text-[11px] mr-1.5 ${
                        active ? 'text-[#8B6B2E]' : 'text-[#E2C174]'
                      }`}
                    >
                      {track.code}
                    </span>
                    <span>{track.name}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Crisp Warm-Parchment Sheet over Deep Navy */}
          <div className="relative mt-5 overflow-hidden rounded-xl border border-[#D4AF60]/40 bg-[#FBF9F5] text-[#1A1A1A] p-6 sm:p-9 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.6)]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTrack.code}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="relative grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10"
              >
                <div className="lg:col-span-5 flex flex-col justify-between">
                  <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#8B6B2E]">
                      {activeTrack.categoryGroup} · Code {activeTrack.code}
                    </p>
                    <h3 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#0F1E36] leading-tight">
                      {activeTrack.name}
                    </h3>
                    <p className="heritage-dropcap mt-4 text-sm sm:text-[15px] leading-[1.78] text-[#1A1A1A]">
                      {activeTrack.focus}
                    </p>
                    <p className="mt-4 text-xs sm:text-sm text-[#57534E] leading-relaxed">
                      <span className="font-semibold text-[#0F1E36]">Ideal for:</span>{' '}
                      {activeTrack.idealFor}
                    </p>
                  </div>

                  <div className="mt-6 pt-5 border-t border-[#0F1E36]/12">
                    <p className="flex items-start gap-2 text-xs text-[#57534E] leading-relaxed">
                      <MapPin className="h-4 w-4 text-[#8B6B2E] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>
                        Enquire in person at the DLLE Desk (Sadhana House, Worli Campus) to explore
                        the <strong className="text-[#0F1E36]">{activeTrack.code}</strong> track.
                      </span>
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-7 flex flex-col justify-between space-y-6 lg:border-l lg:border-[#0F1E36]/12 lg:pl-9">
                  <div>
                    <h4 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#8B6B2E]">
                      Activities Carried Out by Students
                    </h4>
                    <ul className="mt-3.5 space-y-3 text-sm text-[#1A1A1A]">
                      {activeTrack.activities.map((activity, idx) => (
                        <li key={activity} className="flex gap-3 leading-relaxed">
                          <span className="font-mono text-xs font-semibold text-[#8B6B2E] pt-0.5 tabular-nums shrink-0">
                            {idx + 1}.
                          </span>
                          <span>{activity}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-md heritage-navy-plaque px-5 py-4 border border-[#D4AF60]/30 text-[#FBF9F5]">
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#E2C174]">
                      Project Showcase &amp; Outcomes
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-[#FBF9F5]">
                      {activeTrack.deliverable}
                    </p>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

export function VoicesAndFaqSection() {
  const [openFaqId, setOpenFaqId] = useState<string | null>(PORTAL_FAQS[0].id);

  return (
    <section id="faq" className="scroll-mt-16 border-t border-[#0F1E36]/10 heritage-stone-bg">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-22">
        {/* Student & Community Voices */}
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#8B6B2E]">
            Student &amp; Community Voices
          </p>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold tracking-[-0.015em] text-[#0F1E36]">
            Reflections from the Field
          </h2>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {COMMUNITY_VOICES.map((voice, idx) => {
              const isFeatured = idx === 1;
              const initials = voice.author
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((part) => part[0]?.toUpperCase() ?? '')
                .join('');
              return (
                <blockquote
                  key={voice.id}
                  className={`flex flex-col justify-between rounded-lg border p-6 sm:p-7 ${
                    isFeatured
                      ? 'heritage-navy-plaque border-[#D4AF60]/35 text-[#FBF9F5]'
                      : 'heritage-card-paper border-[#0F1E36]/12 text-[#1A1A1A]'
                  }`}
                >
                  <div>
                    <span
                      aria-hidden="true"
                      className={`block font-serif text-4xl leading-none select-none ${
                        isFeatured ? 'text-[#E2C174]/75' : 'text-[#8B6B2E]/50'
                      }`}
                    >
                      &ldquo;
                    </span>
                    <p
                      className={`mt-1 font-serif text-[16px] sm:text-[17px] italic leading-[1.7] ${
                        isFeatured ? 'text-[#FBF9F5]/95' : 'text-[#1A1A1A]'
                      }`}
                    >
                      {voice.quote}
                    </p>
                  </div>
                  <footer
                    className={`mt-6 flex items-center gap-3.5 border-t pt-4 ${
                      isFeatured ? 'border-white/15' : 'border-[#0F1E36]/10'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border font-serif text-sm font-semibold ${
                        isFeatured
                          ? 'border-[#E2C174]/50 bg-white/[0.08] text-[#E2C174]'
                          : 'border-[#8B6B2E]/35 bg-[#FBF9F5] text-[#0F1E36]'
                      }`}
                    >
                      {initials}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-semibold truncate ${
                          isFeatured ? 'text-[#FBF9F5]' : 'text-[#0F1E36]'
                        }`}
                      >
                        {voice.author}
                      </p>
                      <p
                        className={`mt-0.5 text-xs font-medium truncate ${
                          isFeatured ? 'text-[#E2C174]' : 'text-[#8B6B2E]'
                        }`}
                      >
                        {voice.role}
                      </p>
                    </div>
                  </footer>
                </blockquote>
              );
            })}
          </div>
        </div>

        {/* Quick Frequently Asked Questions */}
        <div className="mt-16 sm:mt-20 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#8B6B2E]">
              For Visitors, Students &amp; Parents
            </p>
            <h3 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold tracking-[-0.015em] text-[#0F1E36]">
              Frequently Asked Questions
            </h3>
            <p className="mt-3 text-sm text-[#57534E] leading-relaxed">
              Quick answers about K.P.B. Hinduja College DLLE, our 10 extension projects, and
              community initiatives.
            </p>
          </div>

          <div className="lg:col-span-8 overflow-hidden rounded-lg border border-[#0F1E36]/12 bg-white shadow-xs divide-y divide-[#0F1E36]/10">
            {PORTAL_FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="px-5 sm:px-6">
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    aria-expanded={isOpen}
                    className="flex min-h-[58px] w-full items-center justify-between gap-4 py-4 text-left cursor-pointer group"
                  >
                    <span className="font-serif text-base sm:text-lg font-semibold text-[#0F1E36] group-hover:text-[#8B6B2E] transition-colors leading-snug">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#8B6B2E] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#0F1E36]' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key={`faq-ans-${faq.id}`}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        className="overflow-hidden"
                      >
                        <div className="pb-5 pr-6 text-sm leading-relaxed text-[#57534E]">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
