import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Images,
  LayoutGrid,
  List,
  LogOut,
  MapPin,
  Megaphone,
  Plus,
  Search,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import {
  ACHIEVEMENTS,
  AchievementItem,
  AWARDS_IMAGE,
  EVENTS,
  EventCategory,
  EventItem,
  GALLERY_ITEMS,
  GalleryItem,
  HERO_IMAGE,
  NOTICES,
  NoticeCategory,
  NoticeItem,
  OFFICIAL_DLLE_EMAIL,
  TEAM_MEMBERS,
  TeamMember,
} from './data/dlleData';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleProvider } from './lib/firebase';
import {
  checkIsAdminUser,
  DEFAULT_SITE_META,
  SiteMetaData,
  subscribeAchievements,
  subscribeEvents,
  subscribeGallery,
  subscribeNotices,
  subscribeSiteMeta,
  subscribeTeam,
} from './lib/dlleStore';
import { EditorialImage } from './components/EditorialImage';
import { Navbar, SectionId } from './components/Navbar';
import {
  EventSheet,
  GalleryLightbox,
  NoticeSheet,
} from './components/DetailSheets';
import { TracksGuideSection, VoicesAndFaqSection } from './components/TracksAndVoices';
import { OfflineBanner } from './components/PWAInstallButton';
import {
  AnimatedMetricValue,
  EngravedDivider,
  HeritageCrest,
  InstitutionalLogos,
  JourneyTimeline,
  MonographPrefaceStrip,
  RevealOnScroll,
} from './components/HeritageDecor';
import { CircularScrollMedallion } from './components/FuturisticEffects';
import { FeaturedEventCarousel } from './components/FeaturedEventCarousel';
import {
  EventArchiveLedger,
  EventPulseSummaryCard,
  EventTimelineView,
} from './components/EventsChronicleEnhancements';
import {
  DownloadsAndCampusSection,
  WORLI_CAMPUS,
} from './components/PortalEnhancements';
import { MomentsShowcaseStrip } from './components/ShowcaseElegance';
import { CinemaPhotoCard } from './components/PhotoMotionFrame';
import { TeamHierarchySection } from './components/TeamHierarchySection';
import { SpecialShowcaseStudio } from './components/SpecialShowcaseStudio';
import { PrivacyPage } from './components/PrivacyPage';
import { AdminQuickTarget, AdminStudioModal } from './components/AdminStudioModal';
import { MemoryOrbitVault } from './components/MemoryOrbitVault';

type NoticeFilter = 'All' | NoticeCategory;
type EventCycle = '2026–27' | '2025–26' | 'All';
type EventFilter = 'All' | 'Upcoming' | 'Completed' | EventCategory;
type AchievementYearFilter = 'All' | '2026–27' | '2025–26' | '2024–25' | '2023–24';
type GalleryFilter = 'All' | GalleryItem['category'];

const NOTICE_FILTERS: NoticeFilter[] = ['All', 'Circulars', 'Deadlines', 'Diary'];
const EVENT_CATEGORIES: EventCategory[] = [
  'Community',
  'Workshop',
  'Udaan Festival',
  'Sustainability',
  'Entrepreneurship',
];
const EVENT_FILTERS: EventFilter[] = [
  'All',
  'Upcoming',
  'Completed',
  'Community',
  'Workshop',
  'Sustainability',
  'Udaan Festival',
  'Entrepreneurship',
];

function getEventAcademicYear(ev: EventItem): '2026–27' | '2025–26' {
  if (ev.academicYear) return ev.academicYear;
  if (ev.id.startsWith('ev-2526-') || ev.projectCode.startsWith('DLLE-2526-')) {
    return '2025–26';
  }
  return '2026–27';
}

function getVenueGroupLabel(venue: string): string {
  const trimmed = venue.trim();
  if (!trimmed) return 'Campus & Mumbai';
  if (/hinduja\s+college/i.test(trimmed)) return 'K.P.B. Hinduja College, Worli';
  if (/^online\b/i.test(trimmed)) return 'Online (Meet & Forms)';
  if (/kalina|vidyanagari/i.test(trimmed)) return 'Kalina Campus, University of Mumbai';
  if (/university.*ground/i.test(trimmed)) return 'University Ground, Churchgate';
  if (/university\s+of\s+mumbai|university\s+conference\s+hall|v\.v\.\s*bhavan/i.test(trimmed)) {
    return 'University of Mumbai, Churchgate';
  }
  if (/dadar\s+blind\s+school|kamla\s+mehta.*blind/i.test(trimmed)) return 'Dadar Blind School';
  if (/girgaon\s+chowpat/i.test(trimmed)) return 'Girgaon Chowpatty';
  if (/dadar\s+chowpat/i.test(trimmed)) return 'Dadar Chowpatty Beach';
  if (/gateway\s+of\s+india/i.test(trimmed)) return 'Gateway of India, Colaba';
  if (/aecc/i.test(trimmed)) return 'AECC, Andheri East';
  if (/pune\s+vidyarthi/i.test(trimmed)) return 'Pune Vidyarthi Griha College';
  if (/lala\s+lajpat\s+rai/i.test(trimmed)) return 'Lala Lajpat Rai College';
  if (/bhayander/i.test(trimmed)) return 'Bhayander (E)';
  if (/nsci|national\s+science\s+dome/i.test(trimmed)) return 'NSCI / Science Dome, Worli';
  if (/nesco/i.test(trimmed)) return 'NESCO Centre, Goregaon';
  if (/worli\s+seaface/i.test(trimmed)) return 'Worli Seaface Promenade';
  if (/n\.\s*m\.\s*joshi/i.test(trimmed)) return 'N. M. Joshi Marg Police Station';
  if (/jhunjhunwala/i.test(trimmed)) return 'R. J. Jhunjhunwala College';
  if (/atal\s+bihari/i.test(trimmed)) return 'Kaushalya Vikas Kendra';
  if (/azad\s+maidan/i.test(trimmed)) return 'Azad Maidan';
  if (/adopted.*neighbourhood/i.test(trimmed)) return 'South Mumbai Community Site';
  return trimmed.split(',')[0].trim() || 'Campus & Mumbai';
}
const ACHIEVEMENT_YEARS: AchievementYearFilter[] = [
  'All',
  '2026–27',
  '2025–26',
  '2024–25',
  '2023–24',
];
const GALLERY_FILTERS: GalleryFilter[] = [
  'All',
  'Campus',
  'Outreach',
  'Entrepreneurship',
  'Sustainability',
  'Awards',
];

const hasUdaanRef = (...fields: (string | undefined)[]) =>
  fields.some((f) => typeof f === 'string' && /udaan/i.test(f));

