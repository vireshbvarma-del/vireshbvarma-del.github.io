import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pause,
  Play,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { EventItem } from '../data/dlleData';
import { sanitizeImageUrl } from '../lib/imageUtils';

type AtlasCycle = '2025–26' | '2026–27';

interface MumbaiLandmark {
  id: string;
  order: string;
  eventId: string;
  relatedEventIds?: string[];
  shortName: string;
  landmarkTitle: string;
  neighbourhood: string;
  coords: string;
  distanceFromCampus: string;
  date: string;
  impactMetric: string;
  storyExcerpt: string;
  fallbackImage: string;
  x: number;
  y: number;
  labelAlign: 'left' | 'right';
  isCampusHub?: boolean;
}

const MUMBAI_LANDMARKS: MumbaiLandmark[] = [
  {
    id: 'lm-kalina',
    order: '01',
    eventId: 'ev-pustak-mahotsav',
    shortName: 'Kalina Campus',
    landmarkTitle: 'Mumbai Pustak Mahotsav · Vidyanagari',
    neighbourhood: 'University of Mumbai, Santacruz East',
    coords: '19.0728° N, 72.8551° E',
    distanceFromCampus: '9.2 km North of Campus',
    date: '24 Nov 2026',
    impactMetric: 'Literary & Book Culture Immersion',
    storyExcerpt:
      'Hinduja DLLE volunteers toured the University of Mumbai Pustak Mahotsav at Vidyanagari, exploring academic exhibitions, author dialogues, and community literacy initiatives.',
    fallbackImage: '/assets/aistudio/IMG-20261124-WA0177_3d6dfd65.jpg',
    x: 416,
    y: 120,
    labelAlign: 'left',
  },
  {
    id: 'lm-dadar-beach',
    order: '02',
    eventId: 'ev-beach-cleanup',
    shortName: 'Dadar Chowpatty',
    landmarkTitle: 'Mega Coastal Cleanup · Shivaji Park Beach',
    neighbourhood: 'Dadar West Coastline',
    coords: '19.0269° N, 72.8364° E',
    distanceFromCampus: '3.6 km North of Campus',
    date: '26 Sep 2026',
    impactMetric: '1,000+ kg Coastal Waste Cleared',
    storyExcerpt:
      'Featured in Aapla Mahanagar press coverage, our Environment Education Project contingent cleared over a tonne of post-Visarjan waste along Shivaji Park coastline.',
    fallbackImage: '/assets/aistudio/image__9__551ac70c.jpg',
    x: 294,
    y: 232,
    labelAlign: 'left',
  },
  {
    id: 'lm-blind-school',
    order: '03',
    eventId: 'ev-rakshabandhan-blind-school',
    shortName: 'Dadar Blind School',
    landmarkTitle: 'Smt. Kamla Mehta School for the Blind',
    neighbourhood: 'Dadar, Central Mumbai',
    coords: '19.0176° N, 72.8428° E',
    distanceFromCampus: '2.9 km North-East of Campus',
    date: '27 Aug 2026',
    impactMetric: 'Inclusive Raksha Bandhan Outreach',
    storyExcerpt:
      'Volunteers celebrated Raksha Bandhan alongside visually impaired students with music, handmade rakhis, and heartfelt companionship celebrating dignity and inclusion.',
    fallbackImage: '/assets/aistudio/IMG_20260827_111121_56e31b6e.jpg',
    x: 344,
    y: 274,
    labelAlign: 'right',
  },
  {
    id: 'lm-worli-seaface',
    order: '04',
    eventId: 'ev-walkathon',
    shortName: 'Worli Seaface',
    landmarkTitle: 'Maha Walkathon 2026 · Walk for Water',
    neighbourhood: 'Worli Seaface Promenade',
    coords: '19.0079° N, 72.8152° E',
    distanceFromCampus: '1.1 km West of Campus',
    date: '21 Aug 2026',
    impactMetric: 'Civic Water-Conservation March',
    storyExcerpt:
      'Marching at sunrise along the Worli promenade with banners and chants, Hinduja DLLE students rallied Mumbaikars around rainwater harvesting and coastal stewardship.',
    fallbackImage: '/assets/aistudio/image_e8c45c98.jpg',
    x: 238,
    y: 332,
    labelAlign: 'left',
  },
  {
    id: 'lm-hinduja-hub',
    order: '05',
    eventId: 'ev-second-term-training',
    shortName: 'Worli Campus (HQ)',
    landmarkTitle: 'K.P.B. Hinduja College · Sadhana House',
    neighbourhood: 'Pandurang Budhkar Marg, Worli',
    coords: '19.0031° N, 72.8253° E',
    distanceFromCampus: 'Home Base · Worli Campus',
    date: '10 Dec 2026',
    impactMetric: '79 Mumbai Colleges Hosted',
    storyExcerpt:
      'Our institutional heart — hosting the University of Mumbai Second Term Training Programme for 79 colleges, Career Project exhibitions, Alumni Meets, and 9 student wings.',
    fallbackImage: '/assets/aistudio/20261210_113615AMByGPSMapCamera_d9563d6d.jpg',
    x: 288,
    y: 368,
    labelAlign: 'right',
    isCampusHub: true,
  },
  {
    id: 'lm-nm-joshi',
    order: '06',
    eventId: 'ev-rakshabandhan',
    shortName: 'N. M. Joshi Marg',
    landmarkTitle: 'Raksha Bandhan with Mumbai Police',
    neighbourhood: 'N. M. Joshi Marg Police Station',
    coords: '18.9946° N, 72.8305° E',
    distanceFromCampus: '1.5 km South-East of Campus',
    date: 'Aug 2026',
    impactMetric: 'Civic Gratitude to Frontline Officers',
    storyExcerpt:
      'DLLE students visited N. M. Joshi Marg Police Station to tie rakhis and honour the men and women safeguarding Mumbai round the clock.',
    fallbackImage: '/src/assets/images/activity_rakshabandhan.jpg',
    x: 318,
    y: 416,
    labelAlign: 'right',
  },
  {
    id: 'lm-vv-bhavan',
    order: '07',
    eventId: 'ev-attendance-portal-presentation',
    shortName: 'V.V. Bhavan · Churchgate',
    landmarkTitle: 'University of Mumbai DLLE Headquarters',
    neighbourhood: 'Vidyapeeth Vidyarthi Bhavan, Churchgate',
    coords: '18.9322° N, 72.8264° E',
    distanceFromCampus: '8.4 km South of Campus',
    date: '04 Nov 2026',
    impactMetric: 'Digital Portal & Skill India NSDC',
    storyExcerpt:
      'Hinduja College presented its student-engineered DLLE Attendance Portal at the Director’s Office and joined free national-level Skill India & NSDC certification sessions.',
    fallbackImage: '/assets/aistudio/image__14__17f663a0.jpg',
    x: 266,
    y: 556,
    labelAlign: 'left',
  },
  {
    id: 'lm-gateway',
    order: '08',
    eventId: 'ev-bhajan-sandhya',
    shortName: 'Gateway of India',
    landmarkTitle: 'Annual Bhajan Sandhya · Apollo Bandar',
    neighbourhood: 'Colaba & Fort Heritage Precinct',
    coords: '18.9220° N, 72.8347° E',
    distanceFromCampus: '9.8 km South of Campus',
    date: '02 Oct 2026',
    impactMetric: 'Gandhi Jayanti Heritage Contingent',
    storyExcerpt:
      'Representing K.P.B. Hinduja College beneath Mumbai’s most iconic waterfront monument for the University of Mumbai’s annual Gandhi Jayanti Bhajan Sandhya.',
    fallbackImage: '/assets/aistudio/IMG-20261002-WA0024_dc1343a1.jpg',
    x: 306,
    y: 616,
    labelAlign: 'right',
  },
];

