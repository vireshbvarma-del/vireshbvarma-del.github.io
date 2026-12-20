import { ArrowUpRight, Calendar, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { EventCategory, EventItem } from '../data/dlleData';
import { EditorialImage } from './EditorialImage';
import { RevealOnScroll } from './HeritageDecor';

export interface CategoryBreakdownItem {
  category: EventCategory;
  total: number;
  completed: number;
  upcoming: number;
}

interface EventPulseSummaryCardProps {
  cycleLabel?: string;
  totalEvents: number;
  completedCount: number;
  upcomingCount: number;
  totalParticipants: number;
  totalCreditHours?: number;
  categoryBreakdown: CategoryBreakdownItem[];
  maxCategoryCount: number;
  activeFilter: string;
  onSelectCategory: (category: EventCategory | 'All') => void;
}

export function EventPulseSummaryCard({
  cycleLabel = 'Academic Cycle 2026–27',
  totalEvents,
  completedCount,
  upcomingCount,
  totalParticipants,
  totalCreditHours = 0,
  categoryBreakdown,
  maxCategoryCount,
  activeFilter,
  onSelectCategory,
}: EventPulseSummaryCardProps) {
  const completionPct = totalEvents > 0 ? Math.round((completedCount / totalEvents) * 100) : 0;
  const r = 34;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - completionPct / 100);
  const showHoursMetric = totalParticipants === 0 && totalCreditHours > 0;

  return (
    <div className="mt-8 overflow-hidden rounded-xl border border-[#0F1E36]/15 bg-white shadow-[0_12px_32px_-20px_rgba(15,30,54,0.22)]">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Collegiate Navy Tally & Animated Gold Completion Ring */}
        <div className="lg:col-span-5 heritage-navy-plaque text-[#FBF9F5] p-6 sm:p-7 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#E2C174]">
                {cycleLabel} · Activity Tally
              </p>
              <h3 className="mt-2 font-serif text-2xl font-semibold text-[#FBF9F5] leading-snug">
                {totalEvents} Programmes Across Campus &amp; Mumbai
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm text-[#FBF9F5]/75 leading-relaxed">
                Select any category on the right to filter its drives and official records.
              </p>
            </div>

            {/* Animated Heritage Gold Completion Ring */}
            <div className="relative h-20 w-20 shrink-0 hidden sm:block">
              <svg viewBox="0 0 84 84" className="h-full w-full -rotate-90" aria-hidden="true">
                <circle
                  cx="42"
                  cy="42"
                  r={r}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.14)"
                  strokeWidth="5"
                />
                <motion.circle
                  cx="42"
                  cy="42"
                  r={r}
                  fill="none"
                  stroke="#D4AF60"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  whileInView={{ strokeDashoffset: dashOffset }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
                />
              </svg>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-serif text-base font-semibold leading-none text-[#FBF9F5] tabular-nums">
                  {completedCount}/{totalEvents}
                </span>
                <span className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.12em] text-[#E2C174]">
                  Done
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3 border-t border-white/12 pt-5">
            <div className="min-w-0">
              <p className="font-serif text-xl sm:text-3xl font-semibold text-[#E2C174] tabular-nums whitespace-nowrap">
                {completedCount}
              </p>
              <p className="mt-0.5 font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.08em] sm:tracking-[0.12em] text-[#FBF9F5]/75 truncate">
                Completed
              </p>
            </div>
            <div className="min-w-0 border-l border-white/12 pl-2.5 sm:pl-3">
              <p className="font-serif text-xl sm:text-3xl font-semibold text-[#FBF9F5] tabular-nums whitespace-nowrap">
                {showHoursMetric ? `${totalCreditHours}h` : upcomingCount}
              </p>
              <p className="mt-0.5 font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.08em] sm:tracking-[0.12em] text-[#FBF9F5]/75 truncate">
                {showHoursMetric ? 'Hours Logged' : 'Upcoming'}
              </p>
            </div>
            <div className="min-w-0 border-l border-white/12 pl-2.5 sm:pl-3">
              <p className="font-serif text-xl sm:text-3xl font-semibold text-[#FBF9F5] tabular-nums whitespace-nowrap">
                {showHoursMetric ? 'Jun–Mar' : `${totalParticipants}+`}
              </p>
              <p className="mt-0.5 font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.08em] sm:tracking-[0.12em] text-[#FBF9F5]/75 truncate">
                {showHoursMetric ? 'Term Span' : 'Volunteers'}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Interactive Category Breakdown Bars */}
        <div className="lg:col-span-7 p-6 sm:p-7 bg-white">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#0F1E36]/10">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8B6B2E]">
              Breakdown by Focus Area
            </p>
            {activeFilter !== 'All' && (
              <button
                type="button"
                onClick={() => onSelectCategory('All')}
                className="font-mono text-[11px] font-semibold text-[#0F1E36] underline underline-offset-4 hover:text-[#8B6B2E] cursor-pointer"
              >
                Show All ({totalEvents})
              </button>
            )}
          </div>

          <div className="mt-4 space-y-2.5">
            {categoryBreakdown
              .filter((item) => item.total > 0)
              .map((item) => {
                const widthPct =
                  item.total > 0 ? Math.max(12, Math.round((item.total / maxCategoryCount) * 100)) : 0;
                const isSelected = activeFilter === item.category;
                return (
                  <button
                    key={item.category}
                    type="button"
                    onClick={() => onSelectCategory(isSelected ? 'All' : item.category)}
                    className={`group flex w-full flex-col gap-1.5 rounded-md border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#0F1E36] bg-[#0F1E36]/[0.04]'
                        : 'border-[#0F1E36]/10 bg-[#FBF9F5]/60 hover:border-[#8B6B2E]/50 hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                      <span className="font-semibold text-[#0F1E36] group-hover:text-[#8B6B2E] transition-colors">
                        {item.category}
                      </span>
                      <span className="font-mono text-xs text-[#57534E] tabular-nums">
                        <strong className="text-[#0F1E36]">{item.total}</strong>{' '}
                        {item.total === 1 ? 'Event' : 'Events'}
                        {item.upcoming > 0 ? ` · ${item.upcoming} Upcoming` : ''}
                      </span>
                    </div>
                    <div
                      aria-hidden="true"
                      className="h-1.5 w-full overflow-hidden rounded-full bg-[#0F1E36]/10"
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isSelected ? 'bg-[#8B6B2E]' : 'bg-[#0F1E36]'
                        }`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== OFFICIAL ARCHIVAL EVENT REGISTER LEDGER ==================== */
interface EventArchiveLedgerProps {
  events: EventItem[];
  heading?: string;
  subheading?: string;
  onSelectEvent: (event: EventItem) => void;
}

export function EventArchiveLedger({
  events,
  heading = 'Official Event Management Register — Academic Year 2025–26',
  subheading = 'Verified University of Mumbai DLLE chronological log (June 2025 – March 2026). Select any programme to inspect full details and allotted credit hours.',
  onSelectEvent,
}: EventArchiveLedgerProps) {
  const totalHours = events.reduce((acc, ev) => acc + (ev.creditHours || 0), 0);

  return (
    <div className="mt-7 sm:mt-9 overflow-hidden rounded-xl border border-[#0F1E36]/15 bg-white shadow-[0_2px_12px_-6px_rgba(15,30,54,0.1)]">
      {/* Archival Ledger Masthead */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#0F1E36]/12 bg-[#FBF9F5] px-5 sm:px-7 py-5">
        <div className="min-w-0">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8B6B2E]">
            DLLE Departmental Record · Verified Log
          </p>
          <h3 className="mt-1 font-serif text-xl sm:text-2xl font-semibold text-[#0F1E36] leading-snug">
            {heading}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-[#57534E] leading-relaxed max-w-2xl">
            {subheading}
          </p>
        </div>

        <div className="flex items-center gap-5 shrink-0 font-mono text-xs tabular-nums border-t sm:border-t-0 border-[#0F1E36]/10 pt-3 sm:pt-0">
          <div>
            <p className="text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Entries</p>
            <p className="mt-0.5 text-base font-semibold text-[#0F1E36]">{events.length}</p>
          </div>
          <div className="h-7 w-px bg-[#0F1E36]/15" aria-hidden="true" />
          <div>
            <p className="text-[10px] uppercase tracking-[0.12em] text-[#57534E]">Total Hours</p>
            <p className="mt-0.5 text-base font-semibold text-[#8B6B2E]">{totalHours} hrs</p>
          </div>
        </div>
      </div>

      {/* Desktop Column Header */}
      <div className="hidden md:grid md:grid-cols-12 gap-4 border-b border-[#0F1E36]/12 bg-[#0F1E36]/[0.03] px-6 py-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E]">
        <div className="col-span-1">Sr.</div>
        <div className="col-span-2">Date</div>
        <div className="col-span-4">Event Programme</div>
        <div className="col-span-3">Venue</div>
        <div className="col-span-1 text-right">Hours</div>
        <div className="col-span-1 text-right">Record</div>
      </div>

      {/* Register Rows */}
      <ol className="divide-y divide-[#0F1E36]/10">
        {events.map((event, idx) => {
          const serial = String(event.srNo ?? idx + 1).padStart(2, '0');
          return (
            <li key={event.id}>
              <button
                type="button"
                onClick={() => onSelectEvent(event)}
                className="group grid w-full grid-cols-1 md:grid-cols-12 md:items-center gap-2 md:gap-4 px-5 sm:px-6 py-4 text-left transition-colors hover:bg-[#FBF9F5] focus-visible:outline-none focus-visible:bg-[#F7F3EA] cursor-pointer"
              >
                {/* Mobile Header Line */}
                <div className="flex items-center justify-between gap-2 md:hidden font-mono text-[11px] tabular-nums">
                  <span className="text-[#8B6B2E] font-semibold">
                    {serial}. · {event.date}
                  </span>
                  <span className="text-[#0F1E36] font-semibold">
                    {event.creditHours} {event.creditHours === 1 ? 'hr' : 'hrs'}
                  </span>
                </div>

                {/* Desktop Serial */}
                <div className="hidden md:block md:col-span-1 font-mono text-xs font-semibold text-[#8B6B2E] tabular-nums">
                  {serial}.
                </div>

                {/* Desktop Date */}
                <div className="hidden md:block md:col-span-2 font-mono text-xs text-[#1A1A1A] tabular-nums whitespace-nowrap">
                  {event.date}
                </div>

                {/* Event Title & Category */}
                <div className="md:col-span-4 min-w-0">
                  <p className="font-serif text-base font-semibold text-[#0F1E36] group-hover:text-[#8B6B2E] transition-colors leading-snug">
                    {event.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#57534E]">
                    <span>{event.category}</span>
                    <span aria-hidden="true" className="mx-1.5 text-[#0F1E36]/25">
                      ·
                    </span>
                    <span className="font-mono text-[11px] tabular-nums">{event.projectCode}</span>
                  </p>
                </div>

                {/* Venue */}
                <div className="md:col-span-3 flex items-start md:items-center gap-1.5 min-w-0 text-xs sm:text-[13px] text-[#57534E]">
                  <MapPin
                    className="h-3.5 w-3.5 shrink-0 text-[#8B6B2E] mt-0.5 md:mt-0"
                    aria-hidden="true"
                  />
                  <span className="truncate">{event.venue}</span>
                </div>

                {/* Desktop Hours */}
                <div className="hidden md:block md:col-span-1 text-right font-mono text-xs font-semibold text-[#0F1E36] tabular-nums whitespace-nowrap">
                  {event.creditHours} {event.creditHours === 1 ? 'hr' : 'hrs'}
                </div>

                {/* Action */}
                <div className="hidden md:flex md:col-span-1 justify-end">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F1E36] group-hover:text-[#8B6B2E] transition-colors whitespace-nowrap">
                    <span>View</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-[#8B6B2E] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ==================== CHRONOLOGICAL EVENT TIMELINE VIEW ==================== */
interface EventTimelineViewProps {
  events: EventItem[];
  onSelectEvent: (event: EventItem) => void;
  instant?: boolean;
}

export function EventTimelineView({
  events,
  onSelectEvent,
  instant = false,
}: EventTimelineViewProps) {
  return (
    <div className="mt-7 sm:mt-9 relative">
      <div
        aria-hidden="true"
        className="hidden sm:block absolute left-6 top-6 bottom-6 w-px bg-[#0F1E36]/15"
      />
      <ol className="space-y-4">
        {events.map((event) => {
          const content = (
            <article
              onClick={() => onSelectEvent(event)}
              className="group relative sm:pl-14 cursor-pointer"
            >
              <span
                aria-hidden="true"
                className={`hidden sm:block absolute left-[20px] top-7 h-2.5 w-2.5 rounded-full border transition-colors ${
                  event.status === 'Upcoming'
                    ? 'border-[#0F1E36] bg-[#D4AF60]'
                    : 'border-[#8B6B2E] bg-white group-hover:bg-[#0F1E36]'
                }`}
              />

              <div className="heritage-card-paper flex flex-col sm:flex-row gap-4 sm:gap-5 overflow-hidden rounded-lg border border-[#0F1E36]/12 p-4 sm:p-5 hover:border-[#8B6B2E]/55 transition-colors duration-150">
                {event.image && (
                  <div className="sm:w-44 lg:w-52 shrink-0 overflow-hidden rounded-md bg-[#0F1E36]">
                    <EditorialImage
                      src={event.image}
                      alt={event.title}
                      title={event.title}
                      className="aspect-[16/10] sm:aspect-[4/3] w-full h-full"
                    />
                  </div>
                )}

                <div className="min-w-0 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono text-xs text-[#8B6B2E] font-semibold tabular-nums">
                        {event.date} · {event.category} ·{' '}
                        <span
                          className={
                            event.status === 'Upcoming' ? 'text-[#0F1E36]' : 'text-[#57534E]'
                          }
                        >
                          {event.status}
                        </span>
                      </p>
                      <span className="font-mono text-[11px] text-[#57534E] tabular-nums">
                        {event.projectCode} · {event.creditHours}h
                      </span>
                    </div>

                    <h3 className="mt-1.5 font-serif text-lg sm:text-xl font-semibold text-[#0F1E36] group-hover:text-[#8B6B2E] transition-colors leading-snug">
                      {event.title}
                    </h3>

                    <p className="mt-1.5 text-sm text-[#57534E] line-clamp-2 leading-relaxed">
                      {event.summary}
                    </p>
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-[#0F1E36]/10 pt-3 text-xs text-[#57534E]">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
                      <span className="inline-flex min-w-0 max-w-full items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#8B6B2E] shrink-0" aria-hidden="true" />
                        <span className="truncate max-w-full sm:max-w-[320px]">
                          {event.venue}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                        <Calendar className="h-3.5 w-3.5 text-[#8B6B2E] shrink-0" aria-hidden="true" />
                        <span>{event.time}</span>
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1 font-semibold text-[#0F1E36] group-hover:text-[#8B6B2E] transition-colors">
                      <span>Read Story</span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#8B6B2E]" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </div>
            </article>
          );
          return (
            <li key={event.id}>
              {instant ? content : <RevealOnScroll>{content}</RevealOnScroll>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