function parseNoticeDate(dateStr: string): { day: string; month: string; year: string } {
  const parts = dateStr.trim().split(/\s+/);
  if (parts.length >= 2 && /^\d{1,2}$/.test(parts[0])) {
    return {
      day: parts[0].padStart(2, '0'),
      month: parts[1].slice(0, 3).toUpperCase(),
      year: parts[2] ?? '',
    };
  }
  return {
    day: '—',
    month: dateStr.slice(0, 3).toUpperCase() || 'DOC',
    year: '',
  };
}

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Section filters
  const [noticeFilter, setNoticeFilter] = useState<NoticeFilter>('All');
  const [noticeQuery, setNoticeQuery] = useState('');
  const [noticeSearchOpen, setNoticeSearchOpen] = useState(false);
  const [highlightedNoticeIdx, setHighlightedNoticeIdx] = useState(-1);
  const noticeSearchWrapRef = useRef<HTMLDivElement | null>(null);
  const noticesResultsRef = useRef<HTMLDivElement | null>(null);
  const [eventCycle, setEventCycle] = useState<EventCycle>('2026–27');
  const [eventFilter, setEventFilter] = useState<EventFilter>('All');
  const [eventVenue, setEventVenue] = useState<string>('All');
  const [eventQuery, setEventQuery] = useState('');
  const [eventSearchOpen, setEventSearchOpen] = useState(false);
  const [highlightedSearchIdx, setHighlightedSearchIdx] = useState(-1);
  const eventSearchWrapRef = useRef<HTMLDivElement | null>(null);
  const eventsResultsRef = useRef<HTMLDivElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroStageRef,
    offset: ['start start', 'end start'],
  });
  const heroPhotoY = useTransform(heroScrollProgress, [0, 1], ['0%', '14%']);
  const heroPhotoScale = useTransform(heroScrollProgress, [0, 1], [1.02, 1.09]);
  const [eventViewMode, setEventViewMode] = useState<'grid' | 'timeline'>('grid');
  const [achievementYear, setAchievementYear] = useState<AchievementYearFilter>('All');
  const [galleryFilter, setGalleryFilter] = useState<GalleryFilter>('All');

  // Detail sheets & lightbox state (read-only public showcase)
  const [selectedNotice, setSelectedNotice] = useState<NoticeItem | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [galleryViewMode, setGalleryViewMode] = useState<'albums' | 'all'>('albums');
  const [lightboxItems, setLightboxItems] = useState<GalleryItem[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [copiedEmailId, setCopiedEmailId] = useState<string | null>(null);
  const [sharedEventId, setSharedEventId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);

  // Live public content subscriptions (reflects updates saved via Admin Mode)
  const [siteMeta, setSiteMeta] = useState<SiteMetaData>(DEFAULT_SITE_META);
  const [liveEvents, setLiveEvents] = useState<EventItem[]>([]);
  const [liveGallery, setLiveGallery] = useState<GalleryItem[]>([]);
  const [liveNotices, setLiveNotices] = useState<NoticeItem[]>([]);
  const [liveAchievements, setLiveAchievements] = useState<AchievementItem[]>([]);
  const [liveTeam, setLiveTeam] = useState<TeamMember[]>([]);
  const [refreshTick, setRefreshTick] = useState(0);

  // Admin Mode state (Google Sign-In verified against Firestore rules)
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [adminOpen, setAdminOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.hash === '#admin';
  });
  const [adminTarget, setAdminTarget] = useState<AdminQuickTarget | null>(null);

  const [showPrivacyPage, setShowPrivacyPage] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.location.pathname === '/privacy' || window.location.hash === '#privacy';
  });

  useEffect(() => {
    const syncRouteHash = () => {
      setShowPrivacyPage(
        window.location.pathname === '/privacy' || window.location.hash === '#privacy'
      );
      if (window.location.hash === '#admin') {
        setAdminOpen(true);
      }
    };
    window.addEventListener('popstate', syncRouteHash);
    window.addEventListener('hashchange', syncRouteHash);
    return () => {
      window.removeEventListener('popstate', syncRouteHash);
      window.removeEventListener('hashchange', syncRouteHash);
    };
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setAdminUser(user);
      setAuthError(null);
      if (!user) {
        setIsAdmin(false);
        setAuthLoading(false);
        return;
      }
      setAuthLoading(true);
      try {
        const ok = await checkIsAdminUser(user.uid, user.email, user.emailVerified);
        setIsAdmin(ok);
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthLoading(false);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const origin = window.location.origin;
    const pathname = showPrivacyPage ? '/privacy' : window.location.pathname || '/';
    const canonicalUrl = `${origin}${pathname}`;
    const ogImageUrl = `${origin}/og-hinduja-campus.jpg`;

    document.title = showPrivacyPage
      ? 'Privacy Policy | DLLE Unit – K.P.B. Hinduja College'
      : 'DLLE Unit – K.P.B. Hinduja College of Commerce, Mumbai';

    const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalEl) {
      canonicalEl.href = canonicalUrl;
    }

    const ogUrlEl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (ogUrlEl) {
      ogUrlEl.content = canonicalUrl;
    }

    const ogImageEl = document.querySelector<HTMLMetaElement>('meta[property="og:image"]');
    if (ogImageEl) {
      ogImageEl.content = ogImageUrl;
    }

    const twitterImageEl = document.querySelector<HTMLMetaElement>('meta[name="twitter:image"]');
    if (twitterImageEl) {
      twitterImageEl.content = ogImageUrl;
    }
  }, [showPrivacyPage]);

  useEffect(() => {
    if (!eventSearchOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        eventSearchWrapRef.current &&
        !eventSearchWrapRef.current.contains(e.target as Node)
      ) {
        setEventSearchOpen(false);
        setHighlightedSearchIdx(-1);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [eventSearchOpen]);

  useEffect(() => {
    if (!noticeSearchOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        noticeSearchWrapRef.current &&
        !noticeSearchWrapRef.current.contains(e.target as Node)
      ) {
        setNoticeSearchOpen(false);
        setHighlightedNoticeIdx(-1);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [noticeSearchOpen]);

  const openPrivacyPage = useCallback(() => {
    setMobileMenuOpen(false);
    setShowPrivacyPage(true);
    try {
      window.history.pushState({}, '', '/privacy');
    } catch {
      window.location.hash = 'privacy';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const closePrivacyPage = useCallback(() => {
    setShowPrivacyPage(false);
    try {
      window.history.pushState({}, '', '/');
    } catch {
      window.location.hash = '';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const siteSeeded = siteMeta.seeded;

  useEffect(() => {
    setBannerDismissed(false);
  }, [siteMeta.announcementText, siteMeta.announcementEnabled]);

  const refreshPortalData = useCallback(() => {
    setRefreshTick((t) => t + 1);
  }, []);

  useEffect(() => {
    const unsubs = [
      subscribeSiteMeta(setSiteMeta),
      subscribeEvents(setLiveEvents),
      subscribeGallery(setLiveGallery),
      subscribeNotices(setLiveNotices),
      subscribeAchievements(setLiveAchievements),
      subscribeTeam(setLiveTeam),
    ];
    return () => {
      unsubs.forEach((u) => u());
    };
  }, [refreshTick]);

  const hiddenIdSet = useMemo(() => new Set(siteMeta.hiddenIds ?? []), [siteMeta.hiddenIds]);

  // Firestore-wins merge so edits made in Admin Mode always override bundled defaults
  const activeEvents = useMemo(() => {
    const curatedById = new Map(EVENTS.map((e) => [e.id, e]));
    const curatedOrder = new Map(EVENTS.map((e, i) => [e.id, i]));
    const filteredLive =
      siteSeeded || liveEvents.length > 0
        ? liveEvents.filter((ev) => ev.id !== 'ev-annapoorna')
        : [];
    const liveIds = new Set(filteredLive.map((e) => e.id));
    const missingLocal = EVENTS.filter((e) => !liveIds.has(e.id));
    const enrichedLive = filteredLive.map((ev) => {
      const curated = curatedById.get(ev.id);
      if (!curated) return ev;
      return {
        ...curated,
        ...ev,
        image: ev.image || curated.image,
        galleryImages:
          ev.galleryImages && ev.galleryImages.length > 0
            ? ev.galleryImages
            : curated.galleryImages,
        academicYear: ev.academicYear ?? curated.academicYear,
        srNo: ev.srNo ?? curated.srNo,
      };
    });
    return [...missingLocal, ...enrichedLive]
      .filter((ev) => !hiddenIdSet.has(ev.id))
      .sort((a, b) => {
        const ia = curatedOrder.get(a.id);
        const ib = curatedOrder.get(b.id);
        if (ia !== undefined && ib !== undefined) return ia - ib;
        if (ia !== undefined) return -1;
        if (ib !== undefined) return 1;
        return 0;
      });
  }, [siteSeeded, liveEvents, hiddenIdSet]);

  const eventsByCycle = useMemo(() => {
    const cycle2627 = activeEvents.filter((ev) => getEventAcademicYear(ev) === '2026–27');
    const cycle2526 = activeEvents.filter((ev) => getEventAcademicYear(ev) === '2025–26');
    return { cycle2627, cycle2526 };
  }, [activeEvents]);

  const cycleScopedEvents = useMemo(() => {
    if (eventCycle === '2026–27') return eventsByCycle.cycle2627;
    if (eventCycle === '2025–26') return eventsByCycle.cycle2526;
    return activeEvents;
  }, [eventCycle, eventsByCycle, activeEvents]);

  const activeGallery = useMemo(() => {
    const removedLegacyIds = new Set(['gal-01', 'gal-02', 'gal-04', 'gal-07', 'gal-08', 'gal-09', 'gal-10', 'gal-11', 'gal-12']);
    const curatedOrder = new Map(GALLERY_ITEMS.map((g, i) => [g.id, i]));
    const curatedById = new Map(GALLERY_ITEMS.map((g) => [g.id, g]));
    const cleanedLive = (siteSeeded || liveGallery.length > 0 ? liveGallery : [])
      .filter(
        (g) =>
          !removedLegacyIds.has(g.id) &&
          (curatedById.has(g.id) || !hasUdaanRef(g.title, g.albumName, g.caption))
      )
      .map((g) => {
        const curated = curatedById.get(g.id);
        const normalizedCategory =
          (g.category as string) === 'Udaan' ? ('Campus' as const) : g.category;
        return curated
          ? {
              ...curated,
              ...g,
              image: g.image || curated.image,
              category: normalizedCategory || curated.category,
              figureNo: g.figureNo || curated.figureNo,
              albumName: g.albumName || curated.albumName,
            }
          : { ...g, category: normalizedCategory };
      });
    const liveIds = new Set(cleanedLive.map((g) => g.id));
    const missingLocal = GALLERY_ITEMS.filter((g) => !liveIds.has(g.id));
    return [...missingLocal, ...cleanedLive]
      .filter((g) => !hiddenIdSet.has(g.id))
      .sort((a, b) => {
        const ia = curatedOrder.get(a.id);
        const ib = curatedOrder.get(b.id);
        if (ia !== undefined && ib !== undefined) return ia - ib;
        if (ia !== undefined) return -1;
        if (ib !== undefined) return 1;
        return 0;
      });
  }, [siteSeeded, liveGallery, hiddenIdSet]);

  const activeNotices = useMemo(() => {
    const curatedOrder = new Map(NOTICES.map((n, i) => [n.id, i]));
    const liveIds = new Set(liveNotices.map((n) => n.id));
    const base =
      siteSeeded || liveNotices.length > 0
        ? [...NOTICES.filter((n) => !liveIds.has(n.id)), ...liveNotices]
        : NOTICES;
    return base
      .filter(
        (n) =>
          !hiddenIdSet.has(n.id) &&
          n.id !== 'nt-02' &&
          !hasUdaanRef(n.title, n.category, n.summary)
      )
      .sort((a, b) => {
        const ia = curatedOrder.get(a.id);
        const ib = curatedOrder.get(b.id);
        if (ia !== undefined && ib !== undefined) return ia - ib;
        if (ia !== undefined) return -1;
        if (ib !== undefined) return 1;
        return 0;
      });
  }, [siteSeeded, liveNotices, hiddenIdSet]);

  const activeAchievements = useMemo(() => {
    const curatedOrder = new Map(ACHIEVEMENTS.map((a, i) => [a.id, i]));
    const liveIds = new Set(liveAchievements.map((a) => a.id));
    const base =
      siteSeeded || liveAchievements.length > 0
        ? [...ACHIEVEMENTS.filter((a) => !liveIds.has(a.id)), ...liveAchievements]
        : ACHIEVEMENTS;
    return base
      .filter(
        (a) =>
          !hiddenIdSet.has(a.id) &&
          a.id !== 'ach-01' &&
          a.id !== 'ach-04' &&
          !hasUdaanRef(a.award, a.event, a.citation)
      )
      .sort((a, b) => {
        const ia = curatedOrder.get(a.id);
        const ib = curatedOrder.get(b.id);
        if (ia !== undefined && ib !== undefined) return ia - ib;
        if (ia !== undefined) return -1;
        if (ib !== undefined) return 1;
        return 0;
      });
  }, [siteSeeded, liveAchievements, hiddenIdSet]);

  const activeTeam = useMemo(() => {
    const curatedById = new Map(TEAM_MEMBERS.map((m) => [m.id, m]));
    const curatedOrder = new Map(TEAM_MEMBERS.map((m, i) => [m.id, i]));
    const liveIds = new Set(liveTeam.map((m) => m.id));
    const missingLocal = TEAM_MEMBERS.filter((m) => !liveIds.has(m.id));
    const mergedLive = liveTeam.map((m) => {
      const curated = curatedById.get(m.id);
      return curated ? { ...curated, ...m, photo: m.photo || curated.photo } : m;
    });
    return [...missingLocal, ...mergedLive]
      .filter((m) => !hiddenIdSet.has(m.id))
      .sort((a, b) => {
        const ia = curatedOrder.get(a.id);
        const ib = curatedOrder.get(b.id);
        if (ia !== undefined && ib !== undefined) return ia - ib;
        if (ia !== undefined) return -1;
        if (ib !== undefined) return 1;
        return 0;
      });
  }, [liveTeam, hiddenIdSet]);

  // Live public activity metrics ("Kitne events hue, kya ho raha hai")
  const activityStats = useMemo(() => {
    const completed = activeEvents.filter((e) => e.status === 'Completed');
    const upcoming = activeEvents.filter((e) => e.status === 'Upcoming');
    const totalParticipants = completed.reduce((acc, ev) => acc + (ev.seatsRegistered || 0), 0);

    const albumSet = new Set(
      activeGallery.map((item) => item.albumName?.trim() || `${item.category} Archive`)
    );

    const scopedCompleted = cycleScopedEvents.filter((e) => e.status === 'Completed');
    const scopedUpcoming = cycleScopedEvents.filter((e) => e.status === 'Upcoming');
    const scopedParticipants = scopedCompleted.reduce(
      (acc, ev) => acc + (ev.seatsRegistered || 0),
      0
    );
    const scopedCreditHours = cycleScopedEvents.reduce(
      (acc, ev) => acc + (ev.creditHours || 0),
      0
    );

    const categoryBreakdown = EVENT_CATEGORIES.map((category) => {
      const items = cycleScopedEvents.filter((e) => e.category === category);
      return {
        category,
        total: items.length,
        completed: items.filter((e) => e.status === 'Completed').length,
        upcoming: items.filter((e) => e.status === 'Upcoming').length,
      };
    });

    const maxCategoryCount = Math.max(1, ...categoryBreakdown.map((c) => c.total));

    return {
      totalEvents: activeEvents.length,
      completedCount: completed.length,
      upcomingCount: upcoming.length,
      totalParticipants,
      albumCount: albumSet.size,
      scopedTotal: cycleScopedEvents.length,
      scopedCompleted: scopedCompleted.length,
      scopedUpcoming: scopedUpcoming.length,
      scopedParticipants,
      scopedCreditHours,
      categoryBreakdown,
      maxCategoryCount,
    };
  }, [activeEvents, cycleScopedEvents, activeGallery]);

  // Track visible section for top and mobile bottom navigation
  useEffect(() => {
    const ids: SectionId[] = [
      'overview',
      'events',
      'gallery',
      'achievements',
      'notices',
      'tracks',
      'team',
      'faq',
    ];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id as SectionId);
        }
      },
      {
        rootMargin: '-20% 0px -55% 0px',
        threshold: [0.1, 0.3, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = useCallback((id: SectionId) => {
    setActiveSection(id);
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 2400);
  }, []);

  const handleCopyEmail = useCallback(
    async (memberId: string, email: string) => {
      try {
        await navigator.clipboard.writeText(email);
        setCopiedEmailId(memberId);
        showToast(`Copied ${email}`);
        setTimeout(() => {
          setCopiedEmailId((current) => (current === memberId ? null : current));
        }, 2000);
      } catch {
        setCopiedEmailId(null);
      }
    },
    [showToast]
  );

  const handleSharePortal = useCallback(async () => {
    const shareData = {
      title: 'DLLE · K.P.B. Hinduja College of Commerce',
      text: "Check out what's happening at DLLE, K.P.B. Hinduja College of Commerce (Autonomous), Worli — events, drives, photo albums & achievements.",
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
      await navigator.clipboard.writeText(window.location.href);
      showToast('Portal link copied — ready to share');
    } catch {
      // User dismissed share sheet
    }
  }, [showToast]);

  const handleQuickShareEvent = useCallback(
    async (event: EventItem) => {
      const shareUrl = `${window.location.origin}${window.location.pathname}#events`;
      const shareText = `DLLE · K.P.B. Hinduja College of Commerce\n${event.title}\nDate: ${event.date} (${event.time})\nVenue: ${event.venue}\n\n${event.summary}`;
      try {
        if (navigator.share) {
          await navigator.share({
            title: `${event.title} · DLLE Hinduja College`,
            text: shareText,
            url: shareUrl,
          });
          setSharedEventId(event.id);
          showToast(`Shared "${event.title}"`);
        } else {
          await navigator.clipboard.writeText(`${shareText}\n\n${shareUrl}`);
          setSharedEventId(event.id);
          showToast(`Copied event details — ready to share`);
        }
        window.setTimeout(() => {
          setSharedEventId((current) => (current === event.id ? null : current));
        }, 2000);
      } catch {
        // User dismissed native share sheet or clipboard unavailable
      }
    },
    [showToast]
  );

  const isSearchingNotices = noticeQuery.trim().length > 0;

  // Filtered datasets
  const filteredNotices = useMemo(() => {
    const normalizeText = (raw: string) =>
      raw
        .toLowerCase()
        .replace(/[’'`]/g, '')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();

    const expandNoticeAliases = (text: string) => {
      const additions: string[] = [];
      const aliasPairs: [RegExp, string][] = [
        [/\bjan\b/g, 'january'],
        [/\bfeb\b/g, 'february'],
        [/\bmar\b/g, 'march'],
        [/\bapr\b/g, 'april'],
        [/\bjun\b/g, 'june'],
        [/\bjul\b/g, 'july'],
        [/\baug\b/g, 'august'],
        [/\bsep\b|\bsept\b/g, 'september'],
        [/\boct\b/g, 'october'],
        [/\bnov\b/g, 'november'],
        [/\bdec\b/g, 'december'],
        [/\bcleanup\b/g, 'clean up'],
      ];
      for (const [pattern, replacement] of aliasPairs) {
        if (pattern.test(text)) additions.push(replacement);
      }
      return additions.length > 0 ? `${text} ${additions.join(' ')}` : text;
    };

    const normalizedQuery = normalizeText(noticeQuery);
    const queryTokens = normalizedQuery ? normalizedQuery.split(/\s+/).filter(Boolean) : [];
    const compactQuery = normalizedQuery.replace(/\s+/g, '');

    return activeNotices.filter((notice) => {
      if (noticeFilter !== 'All' && notice.category !== noticeFilter) {
        return false;
      }
      if (queryTokens.length === 0) return true;

      const fullSpaced = expandNoticeAliases(
        normalizeText(
          [
            notice.title,
            notice.summary,
            notice.referenceNo,
            notice.category,
            notice.date,
            notice.actionDeadline,
            notice.issuedBy,
            ...(Array.isArray(notice.details) ? notice.details : []),
          ]
            .filter(Boolean)
            .join(' ')
        )
      );
      const fullCompact = fullSpaced.replace(/\s+/g, '');

      const matchesTokens = queryTokens.every(
        (token) => fullSpaced.includes(token) || fullCompact.includes(token)
      );
      const matchesCompact = compactQuery.length >= 2 && fullCompact.includes(compactQuery);
      return matchesTokens || matchesCompact;
    });
  }, [activeNotices, noticeFilter, noticeQuery]);

  const isSearchingEvents = eventQuery.trim().length > 0;

  const queryMatchedEvents = useMemo(() => {
    const normalizeText = (raw: string) =>
      raw
        .toLowerCase()
        .replace(/[’'`]/g, '')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim();

    const expandSearchAliases = (text: string) => {
      const additions: string[] = [];
      const aliasPairs: [RegExp, string][] = [
        [/\bjan\b/g, 'january'],
        [/\bfeb\b/g, 'february'],
        [/\bmar\b/g, 'march'],
        [/\bapr\b/g, 'april'],
        [/\bjun\b/g, 'june'],
        [/\bjul\b/g, 'july'],
        [/\baug\b/g, 'august'],
        [/\bsep\b|\bsept\b/g, 'september'],
        [/\boct\b/g, 'october'],
        [/\bnov\b/g, 'november'],
        [/\bdec\b/g, 'december'],
        [/\bfirst\b/g, '1st'],
        [/\bsecond\b/g, '2nd'],
        [/\bthird\b/g, '3rd'],
        [/\b1st\b/g, 'first'],
        [/\b2nd\b/g, 'second'],
        [/\b3rd\b/g, 'third'],
        [/\bprogramme\b/g, 'program'],
        [/\bcleanup\b/g, 'clean up'],
        [/\bwalkathon\b/g, 'walk a thon'],
        [/\braksha\s+bandhan\b/g, 'rakshabandhan'],
        [/\brakshabandhan\b/g, 'raksha bandhan'],
      ];
      for (const [pattern, replacement] of aliasPairs) {
        if (pattern.test(text)) additions.push(replacement);
      }
      return additions.length > 0 ? `${text} ${additions.join(' ')}` : text;
    };

    const normalizedQuery = normalizeText(eventQuery);
    if (!normalizedQuery) return cycleScopedEvents;

    const queryTokens = normalizedQuery.split(/\s+/).filter(Boolean);
    const compactQuery = normalizedQuery.replace(/\s+/g, '');

    const scored: { event: EventItem; score: number }[] = [];

    for (const event of activeEvents) {
      const titleNorm = expandSearchAliases(normalizeText(event.title || ''));
      const metaNorm = expandSearchAliases(
        normalizeText(
          [
            event.date,
            event.venue,
            event.category,
            event.status,
            event.projectCode,
            event.coordinator,
            getEventAcademicYear(event),
          ]
            .filter(Boolean)
            .join(' ')
        )
      );
      const bodyNorm = expandSearchAliases(
        normalizeText(
          [
            event.summary,
            event.figureLabel,
            event.time,
            ...(Array.isArray(event.highlights) ? event.highlights : []),
          ]
            .filter(Boolean)
            .join(' ')
        )
      );

      const fullSpaced = `${titleNorm} ${metaNorm} ${bodyNorm}`;
      const fullCompact = fullSpaced.replace(/\s+/g, '');

      const matchesTokens = queryTokens.every(
        (token) => fullSpaced.includes(token) || fullCompact.includes(token)
      );
      const matchesCompact = compactQuery.length >= 3 && fullCompact.includes(compactQuery);

      if (!matchesTokens && !matchesCompact) continue;

      let score = 1;
      if (titleNorm.includes(normalizedQuery)) score += 10;
      if (queryTokens.every((t) => titleNorm.includes(t))) score += 6;
      if (queryTokens.every((t) => metaNorm.includes(t))) score += 3;
      scored.push({ event, score });
    }

    return scored.sort((a, b) => b.score - a.score).map((entry) => entry.event);
  }, [activeEvents, cycleScopedEvents, eventQuery]);

  const venueOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const ev of queryMatchedEvents) {
      const label = getVenueGroupLabel(ev.venue);
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  }, [queryMatchedEvents]);

  const activeVenue =
    eventVenue === 'All' || venueOptions.some((option) => option.label === eventVenue)
      ? eventVenue
      : 'All';

  const venueMatchedEvents = useMemo(() => {
    if (activeVenue === 'All') return queryMatchedEvents;
    return queryMatchedEvents.filter((event) => getVenueGroupLabel(event.venue) === activeVenue);
  }, [queryMatchedEvents, activeVenue]);

  const filteredEvents = useMemo(() => {
    return venueMatchedEvents.filter((event) => {
      if (eventFilter === 'Upcoming' || eventFilter === 'Completed') {
        return event.status === eventFilter;
      }
      if (eventFilter !== 'All') {
        return event.category === eventFilter;
      }
      return true;
    });
  }, [venueMatchedEvents, eventFilter]);

  const featuredEvents = useMemo(() => {
    if (isSearchingEvents || activeVenue !== 'All') return [];
    if (eventCycle === '2025–26') return [];
    if (eventFilter !== 'All' && eventFilter !== 'Upcoming') return [];
    return filteredEvents.filter((ev) => ev.status === 'Upcoming' && Boolean(ev.image)).slice(0, 4);
  }, [eventCycle, eventFilter, isSearchingEvents, activeVenue, filteredEvents]);

  const gridEvents = useMemo(() => {
    if (featuredEvents.length === 1) {
      return filteredEvents.filter((ev) => ev.id !== featuredEvents[0].id);
    }
    return filteredEvents;
  }, [featuredEvents, filteredEvents]);

  const { cardDisplayEvents, ledgerDisplayEvents } = useMemo(() => {
    const cards: EventItem[] = [];
    const ledger: EventItem[] = [];
    for (const ev of gridEvents) {
      if (getEventAcademicYear(ev) === '2025–26' && !ev.image) {
        ledger.push(ev);
      } else {
        cards.push(ev);
      }
    }
    return { cardDisplayEvents: cards, ledgerDisplayEvents: ledger };
  }, [gridEvents]);

  const filteredAchievements = useMemo(() => {
    if (achievementYear === 'All') return activeAchievements;
    return activeAchievements.filter((item) => item.year === achievementYear);
  }, [activeAchievements, achievementYear]);

  const filteredGallery = useMemo(() => {
    if (galleryFilter === 'All') return activeGallery;
    return activeGallery.filter((item) => item.category === galleryFilter);
  }, [activeGallery, galleryFilter]);

  const galleryAlbums = useMemo(() => {
    const map = new Map<
      string,
      {
        name: string;
        category: GalleryItem['category'];
        date: string;
        location: string;
        coverImage: string;
        photos: GalleryItem[];
      }
    >();
    filteredGallery.forEach((item) => {
      const albumKey = item.albumName?.trim() || `${item.category} Archive`;
      const existing = map.get(albumKey);
      if (existing) {
        existing.photos.push(item);
      } else {
        map.set(albumKey, {
          name: albumKey,
          category: item.category,
          date: item.date,
          location: item.location,
          coverImage: item.image,
          photos: [item],
        });
      }
    });
    return Array.from(map.values());
  }, [filteredGallery]);

  const handleAnnouncementAction = useCallback(() => {
    const target = siteMeta.announcementTarget;
    if (target === 'notices' || target === 'events' || target === 'gallery' || target === 'tracks') {
      scrollToSection(target);
      return;
    }
    scrollToSection('events');
  }, [scrollToSection, siteMeta.announcementTarget]);

  const showAnnouncementBanner =
    siteMeta.announcementEnabled &&
    siteMeta.announcementText.trim().length > 0 &&
    !bannerDismissed;

  const themeMode = siteMeta.eventThemeMode;
  const themeAccentClass = themeMode === 'convocation' ? 'theme-convocation' : '';

  const publicMetrics = useMemo(
    () => [
      {
        value: String(activityStats.totalEvents),
        unit: 'Events',
        label: 'Programmes & Drives',
        detail: `${activityStats.completedCount} Completed · ${activityStats.upcomingCount} Upcoming this cycle`,
      },
      {
        value: `${activityStats.totalParticipants}+`,
        unit: 'Volunteers',
        label: 'Student Turnout',
        detail: 'Active participation across campus, coastal & civic drives',
      },
      {
        value: String(activeGallery.length),
        unit: 'Photos',
        label: 'Exhibition Archive',
        detail: `Captured across ${activityStats.albumCount} curated event albums`,
      },
      {
        value: String(activeAchievements.length),
        unit: 'Honours',
        label: 'Awards & Press',
        detail: 'University of Mumbai & civic recognitions',
      },
    ],
    [activityStats, activeGallery.length, activeAchievements.length]
  );

  const nextSpotlightEvent = useMemo(
    () => activeEvents.find((ev) => ev.status === 'Upcoming') ?? activeEvents[0] ?? null,
    [activeEvents]
  );

  const getEventFilterCount = useCallback(
    (filter: EventFilter) => {
      if (filter === 'All') return venueMatchedEvents.length;
      if (filter === 'Upcoming' || filter === 'Completed') {
        return venueMatchedEvents.filter((e) => e.status === filter).length;
      }
      return venueMatchedEvents.filter((e) => e.category === filter).length;
    },
    [venueMatchedEvents]
  );

  if (showPrivacyPage) {
    return (
      <>
        <PrivacyPage
          onBack={closePrivacyPage}
          onCopyEmail={handleCopyEmail}
          copiedEmail={copiedEmailId === 'privacy-desk'}
        />
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.18 }}
              className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-md border border-[#D4AF60]/40 bg-[#0A1426] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#FBF9F5] shadow-md sm:whitespace-nowrap"
            >
              <Check className="h-4 w-4 text-[#E2C174] shrink-0" aria-hidden="true" />
              <span>{toastMessage}</span>
            </motion.div>
          )}
        </AnimatePresence>
        <OfflineBanner />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#1A1A1A] selection:bg-[#0F1E36] selection:text-[#FBF9F5]">
      {/* Seasonal Event Mode Subtle Top Ribbon */}
      {themeMode === 'convocation' && (
        <div aria-hidden="true" className="h-1 w-full event-ribbon-convocation" />
      )}

      {/* Non-sticky Top Announcement Banner */}
      {showAnnouncementBanner && (
        <div
          role="region"
          aria-label="DLLE Campus Announcement"
          className={`heritage-navy-plaque ${themeAccentClass} text-[#FBF9F5] border-b border-[#D4AF60]/25`}
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-2.5 min-w-0">
              <Megaphone
                className="h-4 w-4 text-[#D4AF60] shrink-0 mt-0.5 sm:mt-0"
                aria-hidden="true"
              />
              <p className="text-xs sm:text-sm leading-snug text-[#FBF9F5]/95">
                {siteMeta.announcementText}
                {siteMeta.announcementTarget !== 'none' &&
                  siteMeta.announcementLinkLabel.trim() && (
                    <button
                      type="button"
                      onClick={handleAnnouncementAction}
                      className="ml-2 inline-flex items-center gap-1 font-semibold text-[#D4AF60] underline underline-offset-4 hover:text-white cursor-pointer"
                    >
                      <span>{siteMeta.announcementLinkLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Dismiss announcement"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-white/70 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <Navbar
        activeSection={activeSection}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        onNavigate={scrollToSection}
        isAdmin={isAdmin}
        onOpenAdmin={() => {
          setAdminTarget({ tab: 'home' });
          setAdminOpen(true);
        }}
      />

      <main className="pb-20 md:pb-0">
        {/* ==================== FULL-BLEED CAMPUS HERO ==================== */}
        <section id="overview" className="scroll-mt-16 heritage-linen-surface">
          <div
            ref={heroStageRef}
            className="relative overflow-hidden bg-[#0A1426] border-b border-[#D4AF60]/35"
          >
            <motion.img
              src={HERO_IMAGE}
              alt="K.P.B. Hinduja College of Commerce DLLE contingent with official unit banner at Gateway of India, Mumbai"
              fetchPriority="high"
              style={
                prefersReducedMotion
                  ? undefined
                  : { y: heroPhotoY, scale: heroPhotoScale }
              }
              className="absolute inset-0 h-full w-full object-cover object-[50%_24%] will-change-transform"
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 heritage-hero-scrim ${themeAccentClass}`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_22%,rgba(212,175,96,0.16),transparent_52%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#D4AF60]/55 to-transparent"
            />

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 pb-20 sm:pt-20 sm:pb-32 lg:pt-24 lg:pb-36">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-8 max-w-2xl">
                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="mb-4 sm:mb-5 flex flex-wrap items-center gap-3 sm:gap-4"
                  >
                    <InstitutionalLogos variant="hero" size="lg" />
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] sm:text-xs font-medium uppercase tracking-[0.14em] text-[#E2C174]">
                        University of Mumbai
                        {themeMode === 'convocation' ? ' · Convocation Honours' : ''}
                      </p>
                      <p className="mt-0.5 font-serif text-sm sm:text-base font-semibold text-[#FBF9F5]/95">
                        K.P.B. Hinduja College of Commerce (Autonomous)
                      </p>
                    </div>
                  </motion.div>

                  <motion.h1
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.52, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-4 sm:mt-5 font-serif text-[clamp(1.95rem,5.2vw,4.35rem)] font-semibold leading-[1.09] tracking-[-0.02em] text-[#FBF9F5]"
                  >
                    Reach to Unreached.
                    <span className="mt-1 block italic font-medium text-[#E2C174]">
                      Learning Beyond the Classroom
                    </span>
                  </motion.h1>

                  <motion.p
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.48, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-5 max-w-xl text-[15px] sm:text-base leading-[1.78] text-[#FBF9F5]/88"
                  >
                    Discover what&apos;s happening across the Department of Lifelong Learning &amp;
                    Extension (DLLE) at K.P.B. Hinduja College — coastal cleanups, career
                    exhibitions, civic rallies, workshops, and student-led community impact across
                    Mumbai.
                  </motion.p>

                  <motion.div
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.44, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-8 flex flex-col sm:flex-row gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => scrollToSection('events')}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md bg-[#D4AF60] px-6 py-3 text-sm font-semibold text-[#0F1E36] hover:bg-[#C89F4C] active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <span>Explore What&apos;s Happening</span>
                      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('gallery')}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md border border-[#FBF9F5]/40 bg-[#0A1426]/65 px-6 py-3 text-sm font-semibold text-[#FBF9F5] hover:border-[#E2C174] hover:bg-[#0F1E36]/90 active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <span>Browse Photo Albums</span>
                    </button>
                  </motion.div>

                  {/* Mobile Compact Up-Next Quick-Jump Bar */}
                  {nextSpotlightEvent && (
                    <button
                      type="button"
                      onClick={() => setSelectedEvent(nextSpotlightEvent)}
                      className="lg:hidden mt-6 flex w-full items-center justify-between gap-3 rounded-md border border-[#D4AF60]/35 bg-[#0A1426]/85 px-4 py-3 text-left hover:border-[#E2C174] active:scale-[0.99] transition-all cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#E2C174]">
                          Up Next · {nextSpotlightEvent.date}
                        </p>
                        <p className="mt-0.5 truncate text-xs sm:text-sm font-semibold text-[#FBF9F5]">
                          {nextSpotlightEvent.title}
                        </p>
                      </div>
                      <ArrowUpRight
                        className="h-4 w-4 text-[#E2C174] shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>

                {/* Campus Pulse Card */}
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.56, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="hidden lg:flex lg:col-span-4 justify-end"
                >
                  <div className="future-glass-hero w-full max-w-[356px] rounded-xl border border-[#D4AF60]/38 p-5">
                    <p className="font-mono text-[10px] font-medium tracking-[0.16em] text-[#E2C174]">
                      ॥ शीलं परं वरम् ॥ · CAMPUS PULSE
                    </p>
                    <p className="mt-2 font-serif italic text-[17px] text-[#FBF9F5] leading-snug">
                      K.P.B. Hinduja College · Worli Campus
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-[#FBF9F5]/75 tabular-nums">
                      {activityStats.completedCount} Events Conducted ·{' '}
                      {activityStats.upcomingCount} Coming Up · NAAC A+ (3.59)
                    </p>

                    {/* Clickable Mini Exhibition Preview */}
                    {activeGallery.length > 0 && (
                      <div className="mt-4 pt-3.5 border-t border-white/12">
                        <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.12em] text-[#E2C174]/90 mb-2">
                          <span>Moments from the Field</span>
                          <button
                            type="button"
                            onClick={() => scrollToSection('gallery')}
                            className="hover:text-white transition-colors cursor-pointer"
                          >
                            All {activeGallery.length} →
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {activeGallery.slice(0, 3).map((photo, photoIdx) => (
                            <button
                              key={photo.id}
                              type="button"
                              onClick={() => {
                                setLightboxItems(activeGallery);
                                setLightboxIndex(photoIdx);
                              }}
                              aria-label={`Open gallery photograph: ${photo.title}`}
                              className="overflow-hidden rounded-sm border border-white/20 bg-[#071122] hover:border-[#E2C174] transition-colors cursor-pointer"
                            >
                              <EditorialImage
                                src={photo.image}
                                alt={photo.title}
                                title={photo.title}
                                priority
                                className="aspect-[4/3] w-full"
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {nextSpotlightEvent && (
                      <button
                        type="button"
                        onClick={() => setSelectedEvent(nextSpotlightEvent)}
                        className="group mt-4 flex w-full items-center justify-between gap-3 rounded-md border border-[#D4AF60]/30 bg-white/[0.06] px-3.5 py-2.5 text-left hover:border-[#E2C174] hover:bg-white/[0.11] transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#E2C174]">
                            Up Next · {nextSpotlightEvent.date}
                          </p>
                          <p className="mt-0.5 truncate text-xs font-semibold text-[#FBF9F5]">
                            {nextSpotlightEvent.title}
                          </p>
                        </div>
                        <ArrowUpRight
                          className="h-4 w-4 text-[#E2C174] shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                    )}
                  </div>
                </motion.div>
              </div>
            </div>
          </div>

          {/* Live Dynamic Public Impact Plaque */}
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-10 sm:pb-14 border-b border-[#0F1E36]/10">
            <div
              className={`relative -mt-12 sm:-mt-16 z-10 overflow-hidden rounded-lg heritage-navy-plaque ${themeAccentClass} border border-[#D4AF60]/30 text-[#FBF9F5] shadow-md ${
                themeMode === 'convocation' ? 'ring-1 ring-[#D4AF60]/50' : ''
              }`}
            >
              <HeritageCrest
                variant="watermark"
                className="pointer-events-none absolute -right-6 -bottom-8 h-48 w-48 opacity-[0.05]"
              />
              <div className="relative grid grid-cols-2 lg:grid-cols-4">
                {publicMetrics.map((metric, idx) => (
                  <div
                    key={metric.label}
                    className={`p-4 sm:p-7 ${
                      idx % 2 === 1 ? 'border-l border-white/10' : ''
                    } ${idx > 0 ? 'lg:border-l lg:border-white/10' : ''} ${
                      idx >= 2 ? 'border-t border-white/10 lg:border-t-0' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                      <span className="font-serif text-2xl sm:text-[38px] font-semibold leading-none tracking-tight text-[#FBF9F5] tabular-nums">
                        <AnimatedMetricValue value={metric.value} />
                      </span>
                      <span className="font-mono text-[11px] sm:text-xs font-medium text-[#E2C174]">
                        {metric.unit}
                      </span>
                    </div>
                    <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm font-semibold text-[#FBF9F5]">
                      {metric.label}
                    </p>
                    <p className="mt-0.5 text-[11px] sm:text-xs text-[#FBF9F5]/72 leading-relaxed">
                      {metric.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quiet Operational Campus Desk Strip + One-Tap Share */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5 text-xs sm:text-sm text-[#57534E]">
              <p className="flex items-start sm:items-center gap-2">
                <MapPin className="h-4 w-4 text-[#8B6B2E] shrink-0 mt-0.5 sm:mt-0" aria-hidden="true" />
                <span>{WORLI_CAMPUS.shortLine}</span>
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <p className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#8B6B2E] shrink-0" aria-hidden="true" />
                  <span>DLLE Desk Open {WORLI_CAMPUS.deskHours}</span>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    document
                      .getElementById('experience')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#8B6B2E] hover:text-[#0F1E36] transition-colors cursor-pointer"
                >
                  <span>Mumbai Impact Atlas</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleSharePortal}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0F1E36] hover:text-[#8B6B2E] transition-colors cursor-pointer"
                >
                  <Share2 className="h-3.5 w-3.5 text-[#8B6B2E]" aria-hidden="true" />
                  <span>Share Portal</span>
                </button>
              </div>
            </div>
          </div>

          {/* Archival Editorial Monograph Statement */}
          <MonographPrefaceStrip />

          {/* Live Visual Chronicle Filmstrip (Every Frame Clickable to Lightbox) */}
          <MomentsShowcaseStrip
            items={activeGallery}
            onOpenPhoto={(items, index) => {
              setLightboxItems(items);
              setLightboxIndex(index);
            }}
            onExploreGallery={() => scrollToSection('gallery')}
          />
        </section>

        {/* ==================== WHAT'S HAPPENING & EVENTS CHRONICLE ==================== */}
        <section id="events" className="scroll-mt-16 heritage-stone-bg border-b border-[#0F1E36]/10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#8B6B2E]">
                  What&apos;s Happening at DLLE Hinduja
                </p>
                <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold tracking-[-0.015em] text-[#0F1E36]">
                  Events, Drives &amp; Campus Buzz
                </h2>
                <p className="mt-2 max-w-2xl text-sm sm:text-[15px] text-[#57534E] leading-relaxed">
                  See everything DLLE Hinduja has conducted this academic year and what is lined up
                  next — from coastal cleanups and civic rallies to campus workshops and career
                  exhibitions.
                </p>
              </div>

              {/* Search + Grid / Timeline Switcher */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                <div ref={eventSearchWrapRef} className="relative w-full sm:w-80 lg:w-[22rem]">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B6B2E]"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    role="combobox"
                    aria-expanded={eventSearchOpen && isSearchingEvents}
                    aria-controls="events-search-suggestions"
                    aria-autocomplete="list"
                    inputMode="search"
                    autoComplete="off"
                    value={eventQuery}
                    onFocus={() => setEventSearchOpen(true)}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      if (!eventQuery.trim() && nextVal.trim() && eventFilter !== 'All') {
                        setEventFilter('All');
                      }
                      setEventQuery(nextVal);
                      setEventSearchOpen(true);
                      setHighlightedSearchIdx(-1);
                    }}
                    onKeyDown={(e) => {
                      const previewList = gridEvents.slice(0, 6);
                      if (e.key === 'ArrowDown' && isSearchingEvents && previewList.length > 0) {
                        e.preventDefault();
                        setEventSearchOpen(true);
                        setHighlightedSearchIdx((prev) => (prev + 1) % previewList.length);
                      } else if (e.key === 'ArrowUp' && isSearchingEvents && previewList.length > 0) {
                        e.preventDefault();
                        setEventSearchOpen(true);
                        setHighlightedSearchIdx((prev) =>
                          prev <= 0 ? previewList.length - 1 : prev - 1
                        );
                      } else if (e.key === 'Enter') {
                        e.preventDefault();
                        if (
                          highlightedSearchIdx >= 0 &&
                          previewList[highlightedSearchIdx]
                        ) {
                          setSelectedEvent(previewList[highlightedSearchIdx]);
                          setEventSearchOpen(false);
                          setHighlightedSearchIdx(-1);
                        } else {
                          setEventSearchOpen(false);
                          eventsResultsRef.current?.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start',
                          });
                        }
                      } else if (e.key === 'Escape') {
                        if (eventSearchOpen) {
                          setEventSearchOpen(false);
                          setHighlightedSearchIdx(-1);
                        } else if (eventQuery) {
                          setEventQuery('');
                        }
                      }
                    }}
                    placeholder="Search events, dates, venues (e.g. Worli, Dec)..."
                    aria-label="Search DLLE events"
                    className={`h-11 w-full rounded-md border bg-white pl-10 text-sm text-[#1A1A1A] placeholder:text-[#57534E]/75 transition-colors focus:outline-none focus:border-[#8B6B2E] focus:ring-2 focus:ring-[#8B6B2E]/25 ${
                      isSearchingEvents ? 'border-[#8B6B2E] pr-24' : 'border-[#0F1E36]/20 pr-9'
                    }`}
                  />
                  {isSearchingEvents && (
                    <span className="pointer-events-none absolute right-9 top-1/2 -translate-y-1/2 font-mono text-[11px] font-semibold text-[#8B6B2E] tabular-nums">
                      {gridEvents.length} {gridEvents.length === 1 ? 'hit' : 'hits'}
                    </span>
                  )}
                  {eventQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setEventQuery('');
                        setEventSearchOpen(false);
                        setHighlightedSearchIdx(-1);
                      }}
                      aria-label="Clear event search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-md text-[#57534E] hover:bg-[#F2EEE6] hover:text-[#0F1E36] cursor-pointer"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}

                  {/* Instant Live Search Results Dropdown */}
                  {eventSearchOpen && isSearchingEvents && (
                    <div
                      id="events-search-suggestions"
                      role="listbox"
                      aria-label="Matching DLLE events"
                      className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-lg border border-[#0F1E36]/15 bg-white shadow-[0_18px_40px_-14px_rgba(15,30,54,0.28)]"
                    >
                      {gridEvents.length === 0 ? (
                        <div className="p-4 text-center">
                          <p className="font-serif text-sm font-semibold text-[#0F1E36]">
                            No events found for &ldquo;{eventQuery.trim()}&rdquo;
                          </p>
                          <p className="mt-1 text-xs text-[#57534E]">
                            Try searching &ldquo;Training&rdquo;, &ldquo;Beach&rdquo;, &ldquo;Worli&rdquo;, or &ldquo;Dec&rdquo;.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setEventQuery('');
                              setEventFilter('All');
                              setEventVenue('All');
                              setEventSearchOpen(false);
                            }}
                            className="mt-2.5 inline-flex items-center rounded-md bg-[#0F1E36] px-3 py-1.5 text-xs font-semibold text-[#FBF9F5] hover:bg-[#1A3154] cursor-pointer"
                          >
                            Reset search
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="max-h-72 overflow-y-auto divide-y divide-[#0F1E36]/8">
                            {gridEvents.slice(0, 6).map((ev, idx) => {
                              const isHighlighted = idx === highlightedSearchIdx;
                              return (
                                <button
                                  key={ev.id}
                                  type="button"
                                  role="option"
                                  aria-selected={isHighlighted}
                                  onMouseEnter={() => setHighlightedSearchIdx(idx)}
                                  onClick={() => {
                                    setSelectedEvent(ev);
                                    setEventSearchOpen(false);
                                    setHighlightedSearchIdx(-1);
                                  }}
                                  className={`flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                                    isHighlighted ? 'bg-[#F7F3EA]' : 'hover:bg-[#FBF9F5]'
                                  }`}
                                >
                                  {ev.image ? (
                                    <img
                                      src={ev.image}
                                      alt=""
                                      className="h-11 w-14 shrink-0 rounded-sm object-cover bg-[#0F1E36]"
                                    />
                                  ) : (
                                    <div className="flex h-11 w-14 shrink-0 items-center justify-center rounded-sm bg-[#0F1E36] font-mono text-[10px] font-semibold text-[#E2C174]">
                                      DLLE
                                    </div>
                                  )}
                                  <div className="min-w-0 flex-1">
                                    <p className="truncate font-serif text-sm font-semibold text-[#0F1E36]">
                                      {ev.title}
                                    </p>
                                    <p className="mt-0.5 truncate font-mono text-[11px] text-[#57534E] tabular-nums">
                                      <span className="text-[#8B6B2E] font-medium">{ev.date}</span> ·{' '}
                                      {ev.category} · {ev.venue.split(',')[0]}
                                    </p>
                                  </div>
                                  <ArrowUpRight
                                    className="h-3.5 w-3.5 shrink-0 text-[#8B6B2E]"
                                    aria-hidden="true"
                                  />
                                </button>
                              );
                            })}
                          </div>
                          <div className="flex items-center justify-between gap-2 border-t border-[#0F1E36]/10 bg-[#FBF9F5] px-3.5 py-2 text-[11px]">
                            <span className="font-mono text-[#57534E] tabular-nums">
                              {gridEvents.length} matching{' '}
                              {gridEvents.length === 1 ? 'event' : 'events'}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setEventSearchOpen(false);
                                eventsResultsRef.current?.scrollIntoView({
                                  behavior: 'smooth',
                                  block: 'start',
                                });
                              }}
                              className="font-semibold text-[#0F1E36] hover:text-[#8B6B2E] cursor-pointer"
                            >
                              View in grid &darr;
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>

                <div
                  role="group"
                  aria-label="Event layout mode"
                  className="flex w-full sm:w-auto sm:inline-flex rounded-md border border-[#0F1E36]/15 bg-white p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setEventViewMode('grid')}
                    className={`flex-1 sm:flex-initial inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-sm px-3.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      eventViewMode === 'grid'
                        ? 'bg-[#0F1E36] text-[#FBF9F5]'
                        : 'text-[#57534E] hover:text-[#0F1E36]'
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Cards</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEventViewMode('timeline')}
                    className={`flex-1 sm:flex-initial inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-sm px-3.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      eventViewMode === 'timeline'
                        ? 'bg-[#0F1E36] text-[#FBF9F5]'
                        : 'text-[#57534E] hover:text-[#0F1E36]'
                    }`}
                  >
                    <List className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Timeline</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Academic Cycle Switcher (2026–27 Active vs 2025–26 Official Register vs All) */}
            <div className="mt-7 flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3 border-b border-[#0F1E36]/12 pb-5">
              <div
                role="tablist"
                aria-label="Academic Year Cycle"
                className="flex max-w-full overflow-x-auto no-scrollbar items-center gap-1 rounded-lg border border-[#0F1E36]/15 bg-white p-1"
              >
                {(
                  [
                    {
                      id: '2026–27' as const,
                      label: '2026–27 Active',
                      count: eventsByCycle.cycle2627.length,
                    },
                    {
                      id: '2025–26' as const,
                      label: '2025–26 Register',
                      count: eventsByCycle.cycle2526.length,
                    },
                    {
                      id: 'All' as const,
                      label: 'All Cycles',
                      count: activeEvents.length,
                    },
                  ] as const
                ).map((tab) => {
                  const isActive = eventCycle === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setEventCycle(tab.id);
                        setEventFilter('All');
                        setEventVenue('All');
                      }}
                      className={`min-h-[40px] rounded-md px-3 sm:px-3.5 py-1.5 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                        isActive
                          ? 'bg-[#0F1E36] text-[#FBF9F5] shadow-xs'
                          : 'text-[#57534E] hover:text-[#0F1E36] hover:bg-[#FBF9F5]'
                      }`}
                    >
                      {tab.label} ({tab.count})
                    </button>
                  );
                })}
              </div>

              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#57534E] tabular-nums">
                {eventCycle === '2025–26'
                  ? 'Official Event Management Register · 42 Programmes · 212 Hours'
                  : eventCycle === 'All'
                  ? `Combined Archive · ${activeEvents.length} Programmes (2025–27)`
                  : 'Current Cycle Chronicle · Photo Stories & Upcoming Drives'}
              </p>
            </div>

            {/* Public Event Tally & Interactive Category Breakdown (hidden while searching or filtering by venue so results appear immediately) */}
            {!isSearchingEvents && activeVenue === 'All' && (
              <EventPulseSummaryCard
                cycleLabel={
                  eventCycle === '2025–26'
                    ? 'Academic Cycle 2025–26'
                    : eventCycle === 'All'
                    ? 'Academic Cycles 2025–27'
                    : 'Academic Cycle 2026–27'
                }
                totalEvents={activityStats.scopedTotal}
                completedCount={activityStats.scopedCompleted}
                upcomingCount={activityStats.scopedUpcoming}
                totalParticipants={activityStats.scopedParticipants}
                totalCreditHours={activityStats.scopedCreditHours}
                categoryBreakdown={activityStats.categoryBreakdown}
                maxCategoryCount={activityStats.maxCategoryCount}
                activeFilter={eventFilter}
                onSelectCategory={(cat) => setEventFilter(cat)}
              />
            )}

            {/* Venue Quick-Filter Dropdown + Category Filter Tabs */}
            <div
              ref={eventsResultsRef}
              className="mt-6 sm:mt-7 scroll-mt-20 flex flex-col sm:flex-row sm:items-center gap-3"
            >
              {/* Mobile-First Native Venue Quick-Filter Dropdown */}
              <div className="relative w-full sm:w-64 md:w-72 shrink-0">
                <MapPin
                  className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${
                    activeVenue !== 'All' ? 'text-[#8B6B2E]' : 'text-[#57534E]'
                  }`}
                  aria-hidden="true"
                />
                <select
                  id="event-venue-filter"
                  aria-label="Filter events by venue"
                  value={activeVenue}
                  onChange={(e) => {
                    const nextVenue = e.target.value;
                    setEventVenue(nextVenue);
                    if (nextVenue !== 'All' && eventFilter !== 'All') {
                      const hasMatch = queryMatchedEvents.some((ev) => {
                        if (getVenueGroupLabel(ev.venue) !== nextVenue) return false;
                        if (eventFilter === 'Upcoming' || eventFilter === 'Completed') {
                          return ev.status === eventFilter;
                        }
                        return ev.category === eventFilter;
                      });
                      if (!hasMatch) setEventFilter('All');
                    }
                  }}
                  className={`h-11 w-full appearance-none rounded-md border pl-9 text-sm sm:text-[13px] font-semibold transition-colors cursor-pointer focus:border-[#0F1E36] focus:outline-none focus:ring-2 focus:ring-[#8B6B2E]/25 truncate ${
                    activeVenue !== 'All'
                      ? 'border-[#8B6B2E] bg-[#FBF7EE] text-[#0F1E36] pr-14'
                      : 'border-[#0F1E36]/15 bg-white text-[#0F1E36] hover:border-[#8B6B2E]/50 pr-9'
                  }`}
                >
                  <option value="All">All Venues ({queryMatchedEvents.length})</option>
                  {venueOptions.map((venue) => (
                    <option key={venue.label} value={venue.label}>
                      {venue.label} ({venue.count})
                    </option>
                  ))}
                </select>
                {activeVenue !== 'All' && (
                  <button
                    type="button"
                    onClick={() => setEventVenue('All')}
                    aria-label="Clear venue filter"
                    className="absolute right-8 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-sm text-[#57534E] hover:bg-[#0F1E36]/10 hover:text-[#0F1E36] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
                <ChevronDown
                  className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E]"
                  aria-hidden="true"
                />
              </div>

              {/* Category Filters with Live Counts */}
              <div
                role="tablist"
                aria-label="Filter events"
                className="flex flex-1 min-w-0 items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
              >
                {EVENT_FILTERS.filter((filter) => {
                  if (filter === 'All') return true;
                  return getEventFilterCount(filter) > 0;
                }).map((filter) => {
                  const active = eventFilter === filter;
                  const count = getEventFilterCount(filter);
                  return (
                    <button
                      key={filter}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setEventFilter(filter)}
                      className={`min-h-[42px] rounded-md px-3.5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                        active
                          ? 'bg-[#0F1E36] text-[#FBF9F5]'
                          : 'border border-[#0F1E36]/15 bg-white text-[#57534E] hover:text-[#0F1E36] hover:border-[#8B6B2E]/50'
                      }`}
                    >
                      {filter} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Search / Venue Results Summary Bar */}
            {(isSearchingEvents || activeVenue !== 'All') && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#8B6B2E]/35 bg-white px-4 py-3 text-xs sm:text-sm shadow-xs">
                <p className="text-[#0F1E36]">
                  Showing{' '}
                  <strong className="font-mono tabular-nums">{gridEvents.length}</strong>{' '}
                  {gridEvents.length === 1 ? 'event' : 'events'}
                  {isSearchingEvents ? (
                    <>
                      {' '}
                      across 2025–27 for{' '}
                      <span className="font-semibold text-[#8B6B2E]">
                        &ldquo;{eventQuery.trim()}&rdquo;
                      </span>
                    </>
                  ) : null}
                  {activeVenue !== 'All' ? (
                    <>
                      {' '}
                      at <span className="font-semibold text-[#8B6B2E]">{activeVenue}</span>
                    </>
                  ) : null}
                  {eventFilter !== 'All' ? ` in ${eventFilter}` : ''}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEventQuery('');
                    setEventFilter('All');
                    setEventVenue('All');
                    setEventSearchOpen(false);
                  }}
                  className="font-semibold text-[#0F1E36] underline underline-offset-4 hover:text-[#8B6B2E] cursor-pointer"
                >
                  Clear filters
                </button>
              </div>
            )}

            {/* Featured Upcoming Event Showcase */}
            {featuredEvents.length > 0 && (
              <FeaturedEventCarousel
                events={featuredEvents}
                themeMode={themeMode}
                onSelectEvent={setSelectedEvent}
                onShareEvent={handleQuickShareEvent}
                sharedEventId={sharedEventId}
              />
            )}

            {/* Empty Search Fallback OR Editorial Cards Grid / Official Archive Ledger / Chronological Timeline */}
            {gridEvents.length === 0 ? (
              <div className="mt-8 rounded-lg border border-[#0F1E36]/12 bg-white py-12 px-6 text-center">
                <p className="font-serif text-lg font-semibold text-[#0F1E36]">
                  No events match &ldquo;
                  {eventQuery.trim() || (activeVenue !== 'All' ? activeVenue : eventFilter)}&rdquo;.
                </p>
                <p className="mt-1 text-sm text-[#57534E]">
                  Try clearing your filters or switching back to all programmes.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEventFilter('All');
                    setEventVenue('All');
                    setEventQuery('');
                    setEventSearchOpen(false);
                  }}
                  className="mt-4 inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#0F1E36] px-5 text-sm font-semibold text-[#FBF9F5] hover:bg-[#1A3154] cursor-pointer"
                >
                  Show All Events ({activeEvents.length})
                </button>
              </div>
            ) : eventViewMode === 'timeline' ? (
              <EventTimelineView
                events={gridEvents}
                onSelectEvent={setSelectedEvent}
                instant
              />
            ) : (
              <>
                {cardDisplayEvents.length > 0 && (
                  <div className="mt-7 sm:mt-9 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 items-stretch">
                    {cardDisplayEvents.map((event, idx) => {
                      const mod = cardDisplayEvents.length % 3;
                      const isLeadWide =
                        idx === 0 &&
                        !isSearchingEvents &&
                        activeVenue === 'All' &&
                        cardDisplayEvents.length >= 4 &&
                        mod === 2;
                      const isLeadFull =
                        idx === 0 &&
                        !isSearchingEvents &&
                        activeVenue === 'All' &&
                        cardDisplayEvents.length >= 4 &&
                        mod === 1;
                      const isLeadCard = isLeadWide || isLeadFull;
                      const photoCount = event.galleryImages?.length ?? (event.image ? 1 : 0);

                      const isShared = sharedEventId === event.id;

                      if (isLeadCard) {
                    return (
                      <article
                        key={event.id}
                        onClick={() => setSelectedEvent(event)}
                        className={`group relative flex flex-col overflow-hidden rounded-xl border border-[#0F1E36]/14 bg-white shadow-[0_2px_10px_-4px_rgba(15,30,54,0.08)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#8B6B2E]/75 hover:shadow-[0_22px_44px_-18px_rgba(15,30,54,0.22)] motion-reduce:transform-none cursor-pointer ${
                          isLeadFull
                            ? 'md:col-span-2 lg:col-span-6'
                            : 'md:col-span-2 lg:col-span-4'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2.5px] origin-left scale-x-0 bg-gradient-to-r from-[#8B6B2E] via-[#D4AF60] to-[#8B6B2E] transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
                        />
                        <div className="grid flex-1 grid-cols-1 md:grid-cols-12">
                          {/* Lead Media Column */}
                          <div className="relative md:col-span-6 overflow-hidden bg-[#0F1E36] min-h-[240px] md:min-h-[320px]">
                            {event.image ? (
                              <EditorialImage
                                src={event.image}
                                alt={event.title}
                                title={event.title}
                                priority
                                className="h-full w-full aspect-[16/10] md:aspect-auto transition-transform duration-500 ease-out group-hover:scale-[1.045] motion-reduce:transform-none"
                              />
                            ) : (
                              <div className="flex h-full min-h-[240px] flex-col justify-between p-6 text-[#FBF9F5]">
                                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#E2C174]">
                                  {event.projectCode}
                                </span>
                                <p className="font-serif text-2xl font-semibold leading-snug">
                                  {event.figureLabel || event.title}
                                </p>
                                <span className="font-mono text-xs text-[#FBF9F5]/80">
                                  {event.date}
                                </span>
                              </div>
                            )}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#08111F]/90 via-[#08111F]/35 to-transparent"
                            />
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 px-4 py-3 font-mono text-xs tabular-nums">
                              <span className="font-semibold text-[#E2C174]">{event.date}</span>
                              {photoCount > 1 && (
                                <span className="inline-flex items-center gap-1.5 text-[#FBF9F5]/95">
                                  <Images className="h-3.5 w-3.5 text-[#E2C174]" aria-hidden="true" />
                                  <span>{photoCount} Photos</span>
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Lead Editorial Copy Column */}
                          <div className="md:col-span-6 flex flex-col justify-between p-6 sm:p-7">
                            <div>
                              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8B6B2E]">
                                Featured Chronicle · {event.category}
                              </p>
                              <h3 className="mt-2.5 font-serif text-2xl sm:text-[26px] font-semibold leading-[1.2] text-[#0F1E36] group-hover:text-[#8B6B2E] transition-colors duration-200">
                                {event.title}
                              </h3>
                              <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#57534E] line-clamp-4">
                                {event.summary}
                              </p>
                              {event.highlights?.[0] && (
                                <p className="mt-3.5 border-t border-[#0F1E36]/10 pt-3 text-xs sm:text-[13px] text-[#44403C] line-clamp-2 leading-relaxed">
                                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8B6B2E] mr-2">
                                    Key Highlight
                                  </span>
                                  {event.highlights[0]}
                                </p>
                              )}
                            </div>

                            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#0F1E36]/10 pt-4">
                              <span className="inline-flex items-center gap-1.5 min-w-0 text-xs text-[#57534E]">
                                <MapPin
                                  className="h-3.5 w-3.5 shrink-0 text-[#8B6B2E]"
                                  aria-hidden="true"
                                />
                                <span className="truncate max-w-[200px]">
                                  {event.venue.split(',')[0]}
                                </span>
                              </span>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleQuickShareEvent(event);
                                  }}
                                  aria-label={`Share ${event.title}`}
                                  title="Share event"
                                  className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-md border px-2.5 text-xs font-semibold transition-all duration-200 active:scale-95 cursor-pointer ${
                                    isShared
                                      ? 'border-[#8B6B2E]/65 bg-[#0F1E36] text-[#E2C174]'
                                      : 'border-[#0F1E36]/15 bg-[#FBF9F5] text-[#0F1E36] hover:border-[#8B6B2E]/65 hover:bg-[#0F1E36] hover:text-[#FBF9F5]'
                                  }`}
                                >
                                  {isShared ? (
                                    <>
                                      <Check className="h-3.5 w-3.5 text-[#E2C174]" aria-hidden="true" />
                                      <span>Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Share2 className="h-3.5 w-3.5 text-[#8B6B2E]" aria-hidden="true" />
                                      <span>Share</span>
                                    </>
                                  )}
                                </button>
                                <span className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#0F1E36] px-3.5 text-xs font-semibold text-[#FBF9F5] group-hover:bg-[#1A3154] transition-colors">
                                  <span>Explore Event</span>
                                  <ArrowRight
                                    className="h-3.5 w-3.5 text-[#E2C174] transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none"
                                    aria-hidden="true"
                                  />
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  }

                  return (
                    <article
                      key={event.id}
                      onClick={() => setSelectedEvent(event)}
                      className="lg:col-span-2 group relative flex flex-col overflow-hidden rounded-xl border border-[#0F1E36]/12 bg-white shadow-[0_1px_4px_rgba(15,30,54,0.05)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#8B6B2E]/70 hover:shadow-[0_20px_38px_-16px_rgba(15,30,54,0.2)] motion-reduce:transform-none cursor-pointer"
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2.5px] origin-left scale-x-0 bg-gradient-to-r from-[#8B6B2E] via-[#D4AF60] to-[#8B6B2E] transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
                      />
                      {event.image ? (
                        <div className="relative overflow-hidden bg-[#0F1E36]">
                          <EditorialImage
                            src={event.image}
                            alt={event.title}
                            title={event.title}
                            priority={idx < 3}
                            className="aspect-[16/10] w-full transition-transform duration-500 ease-out group-hover:scale-[1.045] motion-reduce:transform-none"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#08111F]/90 via-[#08111F]/35 to-transparent"
                          />
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 px-4 py-2.5 text-[11px] font-mono tabular-nums">
                            <span className="font-semibold text-[#E2C174]">{event.date}</span>
                            <span className="inline-flex items-center gap-1 text-[#FBF9F5]/95">
                              {photoCount > 1 ? (
                                <>
                                  <Images className="h-3 w-3 text-[#E2C174]" aria-hidden="true" />
                                  <span>{photoCount} Photos</span>
                                </>
                              ) : (
                                <span>{event.status}</span>
                              )}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <div className="relative flex aspect-[16/10] flex-col justify-between overflow-hidden bg-[#0F1E36] p-5 text-[#FBF9F5]">
                          <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#E2C174]">
                            <span>{event.projectCode}</span>
                            <span>{event.category}</span>
                          </div>
                          <div className="my-auto py-2">
                            <p className="font-serif text-lg font-semibold leading-snug text-[#FBF9F5] line-clamp-2">
                              {event.figureLabel || event.title}
                            </p>
                          </div>
                          <div className="flex items-center justify-between gap-2 border-t border-white/12 pt-2 text-[11px] font-mono tabular-nums">
                            <span className="text-[#E2C174] font-medium">{event.date}</span>
                            <span className="text-[#FBF9F5]/90">{event.status}</span>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                        <div>
                          <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                            <span className="font-semibold uppercase tracking-[0.11em] text-[#8B6B2E]">
                              {event.category}
                            </span>
                            <span
                              className={
                                event.status === 'Upcoming'
                                  ? 'font-semibold text-[#0F1E36]'
                                  : 'text-[#57534E]'
                              }
                            >
                              {event.status}
                            </span>
                          </div>

                          <h3 className="mt-2 font-serif text-lg sm:text-[19px] font-semibold text-[#0F1E36] leading-snug line-clamp-2 min-h-[2.9rem] group-hover:text-[#8B6B2E] transition-colors duration-200">
                            {event.title}
                          </h3>
                          <p className="mt-2 text-sm text-[#57534E] line-clamp-3 leading-relaxed">
                            {event.summary}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-2.5 border-t border-[#0F1E36]/10 pt-3.5">
                          <span className="inline-flex items-center gap-1.5 min-w-0 text-xs text-[#57534E]">
                            <MapPin
                              className="h-3.5 w-3.5 shrink-0 text-[#8B6B2E]"
                              aria-hidden="true"
                            />
                            <span className="truncate">{event.venue.split(',')[0]}</span>
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleQuickShareEvent(event);
                              }}
                              aria-label={`Share ${event.title}`}
                              title={isShared ? 'Event details copied' : 'Share event'}
                              className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-all duration-200 active:scale-95 cursor-pointer ${
                                isShared
                                  ? 'border-[#8B6B2E]/65 bg-[#0F1E36] text-[#E2C174]'
                                  : 'border-[#0F1E36]/14 bg-[#FBF9F5] text-[#0F1E36] hover:border-[#8B6B2E]/65 hover:bg-[#0F1E36] hover:text-[#E2C174]'
                              }`}
                            >
                              {isShared ? (
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                            </button>
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F1E36] group-hover:text-[#8B6B2E] transition-colors">
                              <span>View Story</span>
                              <ArrowUpRight
                                className="h-3.5 w-3.5 text-[#8B6B2E] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                                aria-hidden="true"
                              />
                            </span>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
                  </div>
                )}

                {ledgerDisplayEvents.length > 0 && (
                  <EventArchiveLedger
                    events={ledgerDisplayEvents}
                    heading={
                      isSearchingEvents
                        ? `Matching 2025–26 Register Entries (${ledgerDisplayEvents.length})`
                        : eventFilter !== 'All'
                        ? `Official 2025–26 Register — ${eventFilter}`
                        : 'Official Event Management Register — Academic Year 2025–26'
                    }
                    onSelectEvent={setSelectedEvent}
                  />
                )}
              </>
            )}
          </div>
        </section>

        {/* ==================== MUMBAI IMPACT ATLAS ==================== */}
        <SpecialShowcaseStudio
          events={activeEvents}
          onOpenEvent={setSelectedEvent}
        />

        {/* ==================== 3D HALL OF MEMORIES (INTERACTIVE ORBIT VAULT) ==================== */}
        <MemoryOrbitVault
          items={activeGallery}
          onInspectPhoto={(items, index) => {
            setLightboxItems(items);
            setLightboxIndex(index);
          }}
        />

        {/* ==================== CAMPUS & COMMUNITY GALLERY ==================== */}
        <section
          id="gallery"
          className="relative scroll-mt-16 overflow-hidden bg-gradient-to-b from-[#F4ECE0] via-[#FAF6EE] to-[#F1E8DA] text-[#0F1E36] border-b border-[#8B6B2E]/20"
        >
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-22">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#8B6B2E]">
                  Moments in Action
                </p>
                <h2 className="mt-2 font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-[-0.015em] text-[#0F1E36] text-balance">
                  Campus &amp; Community Gallery
                </h2>
                <p className="mt-2.5 max-w-2xl text-sm sm:text-[15px] text-[#57534E] leading-relaxed">
                  Real photographs from Dadar Chowpatty beach cleanups, Maha Walkathon, Mumbai
                  Pustak Mahotsav, Gateway of India Bhajan Sandhya, Skill India workshops, and
                  inclusive community drives.
                </p>
              </div>

              <div className="flex w-full sm:w-auto flex-wrap items-center gap-3 shrink-0">
                <div
                  role="group"
                  aria-label="Gallery view mode"
                  className="flex w-full sm:w-auto sm:inline-flex rounded-lg border border-[#8B6B2E]/25 bg-white/90 p-1 shadow-[0_2px_10px_-6px_rgba(15,30,54,0.12)]"
                >
                  <button
                    type="button"
                    onClick={() => setGalleryViewMode('albums')}
                    className={`flex-1 sm:flex-initial min-h-[40px] rounded-md px-3.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      galleryViewMode === 'albums'
                        ? 'bg-[#0F1E36] text-[#FBF9F5]'
                        : 'text-[#57534E] hover:text-[#0F1E36]'
                    }`}
                  >
                    Event Albums ({galleryAlbums.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setGalleryViewMode('all')}
                    className={`flex-1 sm:flex-initial min-h-[40px] rounded-md px-3.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      galleryViewMode === 'all'
                        ? 'bg-[#0F1E36] text-[#FBF9F5]'
                        : 'text-[#57534E] hover:text-[#0F1E36]'
                    }`}
                  >
                    All Photos ({filteredGallery.length})
                  </button>
                </div>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="Filter gallery photographs"
              className="mt-7 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
            >
              {GALLERY_FILTERS.map((cat) => {
                const active = galleryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setGalleryFilter(cat);
                      setLightboxIndex(null);
                    }}
                    className={`min-h-[42px] rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0F1E36] text-[#FBF9F5] shadow-xs'
                        : 'border border-[#8B6B2E]/25 bg-white/85 text-[#57534E] hover:border-[#8B6B2E]/70 hover:bg-white hover:text-[#0F1E36]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {galleryViewMode === 'albums' ? (
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-6 items-stretch">
                {galleryAlbums.map((album, albumIdx) => {
                  const albumMod = galleryAlbums.length % 3;
                  const isFeaturedAlbumWide =
                    albumIdx === 0 && galleryAlbums.length >= 4 && albumMod === 2;
                  const isFeaturedAlbumFull =
                    albumIdx === 0 && galleryAlbums.length >= 4 && albumMod === 1;
                  const isFeaturedAlbum = isFeaturedAlbumWide || isFeaturedAlbumFull;
                  const secondaryPhotos = album.photos.slice(1, 4);
                  const remainingAfterStrip = Math.max(0, album.photos.length - 4);

                  if (isFeaturedAlbum) {
                    const sidePhotos = album.photos.slice(1, 3);
                    const remainingSide = Math.max(0, album.photos.length - 3);
                    return (
                      <CinemaPhotoCard
                        key={album.name}
                        index={albumIdx}
                        tiltStrength={4.5}
                        onClick={() => {
                          setLightboxItems(album.photos);
                          setLightboxIndex(0);
                        }}
                        className={
                          isFeaturedAlbumFull
                            ? 'sm:col-span-2 lg:col-span-6'
                            : 'sm:col-span-2 lg:col-span-4'
                        }
                      >
                        <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#8B6B2E]/25 bg-white shadow-[0_14px_34px_-20px_rgba(15,30,54,0.18)] transition-all duration-300 hover:border-[#8B6B2E]/75 hover:shadow-[0_28px_56px_-18px_rgba(139,107,46,0.34)] cursor-pointer">
                          {/* Curated 3-Frame Exhibition Mosaic */}
                          <div className="grid grid-cols-12 gap-2 bg-[#F4EEE3] p-2">
                            <div
                              className={`relative overflow-hidden rounded-xl bg-[#EAE1D2] ${
                                sidePhotos.length > 0 ? 'col-span-12 sm:col-span-8' : 'col-span-12'
                              }`}
                            >
                              <EditorialImage
                                src={album.coverImage}
                                alt={album.name}
                                title={album.name}
                                priority
                                className="aspect-[16/10] sm:h-full w-full"
                                imgClassName="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.09]"
                              />
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0F1E36]/85 via-[#0F1E36]/30 to-transparent"
                              />
                              <div className="pointer-events-none absolute left-3.5 bottom-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F6DF9C] tabular-nums transition-transform duration-300 group-hover:-translate-y-0.5">
                                Featured Album · {album.photos.length} Photos · {album.date}
                              </div>
                            </div>

                            {sidePhotos.length > 0 && (
                              <div className="col-span-12 sm:col-span-4 grid grid-cols-2 sm:grid-cols-1 gap-2">
                                {sidePhotos.map((photo, sIdx) => (
                                  <div
                                    key={photo.id}
                                    className="relative overflow-hidden rounded-xl bg-[#EAE1D2]"
                                  >
                                    <EditorialImage
                                      src={photo.image}
                                      alt={photo.title}
                                      title={photo.title}
                                      className="aspect-[16/10] sm:aspect-[4/3] w-full h-full"
                                      imgClassName={`transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                                        sIdx === 0 ? 'delay-75' : 'delay-150'
                                      } group-hover:scale-[1.11]`}
                                    />
                                    {sIdx === sidePhotos.length - 1 && remainingSide > 0 && (
                                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0F1E36]/72 backdrop-blur-[1px]">
                                        <span className="font-serif text-2xl font-semibold text-[#F6DF9C] tabular-nums">
                                          +{remainingSide}
                                        </span>
                                        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#FBF9F5]/95">
                                          More Photos
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                              <div className="min-w-0">
                                <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#0F1E36] leading-snug group-hover:text-[#8B6B2E] transition-colors">
                                  {album.name}
                                </h3>
                                <p className="mt-1.5 text-xs sm:text-sm text-[#57534E] truncate">
                                  <span className="font-medium text-[#8B6B2E]">{album.category}</span>{' '}
                                  · {album.location}
                                </p>
                              </div>
                              <span className="inline-flex items-center gap-2 rounded-lg bg-[#0F1E36] px-4 py-2.5 text-xs font-semibold text-[#FBF9F5] group-hover:bg-[#8B6B2E] transition-colors shrink-0 self-start sm:self-auto">
                                <Images className="h-3.5 w-3.5 text-[#E2C174] group-hover:text-[#FBF9F5]" aria-hidden="true" />
                                <span>Open Album</span>
                                <ArrowRight
                                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                                  aria-hidden="true"
                                />
                              </span>
                            </div>
                          </div>
                        </div>
                      </CinemaPhotoCard>
                    );
                  }

                  return (
                    <CinemaPhotoCard
                      key={album.name}
                      index={albumIdx}
                      tiltStrength={7}
                      onClick={() => {
                        setLightboxItems(album.photos);
                        setLightboxIndex(0);
                      }}
                      className="lg:col-span-2"
                    >
                      <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#8B6B2E]/25 bg-white shadow-[0_12px_30px_-20px_rgba(15,30,54,0.16)] transition-all duration-300 hover:border-[#8B6B2E]/75 hover:shadow-[0_26px_48px_-18px_rgba(139,107,46,0.34)] cursor-pointer">
                        {/* Edge-to-Edge Cover + Warm Gallery Mat Contact Strip */}
                        <div className="bg-[#F4EEE3] p-2">
                          <div className="relative overflow-hidden rounded-xl bg-[#EAE1D2]">
                            <EditorialImage
                              src={album.coverImage}
                              alt={album.name}
                              title={album.name}
                              priority={albumIdx < 3}
                              className="aspect-[16/10] w-full"
                              imgClassName="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.11]"
                            />
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0F1E36]/82 via-[#0F1E36]/28 to-transparent"
                            />
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-3 py-2 font-mono text-[11px] tabular-nums transition-transform duration-300 group-hover:-translate-y-0.5">
                              <span className="font-semibold text-[#F6DF9C]">
                                {album.photos.length}{' '}
                                {album.photos.length === 1 ? 'Photo' : 'Photos'}
                              </span>
                              <span className="text-[#FBF9F5]/92">{album.date}</span>
                            </div>
                          </div>

                          {secondaryPhotos.length > 0 && (
                            <div
                              className={`mt-2 grid gap-1.5 ${
                                secondaryPhotos.length === 1
                                  ? 'grid-cols-1'
                                  : secondaryPhotos.length === 2
                                  ? 'grid-cols-2'
                                  : 'grid-cols-3'
                              }`}
                            >
                              {secondaryPhotos.map((thumb, thumbIdx) => (
                                <div
                                  key={thumb.id}
                                  className="relative overflow-hidden rounded-lg bg-[#EAE1D2]"
                                >
                                  <EditorialImage
                                    src={thumb.image}
                                    alt={thumb.title}
                                    title={thumb.title}
                                    className={`w-full ${
                                      secondaryPhotos.length === 1
                                        ? 'aspect-[21/7]'
                                        : 'aspect-[4/3]'
                                    }`}
                                    imgClassName="transition-transform duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.1]"
                                  />
                                  {thumbIdx === secondaryPhotos.length - 1 &&
                                    remainingAfterStrip > 0 && (
                                      <div className="absolute inset-0 flex items-center justify-center bg-[#0F1E36]/75 font-mono text-xs font-semibold text-[#F6DF9C] tabular-nums">
                                        +{remainingAfterStrip}
                                      </div>
                                    )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-5">
                          <div>
                            <h3 className="font-serif text-lg font-semibold text-[#0F1E36] leading-snug line-clamp-2 min-h-[2.85rem] group-hover:text-[#8B6B2E] transition-colors">
                              {album.name}
                            </h3>
                            <p className="mt-1.5 text-xs text-[#57534E] truncate">
                              <span className="font-medium text-[#8B6B2E]">{album.category}</span> ·{' '}
                              {album.location}
                            </p>
                          </div>

                          <div className="mt-4 flex items-center justify-between border-t border-[#8B6B2E]/15 pt-3.5 text-xs font-semibold text-[#0F1E36] group-hover:text-[#8B6B2E] transition-colors">
                            <span className="inline-flex items-center gap-1.5">
                              <Images className="h-3.5 w-3.5 text-[#8B6B2E]" aria-hidden="true" />
                              <span>Open Event Album</span>
                            </span>
                            <ArrowRight
                              className="h-3.5 w-3.5 text-[#8B6B2E] transition-transform duration-200 group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </div>
                        </div>
                      </div>
                    </CinemaPhotoCard>
                  );
                })}
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {filteredGallery.map((item, idx) => (
                  <CinemaPhotoCard key={item.id} index={idx} as="figure" tiltStrength={7.5}>
                    <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#8B6B2E]/25 bg-white shadow-[0_12px_30px_-20px_rgba(15,30,54,0.16)] transition-all duration-300 hover:border-[#8B6B2E]/75 hover:shadow-[0_26px_48px_-18px_rgba(139,107,46,0.34)]">
                      <div className="bg-[#F4EEE3] p-2">
                        <button
                          type="button"
                          onClick={() => {
                            setLightboxItems(filteredGallery);
                            setLightboxIndex(idx);
                          }}
                          className="relative block w-full overflow-hidden rounded-xl bg-[#EAE1D2] text-left cursor-pointer focus-visible:ring-2 focus-visible:ring-[#8B6B2E]"
                        >
                          <EditorialImage
                            src={item.image}
                            alt={item.title}
                            title={item.title}
                            className="aspect-[16/10] w-full"
                            imgClassName="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.12] group-hover:rotate-[0.6deg]"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0F1E36]/82 via-[#0F1E36]/25 to-transparent"
                          />
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-3.5 py-2.5 font-mono text-[11px] tabular-nums transition-transform duration-300 group-hover:-translate-y-0.5">
                            <span className="font-semibold text-[#F6DF9C]">{item.figureNo}</span>
                            <span className="text-[#FBF9F5]/92">{item.date}</span>
                          </div>
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-lg border border-[#D4AF60]/55 bg-[#0F1E36]/85 text-[#F6DF9C] opacity-0 scale-75 transition-all duration-250 group-hover:opacity-100 group-hover:scale-100"
                          >
                            <ZoomIn className="h-4 w-4" />
                          </span>
                        </button>
                      </div>
                      <figcaption className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                        <div>
                          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.11em] text-[#8B6B2E] truncate">
                            {item.albumName || item.category}
                          </p>
                          <p className="mt-1 font-serif text-base sm:text-lg font-semibold text-[#0F1E36] leading-snug line-clamp-2 group-hover:text-[#8B6B2E] transition-colors">
                            {item.title}
                        </p>
                        <p className="mt-1.5 text-xs sm:text-[13px] text-[#57534E] leading-relaxed line-clamp-2">
                          {item.caption}
                        </p>
                      </div>
                      </figcaption>
                    </div>
                  </CinemaPhotoCard>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ==================== ACHIEVEMENTS & HONOURS ==================== */}
        <section id="achievements" className="scroll-mt-16 heritage-linen-surface">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-22">
            {/* Visual Year-by-Year DLLE Journey Timeline (2023–27) */}
            <RevealOnScroll>
              <JourneyTimeline
                selectedYear={achievementYear}
                onSelectYear={setAchievementYear}
                achievements={activeAchievements}
              />
            </RevealOnScroll>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Left Citation + Press Feature */}
              <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
                <div>
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#8B6B2E]">
                    Honours &amp; Press Recognition
                  </p>
                  <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold tracking-[-0.015em] text-[#0F1E36] text-balance">
                    Achievements Across University &amp; Civic Forums
                  </h2>
                  <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#57534E]">
                    Consistently recognized by the University of Mumbai, press outlets, and local
                    civic forums for street theatre, environmental action, and community service.
                  </p>
                </div>

                <figure>
                  <button
                    type="button"
                    onClick={() => {
                      const pressPhotoIndex = activeGallery.findIndex(
                        (item) => item.image === AWARDS_IMAGE
                      );
                      if (pressPhotoIndex >= 0) {
                        setLightboxItems(activeGallery);
                        setLightboxIndex(pressPhotoIndex);
                      } else {
                        setLightboxItems([
                          {
                            id: 'press-mahanagar',
                            figureNo: 'Press Archive',
                            title: 'Aapla Mahanagar Newspaper Coverage — Beach Cleanup',
                            albumName: 'Press Archive · Mumbai Edition',
                            category: 'Awards',
                            date: 'Sep 2026',
                            location: 'Shivaji Park Beach, Dadar',
                            caption:
                              'Aapla Mahanagar press coverage applauding K.P.B. Hinduja College DLLE volunteers for clearing over 1,000 kg of post-Visarjan coastal waste.',
                            image: AWARDS_IMAGE,
                            aspect: 'standard',
                          },
                        ]);
                        setLightboxIndex(0);
                      }
                    }}
                    aria-label="Inspect full Aapla Mahanagar press feature clipping"
                    className="group block w-full text-left rounded-lg bg-white p-2.5 border border-[#0F1E36]/15 shadow-xs hover:border-[#8B6B2E]/65 transition-colors cursor-pointer"
                  >
                    <div className="relative overflow-hidden rounded-md bg-[#EFEAE0]">
                      <EditorialImage
                        src={AWARDS_IMAGE}
                        alt="Aapla Mahanagar newspaper coverage of K.P.B. Hinduja College DLLE Shivaji Park beach cleanup clearing over 1,000 kg of waste"
                        title="Aapla Mahanagar Press Feature"
                        className="aspect-[4/5] max-h-[460px] w-full"
                        imgClassName="object-top"
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-[#081326]/90 via-[#081326]/45 to-transparent px-4 py-3 text-xs text-[#FBF9F5]">
                        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#E2C174]">
                          Mumbai Press Edition
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[#FBF9F5]">
                          <ZoomIn className="h-3.5 w-3.5 text-[#E2C174]" aria-hidden="true" />
                          <span>Inspect Full Clipping</span>
                        </span>
                      </div>
                    </div>
                  </button>
                  <figcaption className="mt-3 font-serif text-xs italic text-[#57534E] leading-relaxed">
                    <span className="not-italic font-mono text-[10px] uppercase tracking-[0.12em] text-[#8B6B2E] mr-2">
                      Press Archive
                    </span>
                    Aapla Mahanagar Press Feature — K.P.B. Hinduja College DLLE unit clears over
                    1,000 kg of post-Visarjan waste at Shivaji Park Beach.
                  </figcaption>
                </figure>
              </div>

              {/* Right Structured Honour Roll */}
              <div className="lg:col-span-7">
                <div
                  role="tablist"
                  aria-label="Filter achievements by academic year"
                  className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
                >
                  {ACHIEVEMENT_YEARS.map((yr) => {
                    const active = achievementYear === yr;
                    return (
                      <button
                        key={yr}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setAchievementYear(yr)}
                        className={`min-h-[38px] rounded-md px-3.5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0F1E36] text-[#FBF9F5]'
                            : 'border border-[#0F1E36]/15 bg-white text-[#57534E] hover:text-[#0F1E36] hover:border-[#8B6B2E]/50'
                        }`}
                      >
                        {yr === 'All' ? 'All Years' : yr}
                      </button>
                    );
                  })}
                </div>

                <ol className="mt-6 space-y-4">
                  {filteredAchievements.map((item) => (
                    <li key={item.id}>
                      <RevealOnScroll>
                        <div className="heritage-card-paper group rounded-lg border border-[#0F1E36]/12 p-5 sm:p-6 hover:border-[#8B6B2E]/55">
                          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                            <p className="font-mono text-xs font-semibold text-[#8B6B2E] tabular-nums">
                              {item.year} · {item.category}
                            </p>
                            <p className="text-xs font-medium text-[#57534E]">{item.event}</p>
                          </div>
                          <h3 className="mt-2 font-serif text-xl font-semibold text-[#0F1E36] group-hover:text-[#8B6B2E] transition-colors leading-snug">
                            {item.award}
                          </h3>
                          <p className="mt-1 text-sm font-semibold text-[#1A1A1A]">{item.recipient}</p>
                          <p className="mt-1.5 text-sm text-[#57534E] leading-relaxed">
                            {item.citation}
                          </p>
                        </div>
                      </RevealOnScroll>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        <EngravedDivider tone="paper" />

        {/* ==================== OFFICIAL NOTICES & UPDATES ==================== */}
        <section
          id="notices"
          className="scroll-mt-16 border-b border-[#0F1E36]/10 heritage-linen-surface"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#8B6B2E]">
                  Official Bulletin
                </p>
                <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold tracking-[-0.015em] text-[#0F1E36]">
                  Notices &amp; Circulars
                </h2>
                <p className="mt-2 max-w-2xl text-sm sm:text-[15px] text-[#57534E] leading-relaxed">
                  Latest public announcements, campus schedules, deadlines, and University of Mumbai
                  circulars from DLLE Hinduja.
                </p>
              </div>

              {/* Clean search input */}
              <div ref={noticeSearchWrapRef} className="relative w-full lg:w-96 shrink-0">
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B6B2E]"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  role="combobox"
                  aria-expanded={noticeSearchOpen && isSearchingNotices}
                  aria-controls="notices-search-suggestions"
                  aria-autocomplete="list"
                  inputMode="search"
                  autoComplete="off"
                  value={noticeQuery}
                  onFocus={() => setNoticeSearchOpen(true)}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    if (!noticeQuery.trim() && nextVal.trim() && noticeFilter !== 'All') {
                      setNoticeFilter('All');
                    }
                    setNoticeQuery(nextVal);
                    setNoticeSearchOpen(true);
                    setHighlightedNoticeIdx(-1);
                  }}
                  onKeyDown={(e) => {
                    const previewList = filteredNotices.slice(0, 6);
                    if (e.key === 'ArrowDown' && isSearchingNotices && previewList.length > 0) {
                      e.preventDefault();
                      setNoticeSearchOpen(true);
                      setHighlightedNoticeIdx((prev) => (prev + 1) % previewList.length);
                    } else if (e.key === 'ArrowUp' && isSearchingNotices && previewList.length > 0) {
                      e.preventDefault();
                      setNoticeSearchOpen(true);
                      setHighlightedNoticeIdx((prev) =>
                        prev <= 0 ? previewList.length - 1 : prev - 1
                      );
                    } else if (e.key === 'Enter') {
                      e.preventDefault();
                      if (
                        highlightedNoticeIdx >= 0 &&
                        previewList[highlightedNoticeIdx]
                      ) {
                        setSelectedNotice(previewList[highlightedNoticeIdx]);
                        setNoticeSearchOpen(false);
                        setHighlightedNoticeIdx(-1);
                      } else {
                        setNoticeSearchOpen(false);
                        noticesResultsRef.current?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'start',
                        });
                      }
                    } else if (e.key === 'Escape') {
                      if (noticeSearchOpen) {
                        setNoticeSearchOpen(false);
                        setHighlightedNoticeIdx(-1);
                      } else if (noticeQuery) {
                        setNoticeQuery('');
                      }
                    }
                  }}
                  placeholder="Search circulars, ref. no., dates, or keywords..."
                  aria-label="Search notices and circulars"
                  className={`h-11 w-full rounded-md border bg-white pl-10 text-sm text-[#1A1A1A] placeholder:text-[#57534E]/75 transition-colors focus:outline-none focus:border-[#8B6B2E] focus:ring-2 focus:ring-[#8B6B2E]/25 ${
                    isSearchingNotices ? 'border-[#8B6B2E] pr-24' : 'border-[#0F1E36]/20 pr-9'
                  }`}
                />
                {isSearchingNotices && (
                  <span className="pointer-events-none absolute right-9 top-1/2 -translate-y-1/2 font-mono text-[11px] font-semibold text-[#8B6B2E] tabular-nums">
                    {filteredNotices.length} {filteredNotices.length === 1 ? 'hit' : 'hits'}
                  </span>
                )}
                {noticeQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setNoticeQuery('');
                      setNoticeSearchOpen(false);
                      setHighlightedNoticeIdx(-1);
                    }}
                    aria-label="Clear notice search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-md text-[#57534E] hover:bg-[#F2EEE6] hover:text-[#0F1E36] cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}

                {/* Instant Live Notice Search Dropdown */}
                {noticeSearchOpen && isSearchingNotices && (
                  <div
                    id="notices-search-suggestions"
                    role="listbox"
                    aria-label="Matching notices and circulars"
                    className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-lg border border-[#0F1E36]/15 bg-white shadow-[0_18px_40px_-14px_rgba(15,30,54,0.28)]"
                  >
                    {filteredNotices.length === 0 ? (
                      <div className="p-4 text-center">
                        <p className="font-serif text-sm font-semibold text-[#0F1E36]">
                          No circulars found for &ldquo;{noticeQuery.trim()}&rdquo;
                        </p>
                        <p className="mt-1 text-xs text-[#57534E]">
                          Try searching &ldquo;041&rdquo;, &ldquo;Registration&rdquo;, &ldquo;PEC&rdquo;, or &ldquo;Report&rdquo;.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setNoticeQuery('');
                            setNoticeFilter('All');
                            setNoticeSearchOpen(false);
                          }}
                          className="mt-2.5 inline-flex items-center rounded-md bg-[#0F1E36] px-3 py-1.5 text-xs font-semibold text-[#FBF9F5] hover:bg-[#1A3154] cursor-pointer"
                        >
                          Reset search
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="max-h-72 overflow-y-auto divide-y divide-[#0F1E36]/8">
                          {filteredNotices.slice(0, 6).map((notice, idx) => {
                            const isHighlighted = idx === highlightedNoticeIdx;
                            return (
                              <button
                                key={notice.id}
                                type="button"
                                role="option"
                                aria-selected={isHighlighted}
                                onMouseEnter={() => setHighlightedNoticeIdx(idx)}
                                onClick={() => {
                                  setSelectedNotice(notice);
                                  setNoticeSearchOpen(false);
                                  setHighlightedNoticeIdx(-1);
                                }}
                                className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                                  isHighlighted ? 'bg-[#F7F3EA]' : 'hover:bg-[#FBF9F5]'
                                }`}
                              >
                                <div className="min-w-0 flex-1">
                                  <p className="truncate font-serif text-sm font-semibold text-[#0F1E36]">
                                    {notice.title}
                                  </p>
                                  <p className="mt-0.5 truncate font-mono text-[11px] text-[#57534E] tabular-nums">
                                    <span className="font-semibold text-[#8B6B2E]">
                                      {notice.referenceNo}
                                    </span>{' '}
                                    · {notice.category} · {notice.date}
                                  </p>
                                </div>
                                <ArrowUpRight
                                  className="h-3.5 w-3.5 shrink-0 text-[#8B6B2E]"
                                  aria-hidden="true"
                                />
                              </button>
                            );
                          })}
                        </div>
                        <div className="flex items-center justify-between gap-2 border-t border-[#0F1E36]/10 bg-[#FBF9F5] px-3.5 py-2 text-[11px]">
                          <span className="font-mono text-[#57534E] tabular-nums">
                            {filteredNotices.length} matching{' '}
                            {filteredNotices.length === 1 ? 'circular' : 'circulars'}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setNoticeSearchOpen(false);
                              noticesResultsRef.current?.scrollIntoView({
                                behavior: 'smooth',
                                block: 'start',
                              });
                            }}
                            className="font-semibold text-[#0F1E36] hover:text-[#8B6B2E] cursor-pointer"
                          >
                            View in ledger &darr;
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Horizontally scrollable filter bar */}
            <div
              ref={noticesResultsRef}
              role="tablist"
              aria-label="Filter notices by category"
              className="mt-6 scroll-mt-20 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
            >
              {NOTICE_FILTERS.map((filter) => {
                const active = noticeFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setNoticeFilter(filter)}
                    className={`min-h-[38px] rounded-md px-3.5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0F1E36] text-[#FBF9F5]'
                        : 'border border-[#0F1E36]/15 bg-white text-[#57534E] hover:text-[#0F1E36] hover:border-[#8B6B2E]/50'
                    }`}
                  >
                    {filter}
                  </button>
                );
              })}
            </div>

            {/* Official Notice Ledger */}
            <div className="mt-6 overflow-hidden rounded-lg border border-[#0F1E36]/15 bg-white shadow-xs">
                <div className="heritage-navy-plaque px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2 border-b border-[#D4AF60]/25">
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#E2C174]">
                    Public Noticeboard · Academic Cycle 2026–27
                  </p>
                  <p className="font-mono text-[11px] text-[#FBF9F5]/80 tabular-nums">
                    {filteredNotices.length}{' '}
                    {filteredNotices.length === 1 ? 'Circular' : 'Circulars'}
                  </p>
                </div>

                {filteredNotices.length === 0 ? (
                  <div className="py-12 px-6 text-center">
                    <p className="font-serif text-lg font-semibold text-[#0F1E36]">
                      No circulars match your current selection.
                    </p>
                    <p className="mt-1 text-sm text-[#57534E]">
                      Try another category or clear your search term to view all active notices.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setNoticeFilter('All');
                        setNoticeQuery('');
                      }}
                      className="mt-4 inline-flex min-h-[42px] items-center justify-center rounded-md border border-[#0F1E36]/15 bg-[#FBF9F5] px-5 text-sm font-semibold text-[#0F1E36] hover:bg-[#F2EEE6] cursor-pointer"
                    >
                      Show All Notices
                    </button>
                  </div>
                ) : (
                  <ul className="divide-y divide-[#0F1E36]/10">
                    {filteredNotices.map((notice) => {
                      const parsedDate = parseNoticeDate(notice.date);
                      return (
                        <li
                          key={notice.id}
                          className="group flex items-start sm:items-center justify-between gap-2.5 sm:gap-4 px-4 sm:px-6 py-4 sm:py-5 transition-all duration-150 hover:bg-[#FCF9F2] active:scale-[0.996]"
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedNotice(notice)}
                            className="min-w-0 flex-1 flex items-start gap-4 text-left cursor-pointer"
                          >
                            <div
                              aria-hidden="true"
                              className="hidden sm:flex w-15 shrink-0 flex-col items-center justify-center rounded-md border border-[#0F1E36]/15 bg-[#FBF9F5] py-2 text-center group-hover:border-[#0F1E36] group-hover:bg-[#0F1E36] transition-colors"
                            >
                              <span className="font-serif text-lg font-semibold leading-none text-[#0F1E36] group-hover:text-[#FBF9F5] tabular-nums transition-colors">
                                {parsedDate.day}
                              </span>
                              <span className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8B6B2E] group-hover:text-[#E2C174] transition-colors">
                                {parsedDate.month}
                              </span>
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="font-mono text-xs text-[#57534E] tabular-nums">
                                <span className="font-semibold text-[#0F1E36]">
                                  {notice.referenceNo}
                                </span>{' '}
                                · {notice.category} · {notice.date}
                                {notice.actionDeadline ? (
                                  <span className="font-semibold text-[#8B6B2E]">
                                    {' '}
                                    · Key Date {notice.actionDeadline}
                                  </span>
                                ) : (
                                  ''
                                )}
                              </p>
                              <h3 className="mt-1.5 font-serif text-lg sm:text-xl font-semibold text-[#0F1E36] group-hover:text-[#8B6B2E] transition-colors leading-snug">
                                {notice.title}
                              </h3>
                              <p className="mt-1 text-sm text-[#57534E] line-clamp-2 leading-relaxed">
                                {notice.summary}
                              </p>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectedNotice(notice)}
                            aria-label={`Read ${notice.title}`}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-[#57534E] group-hover:text-[#0F1E36] cursor-pointer"
                          >
                            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
          </div>
        </section>

        {/* ==================== 05. 10 EXTENSION WORK PROJECTS (PUBLIC SHOWCASE) ==================== */}
        <TracksGuideSection />

        {/* ==================== 06. INSTITUTIONAL HIERARCHY & STUDENT COUNCIL ==================== */}
        <TeamHierarchySection
          members={activeTeam}
          copiedEmailId={copiedEmailId}
          onCopyEmail={handleCopyEmail}
        />

        {/* ==================== 07. STUDENT VOICES & FAQS ==================== */}
        <VoicesAndFaqSection />

        {/* ==================== 08. OFFICIAL BROCHURES & WORLI CAMPUS DESK ==================== */}
        <DownloadsAndCampusSection />

        {/* ==================== PRIVACY & INSTITUTIONAL TRANSPARENCY (SLEEK STRIP) ==================== */}
        <section
          aria-label="Privacy Policy"
          className="border-t border-[#0F1E36]/10 bg-[#F1ECE2]/85 py-6 sm:py-7"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3 max-w-3xl">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#8B6B2E]/30 bg-white text-[#8B6B2E]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                <strong className="font-semibold text-[#0F1E36]">Privacy &amp; Campus Media Standards:</strong>{' '}
                No logins, zero ad trackers, and full details on offline caching &amp; student media attribution.
              </p>
            </div>
            <button
              type="button"
              onClick={openPrivacyPage}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border border-[#0F1E36]/20 bg-white px-4 py-2 text-xs font-semibold text-[#0F1E36] hover:border-[#8B6B2E]/70 hover:bg-[#FCF9F2] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Privacy Policy</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#8B6B2E] shrink-0" aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>

      {/* ==================== INSTITUTIONAL PUBLIC FOOTER ==================== */}
      <footer
        className={`relative overflow-hidden border-t border-[#D4AF60]/30 heritage-navy-plaque ${themeAccentClass} text-[#FBF9F5] pb-24 md:pb-12`}
      >
        <HeritageCrest
          variant="watermark"
          className="pointer-events-none absolute -right-10 -bottom-10 h-64 w-64 opacity-[0.04]"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-12 sm:pt-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-white/12">
            <div className="md:col-span-6">
              <div className="flex flex-wrap items-center gap-3.5">
                <InstitutionalLogos variant="dark" size="md" />
                <div>
                  <p className="font-serif text-xl sm:text-2xl font-semibold tracking-tight">
                    DLLE · <span className="text-[#E2C174]">K.P.B. Hinduja College of Commerce</span>
                  </p>
                  <p className="mt-0.5 font-mono text-[10px] tracking-[0.14em] text-[#E2C174]/90">
                    ॥ शीलं परं वरम् ॥ · REACH TO UNREACHED
                  </p>
                </div>
              </div>
              <p className="mt-3.5 max-w-md text-sm text-[#FBF9F5]/78 leading-relaxed">
                Department of Lifelong Learning &amp; Extension, affiliated with the University of
                Mumbai. Public showcase of campus initiatives, community outreach, and student
                achievements.
              </p>
            </div>

            <div className="md:col-span-3">
              <p className="text-xs font-semibold tracking-wide text-[#E2C174]">
                Explore Portal
              </p>
              <ul className="mt-3 space-y-2 text-sm text-[#FBF9F5]/85">
                {(
                  [
                    ['events', "What's Happening & Events"],
                    ['gallery', 'Photo Albums & Gallery'],
                    ['achievements', 'Achievements & Press'],
                    ['notices', 'Notices & Circulars'],
                    ['tracks', '10 Extension Projects'],
                    ['team', 'Faculty & Student Council'],
                    ['faq', 'Voices & FAQs'],
                  ] as [SectionId, string][]
                ).map(([id, label]) => (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(id)}
                      className="hover:text-[#E2C174] underline-offset-4 hover:underline transition-colors cursor-pointer"
                    >
                      {label}
                    </button>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      document
                        .getElementById('experience')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="hover:text-[#E2C174] underline-offset-4 hover:underline transition-colors cursor-pointer"
                  >
                    Mumbai Impact Atlas
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={openPrivacyPage}
                    className="hover:text-[#E2C174] underline-offset-4 hover:underline transition-colors cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <p className="text-xs font-semibold tracking-wide text-[#E2C174]">
                Visit DLLE Desk
              </p>
              <p className="mt-3 text-sm text-[#FBF9F5]/85 leading-relaxed">
                Sadhana House, 570, Pandurang Budhkar Marg, Behind Mahindra Towers, Worli, Mumbai
                400018
              </p>
              <p className="mt-2 text-xs text-[#FBF9F5]/65">Mon – Sat · 10:00 AM – 04:00 PM</p>
              <div className="mt-4 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => handleCopyEmail('footer-dlle-desk', OFFICIAL_DLLE_EMAIL)}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md border border-[#D4AF60]/40 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-[#FBF9F5] hover:border-[#E2C174] hover:bg-white/[0.12] active:scale-[0.98] transition-all cursor-pointer"
                >
                  {copiedEmailId === 'footer-dlle-desk' ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#E2C174] shrink-0" aria-hidden="true" />
                      <span>Email Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#E2C174] shrink-0" aria-hidden="true" />
                      <span className="truncate">{OFFICIAL_DLLE_EMAIL}</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleSharePortal}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#D4AF60] px-4 py-2 text-xs font-semibold text-[#0F1E36] hover:bg-[#C89F4C] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Share2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Share Portal Link</span>
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#FBF9F5]/60">
            <p>© {new Date().getFullYear()} DLLE Unit, K.P.B. Hinduja College of Commerce, Mumbai.</p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={openPrivacyPage}
                className="text-[#E2C174]/90 hover:text-[#F0D58F] underline underline-offset-4 transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => {
                  setAdminTarget({ tab: 'home' });
                  setAdminOpen(true);
                }}
                className="inline-flex items-center gap-1 text-[#FBF9F5]/75 hover:text-[#E2C174] underline underline-offset-4 transition-colors cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isAdmin ? 'Admin Studio' : 'Admin Mode'}</span>
              </button>
              <span aria-hidden="true">·</span>
              <span>University of Mumbai Extension Unit · Public Showcase</span>
            </div>
          </div>
        </div>
      </footer>

      {/* ==================== PUBLIC READ-ONLY DETAIL SHEETS & LIGHTBOX ==================== */}
      <NoticeSheet
        notice={selectedNotice}
        onClose={() => setSelectedNotice(null)}
        onEditNotice={
          isAdmin
            ? (notice) => {
                setSelectedNotice(null);
                setAdminTarget({ tab: 'notices', action: 'edit', itemId: notice.id });
                setAdminOpen(true);
              }
            : undefined
        }
      />

      <EventSheet
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onEditEvent={
          isAdmin
            ? (event) => {
                setSelectedEvent(null);
                setAdminTarget({ tab: 'events', action: 'edit', itemId: event.id });
                setAdminOpen(true);
              }
            : undefined
        }
      />

      <GalleryLightbox
        items={lightboxItems}
        activeIndex={lightboxIndex}
        onChangeIndex={setLightboxIndex}
      />

      {/* Floating Easy Admin Mode Bar (visible only to signed-in admins) */}
      <AnimatePresence>
        {isAdmin && !adminOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-[4.5rem] md:bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1.5 sm:gap-2 rounded-xl border border-[#D4AF60]/55 bg-[#0F1E36]/95 px-2.5 py-2 text-[#FBF9F5] shadow-[0_16px_40px_-10px_rgba(6,13,26,0.7)] backdrop-blur-md max-w-[calc(100vw-1rem)]"
            role="region"
            aria-label="Admin Mode Quick Actions"
          >
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#E5C67A] whitespace-nowrap">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Admin</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setAdminTarget({ tab: 'ai' });
                setAdminOpen(true);
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#D4AF60] px-3 py-1.5 text-xs font-semibold text-[#0F1E36] hover:bg-[#E2C174] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>AI</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAdminTarget({ tab: 'events', action: 'new' });
                setAdminOpen(true);
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/20 bg-white/[0.1] px-3 py-1.5 text-xs font-semibold text-[#FBF9F5] hover:bg-white/[0.18] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5 text-[#E5C67A]" aria-hidden="true" />
              <span>Add Event</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAdminTarget({ tab: 'home' });
                setAdminOpen(true);
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/20 bg-white/[0.08] px-3 py-1.5 text-xs font-semibold text-[#FBF9F5] hover:bg-white/[0.16] transition-colors cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#E5C67A]" aria-hidden="true" />
              <span>Manage All</span>
            </button>
            <button
              type="button"
              onClick={async () => {
                await signOut(auth);
                showToast('Exited Admin Mode');
              }}
              title="Exit Admin Mode"
              aria-label="Exit Admin Mode"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-white/75 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Easy-Mode Admin Studio Modal */}
      <AdminStudioModal
        isOpen={adminOpen}
        onClose={() => {
          setAdminOpen(false);
          setAdminTarget(null);
          if (window.location.hash === '#admin') {
            try {
              window.history.replaceState({}, '', window.location.pathname || '/');
            } catch {
              window.location.hash = '';
            }
          }
        }}
        user={adminUser}
        isAdmin={isAdmin}
        authLoading={authLoading}
        authError={authError}
        onSignIn={async () => {
          setAuthError(null);
          try {
            await signInWithPopup(auth, googleProvider);
          } catch (err) {
            const code = (err as { code?: string })?.code ?? '';
            if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
              setAuthError('Sign-in could not complete. Please allow popups and try again.');
            }
          }
        }}
        onSignOut={async () => {
          await signOut(auth);
          showToast('Signed out of Admin Mode');
        }}
        initialTarget={adminTarget}
        events={activeEvents}
        gallery={activeGallery}
        notices={activeNotices}
        achievements={activeAchievements}
        team={activeTeam}
        siteMeta={siteMeta}
        onRefreshAll={refreshPortalData}
        onNotify={showToast}
      />

      {/* Confirmation Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-[8.25rem] md:bottom-20 left-1/2 -translate-x-1/2 z-50 flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-md border border-[#D4AF60]/40 bg-[#0A1426] px-4 py-2.5 text-xs sm:text-sm font-medium text-[#FBF9F5] shadow-md sm:whitespace-nowrap"
          >
            <Check className="h-4 w-4 text-[#E2C174] shrink-0" aria-hidden="true" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <CircularScrollMedallion />
      <OfflineBanner />
    </div>
  );
}