const MUMBAI_LANDMARKS_2526: MumbaiLandmark[] = [
  {
    id: 'lm25-bhayander',
    order: '01',
    eventId: 'ev-2526-17',
    relatedEventIds: ['ev-2526-08', 'ev-2526-17'],
    shortName: 'Bhayander (E)',
    landmarkTitle: 'Suthar Vadi & Indralok Green Drives',
    neighbourhood: 'Suthar Vadi & Indralok, Bhayander East',
    coords: '19.2954° N, 72.8664° E',
    distanceFromCampus: '34 km North · 2 Drives (12 hrs)',
    date: 'Aug & Oct 2025',
    impactMetric: 'Tree Plantation & Tree Donation',
    storyExcerpt:
      'Two major environmental conservation drives in Mira–Bhayandar (Suthar Vadi & Indralok with Women Care Foundation), planting saplings and inspiring neighbourhood children to nurture urban greenery.',
    fallbackImage: '/assets/events-2526/tree-donation-drive-1.jpg',
    x: 342,
    y: 46,
    labelAlign: 'left',
  },
  {
    id: 'lm25-kandivali',
    order: '02',
    eventId: 'ev-2526-33',
    relatedEventIds: ['ev-2526-33'],
    shortName: 'Kandivali',
    landmarkTitle: 'Atal Bihari Vajpayee Kaushalya Vikas Kendra',
    neighbourhood: 'Kandivali, North-West Mumbai',
    coords: '19.2047° N, 72.8511° E',
    distanceFromCampus: '23 km North · 7 hrs Allotted',
    date: '12 Jan 2026',
    impactMetric: 'Skill Advancement Training',
    storyExcerpt:
      'Vocational upskilling programme introducing undergraduates to technical certifications, modern workplace tools, and entrepreneurial self-reliance.',
    fallbackImage: '/assets/events-2526/fttp-college-group.jpg',
    x: 368,
    y: 92,
    labelAlign: 'right',
  },
  {
    id: 'lm25-nesco',
    order: '03',
    eventId: 'ev-2526-20',
    relatedEventIds: ['ev-2526-20'],
    shortName: 'NESCO, Goregaon',
    landmarkTitle: 'India Maritime Week 2025 Exhibition',
    neighbourhood: 'NESCO Exhibition Centre, Goregaon East',
    coords: '19.1479° N, 72.8545° E',
    distanceFromCampus: '17 km North · 8 hrs Allotted',
    date: '29 Oct 2025',
    impactMetric: 'Blue Economy & Shipping Exposure',
    storyExcerpt:
      'Full-day industry exposure visit to India Maritime Week 2025 exploring Maharashtra Maritime Board, shipyard models, Port in Motion, and global DP World logistics pavilions.',
    fallbackImage: '/assets/events-2526/maritime-week-1.jpg',
    x: 356,
    y: 138,
    labelAlign: 'left',
  },
  {
    id: 'lm25-andheri',
    order: '04',
    eventId: 'ev-2526-05',
    relatedEventIds: ['ev-2526-05', 'ev-2526-07'],
    shortName: 'Andheri East (AECC)',
    landmarkTitle: 'AECC Career & Digital Skills Hub',
    neighbourhood: 'AECC, Andheri East, Mumbai',
    coords: '19.1136° N, 72.8697° E',
    distanceFromCampus: '13.5 km North · 2 Workshops (10 hrs)',
    date: 'Jul & Aug 2025',
    impactMetric: 'Cybersecurity & Digital Marketing',
    storyExcerpt:
      'Hosted two career-readiness workshops equipping Hinduja commerce undergraduates with cyber hygiene, digital brand strategy, analytics, and global education guidance.',
    fallbackImage: '/assets/events-2526/attention-architecture-2.jpg',
    x: 392,
    y: 184,
    labelAlign: 'right',
  },
  {
    id: 'lm25-ghatkopar',
    order: '05',
    eventId: 'ev-2526-38',
    relatedEventIds: ['ev-2526-38', 'ev-2526-29', 'ev-2526-30'],
    shortName: 'Ghatkopar',
    landmarkTitle: 'UDAAN 2026 & KARMA Intercollegiate Fests',
    neighbourhood: 'R. J. Jhunjhunwala & PVG Colleges, Ghatkopar',
    coords: '19.0876° N, 72.9096° E',
    distanceFromCampus: '12.4 km North-East · 3 Events (30 hrs)',
    date: 'Jan 2026',
    impactMetric: '3rd Prize Powada & KARMA Honours',
    storyExcerpt:
      'Trophy-winning contingent at R. J. Jhunjhunwala College’s UDAAN 2026 (Third Prize in Powada Singing & Consolation in Creative Writing) plus two prize-winning days at PVG College’s KARMA Fest.',
    fallbackImage: '/assets/events-2526/udaan-2026-powada-trophy.jpg',
    x: 456,
    y: 226,
    labelAlign: 'right',
  },
  {
    id: 'lm25-kalina',
    order: '06',
    eventId: 'ev-2526-01',
    relatedEventIds: ['ev-2526-01'],
    shortName: 'Kalina Campus',
    landmarkTitle: 'University of Mumbai SHG Exhibition',
    neighbourhood: 'Kalina University, Santacruz East',
    coords: '19.0728° N, 72.8551° E',
    distanceFromCampus: '9.2 km North · 5 hrs Allotted',
    date: '03 Jun 2025',
    impactMetric: 'Grassroots Entrepreneurship Showcase',
    storyExcerpt:
      'Opened the 2025–26 DLLE calendar at the University of Mumbai Self Help Group Exhibition in Santacruz, engaging with women-led micro-enterprises and cooperative models.',
    fallbackImage: '/assets/aistudio/IMG-20261124-WA0177_3d6dfd65.jpg',
    x: 358,
    y: 250,
    labelAlign: 'left',
  },
  {
    id: 'lm25-dadar',
    order: '07',
    eventId: 'ev-2526-39',
    relatedEventIds: ['ev-2526-39', 'ev-2526-40'],
    shortName: 'Dadar Blind School',
    landmarkTitle: 'Two-Day Inclusive Teaching Initiative',
    neighbourhood: 'Dadar Blind School, Central Mumbai',
    coords: '19.0176° N, 72.8428° E',
    distanceFromCampus: '2.9 km North-East · 2 Days (10 hrs)',
    date: '22 Feb & 01 Mar 2026',
    impactMetric: 'Inclusive Education Mentorship',
    storyExcerpt:
      'Over two dedicated teaching days, Hinduja DLLE volunteers conducted personalized tutoring, audio-assisted reading, and interactive learning sessions for visually impaired students.',
    fallbackImage: '/assets/events-2526/blind-school-teaching-1.jpg',
    x: 344,
    y: 310,
    labelAlign: 'right',
  },
  {
    id: 'lm25-lowerparel',
    order: '08',
    eventId: 'ev-2526-28',
    relatedEventIds: ['ev-2526-28'],
    shortName: 'Lower Parel',
    landmarkTitle: 'Christmas Community Celebration',
    neighbourhood: 'Lower Parel, South-Central Mumbai',
    coords: '18.9977° N, 72.8300° E',
    distanceFromCampus: '1.3 km South-East · 3 hrs Allotted',
    date: '28 Dec 2025',
    impactMetric: 'Winter Community Fellowship',
    storyExcerpt:
      'Year-end Christmas outreach celebration in Lower Parel spreading festive cheer, interactive games, and warm fellowship with local community participants.',
    fallbackImage: '/assets/events-2526/old-age-home-4.jpg',
    x: 324,
    y: 366,
    labelAlign: 'right',
  },
  {
    id: 'lm25-mahalaxmi',
    order: '09',
    eventId: 'ev-2526-19',
    relatedEventIds: ['ev-2526-19', 'ev-2526-35', 'ev-2526-36'],
    shortName: 'Mahalaxmi',
    landmarkTitle: 'Anand Niketan Old Age Home & HUNAR Fest',
    neighbourhood: 'King George Memorial & Lala Lajpatrai College, Mahalaxmi',
    coords: '18.9887° N, 72.8232° E',
    distanceFromCampus: '2.1 km South · 3 Events (14 hrs)',
    date: 'Oct 2025 & Jan 2026',
    impactMetric: 'Elder Care & Intercollegiate Stage',
    storyExcerpt:
      'Heartfelt intergenerational visit to senior residents at King George Memorial (Anand Niketan) followed by two dynamic days representing Hinduja DLLE at Lala Lajpatrai College’s HUNAR Fest.',
    fallbackImage: '/assets/events-2526/old-age-home-1.jpg',
    x: 274,
    y: 412,
    labelAlign: 'left',
  },
  {
    id: 'lm25-hinduja',
    order: '10',
    eventId: 'ev-2526-06',
    relatedEventIds: [
      'ev-2526-02',
      'ev-2526-04',
      'ev-2526-06',
      'ev-2526-10',
      'ev-2526-13',
      'ev-2526-15',
      'ev-2526-22',
      'ev-2526-23',
    ],
    shortName: 'Hinduja College (HQ)',
    landmarkTitle: 'K.P.B. Hinduja College Campus & Charni Road',
    neighbourhood: 'Charni Road & Campus Hub, Mumbai',
    coords: '18.9527° N, 72.8185° E',
    distanceFromCampus: 'Campus Hub · 8 Programmes (25 hrs)',
    date: 'Jul – Dec 2025',
    impactMetric: 'ANMI Rally, NSS Collab & FTTP',
    storyExcerpt:
      'Epicentre of 2025–26 campus life — hosting Guru Purnima, Emoji Verse, ANMI Financial Awareness Street Play, Independence Day Rally, Maha Aarti, Dr. Minum Saxena’s FTTP, Attention Architecture, and Mental Health Awareness with NSS.',
    fallbackImage: '/assets/events-2526/financial-awareness-rally-1.jpg',
    x: 278,
    y: 468,
    labelAlign: 'right',
    isCampusHub: true,
  },
  {
    id: 'lm25-girgaon',
    order: '11',
    eventId: 'ev-2526-14',
    relatedEventIds: ['ev-2526-14', 'ev-2526-09'],
    shortName: 'Girgaon Chowpatty',
    landmarkTitle: 'Independence Day & Post-Visarjan Cleanups',
    neighbourhood: 'Girgaon Chowpatty, Charni Road',
    coords: '18.9543° N, 72.8128° E',
    distanceFromCampus: 'Coastal Front · 2 Cleanups (10 hrs)',
    date: 'Aug & Sep 2025',
    impactMetric: '1,000+ kg Cleared · Press Featured',
    storyExcerpt:
      'Partnering with Change Is Us (CIU), volunteers cleared over 1,000 kg of post-Ganesh Visarjan and coastal debris along Girgaon Chowpatty, earning press features in Dainik Global Times and Aapla Mahanagar.',
    fallbackImage: '/assets/events-2526/post-visarjan-cleanup-1.jpg',
    x: 228,
    y: 496,
    labelAlign: 'left',
  },
  {
    id: 'lm25-churchgate',
    order: '12',
    eventId: 'ev-2526-21',
    relatedEventIds: [
      'ev-2526-21',
      'ev-2526-31',
      'ev-2526-34',
      'ev-2526-03',
      'ev-2526-12',
      'ev-2526-25',
      'ev-2526-32',
      'ev-2526-37',
    ],
    shortName: 'Churchgate & Azad Maidan',
    landmarkTitle: 'University of Mumbai Ground, Hall & Azad Maidan',
    neighbourhood: 'Churchgate & Fort University Precinct',
    coords: '18.9322° N, 72.8264° E',
    distanceFromCampus: 'South Hub · 8 Programmes (58 hrs)',
    date: 'Jul 2025 – Jan 2026',
    impactMetric: 'Vande Mataram 150 Yrs & Parade',
    storyExcerpt:
      'Highest-credit 2025–26 corridor spanning University Ground, Conference Hall, and Azad Maidan: FTTP, National Conference (14 hrs), Vande Mataram 150 Years Mass Singing, Value-Based Awareness, Sports Day Parade, Voting Reel, National Youth Day, and Governance Seminar.',
    fallbackImage: '/assets/events-2526/vande-mataram-150-1.jpg',
    x: 274,
    y: 566,
    labelAlign: 'left',
  },
  {
    id: 'lm25-gateway',
    order: '13',
    eventId: 'ev-2526-16',
    relatedEventIds: ['ev-2526-16'],
    shortName: 'Gateway of India',
    landmarkTitle: 'Bhajan Sandhya · Gandhi Jayanti Tribute',
    neighbourhood: 'Apollo Bandar, Colaba',
    coords: '18.9220° N, 72.8347° E',
    distanceFromCampus: 'Southern Tip · 4 hrs Allotted',
    date: '02 Oct 2025',
    impactMetric: 'Peace, Ahimsa & Swachhata Pledge',
    storyExcerpt:
      'Hinduja College DLLE volunteers gathered beneath Gateway of India on 2 October 2025 for soulful devotional bhajans honoring Mahatma Gandhi and Lal Bahadur Shastri alongside University of Mumbai units.',
    fallbackImage: '/assets/events-2526/bhajan-sandhya-2025-1.jpg',
    x: 306,
    y: 624,
    labelAlign: 'right',
  },
];

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface SpecialShowcaseStudioProps {
  events: EventItem[];
  onOpenEvent: (event: EventItem) => void;
}

