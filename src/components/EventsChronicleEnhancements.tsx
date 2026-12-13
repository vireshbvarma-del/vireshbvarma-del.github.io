import { ArrowUpRight, Calendar, MapPin } from 'lucide-react';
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
  totalEvents: number;
  completedCount: number;
  upcomingCount: number;
  totalParticipants: number;
  categoryBreakdown: CategoryBreakdownItem[];
  maxCategoryCount: number;
  activeFilter: string;
  onSelectCategory: (category: EventCategory | 'All') => void;
}

export function EventPulseSummaryCard({
  totalEvents,
  completedCount,
  upcomingCount,
  totalParticipants,
  categoryBreakdown,
  maxCategoryCount,
  activeFilter,
  onSelectCategory,
}: EventPulseSummaryCardProps) {
  const completionPct = totalEvents > 0 ? Math.round((completedCount / totalEvents) * 100) : 0;
  const r = 34;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - completionPct / 100);

  return (
    <div className="mt-8 overflow-hidden rounded-lg border border-[#0F1E36]/15 bg-white shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Collegiate Navy Tally & Clean Progress Ring */}
          <div className="lg:col-span-5 heritage-navy-plaque text-[#FBF9F5] p-6 sm:p-7 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#E2C174]">
                  Academic Cycle 2026–27 · Activity Tally
                </p>
                <h3 className="mt-2 font-serif text-2xl font-semibold text-[#FBF9F5] leading-snug">
                  {totalEvents} Programmes Across Campus &amp; Mumbai
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-[#FBF9F5]/75 leading-relaxed">
                  Select any category on the right to filter its drives and event stories.
                </p>
              </div>

              {/* Clean Heritage Gold Completion Ring */}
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
                  <circle
                    cx="42"
                    cy="42"
                    r={r}
                    fill="none"
                    stroke="#D4AF60"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-300"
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

            <div className="mt-6 grid grid-cols-3 gap-3 border-t border-white/12 pt-5">
              <div>
                <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#E2C174] tabular-nums">
                  {completedCount}
                </p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#FBF9F5]/75">
                  Completed
                </p>
              </div>
              <div className="border-l border-white/12 pl-3">
                <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#FBF9F5] tabular-nums">
                  {upcomingCount}
                </p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#FBF9F5]/75">
                  Upcoming
                </p>
              </div>
              <div className="border-l border-white/12 pl-3">
                <p className="font-serif text-2xl sm:text-3xl font-semibold text-[#FBF9F5] tabular-nums">
                  {totalParticipants}+
                </p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#FBF9F5]/75">
                  Volunteers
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
              {categoryBreakdown.map((item) => {
                const widthPct =
                  item.total > 0 ? Math.max(14, Math.round((item.total / maxCategoryCount) * 100)) : 0;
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
                        {item.category === 'Udaan Festival' ? (
                          <>
                            <strong className="text-[#0F1E36]">1</strong> Upcoming Event
                          </>
                        ) : (
                          <>
                            <strong className="text-[#0F1E36]">{item.total}</strong>{' '}
                            {item.total === 1 ? 'Event' : 'Events'}
                            {item.upcoming > 0 ? ` · ${item.upcoming} Upcoming` : ''}
                          </>
                        )}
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
                          {event.projectCode}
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
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#8B6B2E] shrink-0" aria-hidden="true" />
                          <span className="truncate max-w-[230px] sm:max-w-[320px]">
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