export function SpecialShowcaseStudio({
  events,
  onOpenEvent,
}: SpecialShowcaseStudioProps) {
  // Atlas state
  const [atlasCycle, setAtlasCycle] = useState<AtlasCycle>('2025–26');
  const [selectedLandmarkIdx, setSelectedLandmarkIdx] = useState<number>(9); // Start on Hinduja College HQ (2025–26)
  const [tourPlaying, setTourPlaying] = useState<boolean>(false);

  const activeLandmarks =
    atlasCycle === '2025–26' ? MUMBAI_LANDMARKS_2526 : MUMBAI_LANDMARKS;
  const safeLandmarkIdx = Math.min(selectedLandmarkIdx, activeLandmarks.length - 1);
  const activeLandmark = activeLandmarks[safeLandmarkIdx] ?? activeLandmarks[0];
  const hubLandmark =
    activeLandmarks.find((l) => l.isCampusHub) ?? activeLandmarks[0];

  const handleCycleChange = (cycle: AtlasCycle) => {
    setTourPlaying(false);
    setAtlasCycle(cycle);
    const list = cycle === '2025–26' ? MUMBAI_LANDMARKS_2526 : MUMBAI_LANDMARKS;
    const hubIdx = list.findIndex((l) => l.isCampusHub);
    setSelectedLandmarkIdx(hubIdx >= 0 ? hubIdx : 0);
  };

  const matchedEvent = useMemo(() => {
    return events.find((e) => e.id === activeLandmark.eventId) ?? null;
  }, [events, activeLandmark.eventId]);

  const relatedEvents = useMemo(() => {
    if (!activeLandmark.relatedEventIds?.length) return [];
    const byId = new Map(events.map((ev) => [ev.id, ev]));
    return activeLandmark.relatedEventIds
      .map((id) => byId.get(id))
      .filter((ev): ev is EventItem => Boolean(ev));
  }, [events, activeLandmark.relatedEventIds]);

  const activePhotoSrc = sanitizeImageUrl(matchedEvent?.image || activeLandmark.fallbackImage);

  // Guided Tour auto-advance
  useEffect(() => {
    if (!tourPlaying) return;
    const timer = window.setInterval(() => {
      setSelectedLandmarkIdx((prev) => (prev + 1) % activeLandmarks.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [tourPlaying, activeLandmarks.length]);

  const goPrevLandmark = () => {
    setTourPlaying(false);
    setSelectedLandmarkIdx(
      (prev) => (prev - 1 + activeLandmarks.length) % activeLandmarks.length
    );
  };

  const goNextLandmark = () => {
    setTourPlaying(false);
    setSelectedLandmarkIdx((prev) => (prev + 1) % activeLandmarks.length);
  };

  // Build smooth curved Bezier route from Worli Campus Hub to selected Mumbai landmark
  const routeArcPath = useMemo(() => {
    if (activeLandmark.isCampusHub) return '';
    const x1 = hubLandmark.x;
    const y1 = hubLandmark.y;
    const x2 = activeLandmark.x;
    const y2 = activeLandmark.y;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy) || 1;
    const curveOffset = Math.min(72, dist * 0.24);
    const cx = mx - (dy / dist) * curveOffset;
    const cy = my + (dx / dist) * curveOffset;
    return `M ${x1} ${y1} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2} ${y2}`;
  }, [activeLandmark, hubLandmark]);

  return (
    <section
      id="experience"
      aria-label="Mumbai Impact Atlas"
      className="scroll-mt-16 heritage-linen-surface border-b border-[#0F1E36]/12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        {/* Editorial Atlas Masthead */}
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#8B6B2E]">
            Interactive Signature Experience · Mumbai Corridor
          </p>
          <h2 className="mt-2 font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-[-0.015em] text-[#0F1E36] text-balance leading-tight">
            Mumbai Impact Atlas
          </h2>
          <p className="mt-2.5 text-sm sm:text-[15px] text-[#57534E] leading-relaxed">
            Trace every real Mumbai landmark touched by K.P.B. Hinduja College DLLE from Bhayander
            &amp; Kalina to Gateway of India.
          </p>
        </div>

        {/* Atlas Stage */}
        <div className="mt-9">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
                {/* LEFT: Bespoke Cartographic Map of Mumbai Coastline & Landmarks */}
                <div className="lg:col-span-7 flex flex-col overflow-hidden rounded-2xl border border-[#D4AF60]/35 bg-[#071122] text-[#FBF9F5] shadow-[0_20px_50px_-24px_rgba(7,17,34,0.75)]">
                  {/* Chart Header Strip */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4AF60]/20 bg-[#0A172D]/90 px-4 sm:px-5 py-3.5">
                    <div>
                      <p className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.15em] text-[#E2C174]">
                        {atlasCycle === '2025–26'
                          ? '2025–26 Mumbai & MMR Footprint · 18.92° N – 19.30° N'
                          : '2026–27 Mumbai Civic Corridor · 18.92° N – 19.07° N'}
                      </p>
                      <p className="mt-0.5 text-xs text-[#FBF9F5]/72">
                        {atlasCycle === '2025–26'
                          ? '13 physical venues from Bhayander (E) to Gateway of India · + 7 Online sessions'
                          : 'Tap any gold landmark pin to inspect Hinduja DLLE’s on-ground footprint'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Academic Year Map Switcher */}
                      <div
                        role="tablist"
                        aria-label="Select Mumbai Impact Atlas academic cycle"
                        className="inline-flex items-center rounded-lg border border-[#D4AF60]/30 bg-[#060E1C]/80 p-0.5"
                      >
                        {(['2025–26', '2026–27'] as const).map((cycle) => {
                          const isCurrent = atlasCycle === cycle;
                          return (
                            <button
                              key={cycle}
                              type="button"
                              role="tab"
                              aria-selected={isCurrent}
                              onClick={() => handleCycleChange(cycle)}
                              className={`min-h-[34px] rounded-md px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                                isCurrent
                                  ? 'bg-[#D4AF60] text-[#0F1E36]'
                                  : 'text-[#FBF9F5]/75 hover:text-[#FBF9F5]'
                              }`}
                            >
                              {cycle}
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        onClick={() => setTourPlaying((prev) => !prev)}
                        className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          tourPlaying
                            ? 'border-[#E2C174] bg-[#D4AF60] text-[#0F1E36]'
                            : 'border-[#D4AF60]/40 bg-white/[0.06] text-[#FBF9F5] hover:border-[#E2C174] hover:bg-white/[0.12]'
                        }`}
                      >
                        {tourPlaying ? (
                          <>
                            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Pause</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Guided Tour</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Interactive Cartographic SVG Canvas */}
                  <div className="relative flex-1 bg-gradient-to-b from-[#071122] via-[#09172E] to-[#060E1C] p-3 sm:p-5">
                    <svg
                      viewBox="0 0 640 700"
                      className="h-full max-h-[540px] w-full select-none"
                      role="img"
                      aria-label={`Interactive cartographic map of Mumbai showing ${activeLandmarks.length} K.P.B. Hinduja College DLLE ${atlasCycle} event landmarks`}
                    >
                      <defs>
                        <radialGradient id="atlasHubGlow" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#E2C174" stopOpacity="0.45" />
                          <stop offset="100%" stopColor="#E2C174" stopOpacity="0" />
                        </radialGradient>
                        <linearGradient id="mumbaiLandGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#142746" />
                          <stop offset="55%" stopColor="#10203B" />
                          <stop offset="100%" stopColor="#0C1930" />
                        </linearGradient>
                        <linearGradient id="seaBathymetry" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#050C18" />
                          <stop offset="100%" stopColor="#09172E" />
                        </linearGradient>
                      </defs>

                      {/* Maritime Backdrop */}
                      <rect x="0" y="0" width="640" height="700" fill="url(#seaBathymetry)" rx="12" />

                      {/* Subtle Cartographic Lat/Lon Graticule Lines */}
                      <g stroke="rgba(212,175,96,0.08)" strokeWidth="1" strokeDasharray="3 6">
                        {[110, 220, 330, 440, 550, 640].map((y) => (
                          <line key={`lat-${y}`} x1="16" y1={y} x2="624" y2={y} />
                        ))}
                        {[120, 240, 360, 480].map((x) => (
                          <line key={`lon-${x}`} x1={x} y1="16" x2={x} y2="684" />
                        ))}
                      </g>

                      {/* Arabian Sea Bathymetry Contour Ripples */}
                      <path
                        d="M 160 40 C 145 145, 198 205, 186 285 C 174 358, 128 386, 152 470 C 176 544, 150 612, 184 680"
                        fill="none"
                        stroke="rgba(212,175,96,0.09)"
                        strokeWidth="1.2"
                      />
                      <path
                        d="M 110 70 C 98 180, 146 245, 134 328 C 122 404, 88 446, 114 532 C 134 598, 118 646, 138 688"
                        fill="none"
                        stroke="rgba(212,175,96,0.055)"
                        strokeWidth="1"
                      />

                      {/* Mumbai Island Peninsula Silhouette (Kalina -> Mahim -> Dadar -> Worli -> Marine Drive -> Colaba) */}
                      <path
                        d="M 272 20 L 584 20 L 598 150 C 560 190, 514 235, 492 292 C 470 350, 468 422, 434 484 C 402 542, 364 584, 332 632 C 308 666, 286 672, 270 656 C 254 640, 260 606, 252 574 C 244 544, 218 526, 206 498 C 194 470, 224 440, 232 410 C 238 384, 210 358, 214 330 C 218 302, 258 294, 276 266 C 292 242, 276 214, 286 188 C 296 164, 326 154, 316 124 C 306 96, 278 66, 272 20 Z"
                        fill="url(#mumbaiLandGrad)"
                        stroke="rgba(212,175,96,0.42)"
                        strokeWidth="1.75"
                      />

                      {/* Subtle Urban Spine & Heritage Corridor Roads */}
                      <path
                        d="M 416 120 Q 355 186 344 274 T 288 368 Q 305 445 272 556 L 306 616"
                        fill="none"
                        stroke="rgba(251,249,245,0.12)"
                        strokeWidth="2"
                        strokeDasharray="4 4"
                      />

                      {/* Bandra-Worli Sea Link Iconic Arch Silhouette */}
                      <path
                        d="M 274 196 Q 214 256 238 332"
                        fill="none"
                        stroke="rgba(226,193,116,0.34)"
                        strokeWidth="1.5"
                        strokeDasharray="2 3"
                      />
                      <text
                        x="148"
                        y="264"
                        fill="rgba(226,193,116,0.48)"
                        fontSize="9.5"
                        fontFamily="ui-monospace, monospace"
                        letterSpacing="0.12em"
                      >
                        SEA LINK
                      </text>

                      {/* Water & Geographic Cartography Labels */}
                      <text
                        x="42"
                        y="418"
                        fill="rgba(251,249,245,0.22)"
                        fontSize="13"
                        fontFamily="Georgia, serif"
                        fontStyle="italic"
                        letterSpacing="0.24em"
                      >
                        ARABIAN SEA
                      </text>
                      <text
                        x="472"
                        y="490"
                        fill="rgba(251,249,245,0.22)"
                        fontSize="11"
                        fontFamily="Georgia, serif"
                        fontStyle="italic"
                        letterSpacing="0.18em"
                      >
                        MUMBAI
                      </text>
                      <text
                        x="466"
                        y="506"
                        fill="rgba(251,249,245,0.22)"
                        fontSize="11"
                        fontFamily="Georgia, serif"
                        fontStyle="italic"
                        letterSpacing="0.18em"
                      >
                        HARBOUR
                      </text>

                      {/* Minimal Compass Rose (Top-Left) */}
                      <g transform="translate(68, 72)" opacity="0.65">
                        <circle cx="0" cy="0" r="24" fill="none" stroke="rgba(212,175,96,0.35)" strokeWidth="1" />
                        <path d="M 0 -20 L 4 -4 L 20 0 L 4 4 L 0 20 L -4 4 L -20 0 L -4 -4 Z" fill="rgba(212,175,96,0.3)" />
                        <path d="M 0 -20 L 3.5 -3.5 L 0 0 L -3.5 -3.5 Z" fill="#E2C174" />
                        <text
                          x="0"
                          y="-28"
                          textAnchor="middle"
                          fill="#E2C174"
                          fontSize="9.5"
                          fontFamily="ui-monospace, monospace"
                          fontWeight="600"
                        >
                          N
                        </text>
                      </g>

                      {/* Faint Static Network Rays from Campus Hub */}
                      {activeLandmarks.filter((l) => !l.isCampusHub).map((lm) => (
                        <line
                          key={`ray-${lm.id}`}
                          x1={hubLandmark.x}
                          y1={hubLandmark.y}
                          x2={lm.x}
                          y2={lm.y}
                          stroke="rgba(212,175,96,0.14)"
                          strokeWidth="1"
                        />
                      ))}

                      {/* Animated Golden Route Arc from Campus Hub to Active Landmark */}
                      {routeArcPath && (
                        <motion.path
                          key={`route-${activeLandmark.id}`}
                          d={routeArcPath}
                          fill="none"
                          stroke="#E2C174"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          initial={{ pathLength: 0, opacity: 0.4 }}
                          animate={{ pathLength: 1, opacity: 1 }}
                          transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
                        />
                      )}

                      {/* Campus Hub Ambient Halo */}
                      <circle cx={hubLandmark.x} cy={hubLandmark.y} r="36" fill="url(#atlasHubGlow)" />

                      {/* Interactive Landmark Nodes */}
                      {activeLandmarks.map((lm, idx) => {
                        const isSelected = idx === safeLandmarkIdx;
                        const labelX = lm.labelAlign === 'left' ? lm.x - 16 : lm.x + 16;
                        const textAnchor = lm.labelAlign === 'left' ? 'end' : 'start';

                        return (
                          <g
                            key={lm.id}
                            role="button"
                            tabIndex={0}
                            aria-label={`Inspect ${lm.landmarkTitle}`}
                            aria-pressed={isSelected}
                            onClick={() => {
                              setTourPlaying(false);
                              setSelectedLandmarkIdx(idx);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setTourPlaying(false);
                                setSelectedLandmarkIdx(idx);
                              }
                            }}
                            className="cursor-pointer focus:outline-none"
                          >
                            {/* Generous invisible hit area for touch/pointer accuracy */}
                            <circle cx={lm.x} cy={lm.y} r="22" fill="transparent" />

                            {/* Selected Outer Selection Halo */}
                            {isSelected && (
                              <motion.circle
                                cx={lm.x}
                                cy={lm.y}
                                r="16"
                                fill="rgba(212,175,96,0.16)"
                                stroke="#E2C174"
                                strokeWidth="1.5"
                                initial={{ scale: 0.7, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 0.25 }}
                              />
                            )}

                            {/* Pin Core */}
                            {lm.isCampusHub ? (
                              <polygon
                                points={`${lm.x},${lm.y - 10} ${lm.x + 9},${lm.y} ${lm.x},${lm.y + 10} ${lm.x - 9},${lm.y}`}
                                fill={isSelected ? '#F6DF9C' : '#D4AF60'}
                                stroke="#071122"
                                strokeWidth="2"
                              />
                            ) : (
                              <circle
                                cx={lm.x}
                                cy={lm.y}
                                r={isSelected ? 7.5 : 5.5}
                                fill={isSelected ? '#F6DF9C' : '#D4AF60'}
                                stroke="#071122"
                                strokeWidth="2"
                              />
                            )}

                            {/* Clean Cartographic Label */}
                            <text
                              x={labelX}
                              y={lm.y + 4}
                              textAnchor={textAnchor}
                              fill={isSelected ? '#FBF9F5' : 'rgba(251,249,245,0.82)'}
                              stroke="#071122"
                              strokeWidth="4"
                              paintOrder="stroke"
                              fontSize={isSelected ? '14' : '12.5'}
                              fontWeight={isSelected ? '700' : '500'}
                              fontFamily='"Plus Jakarta Sans", system-ui, sans-serif'
                            >
                              {lm.order}. {lm.shortName}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  {/* Chart Footer Playback Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D4AF60]/20 bg-[#0A172D]/90 px-4 sm:px-5 py-3 text-xs">
                    <p className="font-mono text-[11px] text-[#E2C174] tabular-nums">
                      Stop {activeLandmark.order} / {String(activeLandmarks.length).padStart(2, '0')} ·{' '}
                      <span className="text-[#FBF9F5]/80">{activeLandmark.distanceFromCampus}</span>
                    </p>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={goPrevLandmark}
                        aria-label="Previous Mumbai landmark"
                        className="flex h-10 w-10 items-center justify-center rounded-md border border-white/15 bg-white/[0.06] text-[#FBF9F5] hover:border-[#D4AF60]/60 hover:bg-white/[0.12] transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={goNextLandmark}
                        aria-label="Next Mumbai landmark"
                        className="flex h-10 w-10 items-center justify-center rounded-md border border-white/15 bg-white/[0.06] text-[#FBF9F5] hover:border-[#D4AF60]/60 hover:bg-white/[0.12] transition-colors cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* RIGHT: Archival Field Dossier for Selected Mumbai Landmark */}
                <div className="lg:col-span-5 flex flex-col justify-between overflow-hidden rounded-2xl border border-[#0F1E36]/14 bg-white shadow-[0_14px_34px_-18px_rgba(15,30,54,0.16)]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeLandmark.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                      className="flex flex-1 flex-col"
                    >
                      {/* Real Landmark Event Photograph */}
                      <div className="relative overflow-hidden bg-[#0A1426] border-b border-[#0F1E36]/10">
                        {activePhotoSrc ? (
                          <img
                            src={activePhotoSrc}
                            alt={activeLandmark.landmarkTitle}
                            referrerPolicy="no-referrer"
                            className="aspect-[16/10] w-full object-cover object-center"
                          />
                        ) : (
                          <div className="flex aspect-[16/10] w-full items-center justify-center bg-[#0F1E36] font-serif text-lg text-[#E2C174]">
                            {activeLandmark.shortName}
                          </div>
                        )}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#071122]/90 via-[#071122]/35 to-transparent"
                        />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-5 py-3 font-mono text-[11px] tabular-nums">
                          <span className="font-semibold text-[#E2C174]">
                            {activeLandmark.coords}
                          </span>
                          <span className="text-[#FBF9F5]/90">{activeLandmark.date}</span>
                        </div>
                      </div>

                      {/* Dossier Editorial Details */}
                      <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
                        <div>
                          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8B6B2E]">
                            {atlasCycle} · Stop {activeLandmark.order} · {activeLandmark.impactMetric}
                          </p>
                          <h3 className="mt-2 font-serif text-2xl sm:text-[26px] font-semibold leading-snug text-[#0F1E36]">
                            {activeLandmark.landmarkTitle}
                          </h3>
                          <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#57534E]">
                            <MapPin className="h-3.5 w-3.5 text-[#8B6B2E] shrink-0" aria-hidden="true" />
                            <span>{activeLandmark.neighbourhood}</span>
                          </p>
                          <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#44403C]">
                            {activeLandmark.storyExcerpt}
                          </p>

                          {/* Clickable List of Events at this Location (2025–26 multi-event venues) */}
                          {relatedEvents.length > 1 && (
                            <div className="mt-4 border-t border-[#0F1E36]/10 pt-3.5">
                              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8B6B2E]">
                                {relatedEvents.length} Events Mapped at this Location
                              </p>
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {relatedEvents.map((ev) => (
                                  <button
                                    key={ev.id}
                                    type="button"
                                    onClick={() => onOpenEvent(ev)}
                                    className="inline-flex items-center gap-1 rounded-md border border-[#0F1E36]/14 bg-[#FBF9F5] px-2.5 py-1 text-[11.5px] font-medium text-[#0F1E36] hover:border-[#8B6B2E]/70 hover:bg-[#0F1E36] hover:text-[#FBF9F5] transition-colors cursor-pointer text-left"
                                  >
                                    <span className="truncate max-w-[210px]">{ev.title}</span>
                                    <ArrowUpRight className="h-3 w-3 text-[#8B6B2E] shrink-0" aria-hidden="true" />
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="mt-6 pt-5 border-t border-[#0F1E36]/10 flex flex-wrap items-center justify-between gap-3">
                          {matchedEvent ? (
                            <button
                              type="button"
                              onClick={() => onOpenEvent(matchedEvent)}
                              className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[#0F1E36] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#FBF9F5] hover:bg-[#193053] transition-colors cursor-pointer"
                            >
                              <span>Open Full Event Story</span>
                              <ArrowUpRight className="h-4 w-4 text-[#E2C174]" aria-hidden="true" />
                            </button>
                          ) : (
                            <span className="font-mono text-xs text-[#8B6B2E]">
                              Verified Mumbai Extension Landmark
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>

              {/* Quick Landmark Strip Below Atlas */}
              <div
                className={`mt-5 grid gap-2 ${
                  atlasCycle === '2025–26'
                    ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'
                    : 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-8'
                }`}
              >
                {activeLandmarks.map((lm, idx) => {
                  const active = idx === safeLandmarkIdx;
                  return (
                    <button
                      key={`strip-${lm.id}`}
                      type="button"
                      onClick={() => {
                        setTourPlaying(false);
                        setSelectedLandmarkIdx(idx);
                      }}
                      className={`rounded-lg border px-3 py-2.5 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#0F1E36] bg-[#0F1E36] text-[#FBF9F5] shadow-xs'
                          : 'border-[#0F1E36]/12 bg-white text-[#57534E] hover:border-[#8B6B2E]/55 hover:text-[#0F1E36]'
                      }`}
                    >
                      <p
                        className={`font-mono text-[10px] font-semibold tabular-nums ${
                          active ? 'text-[#E2C174]' : 'text-[#8B6B2E]'
                        }`}
                      >
                        {lm.order}
                      </p>
                      <p className="mt-0.5 truncate text-xs font-semibold">{lm.shortName}</p>
                    </button>
                  );
                })}
              </div>
        </div>
      </div>
    </section>
  );
}
