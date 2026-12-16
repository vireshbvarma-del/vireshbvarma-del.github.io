import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  Download,
  MapPin,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { EventItem } from '../data/dlleData';
import { DLLE_LOGO, HINDUJA_LOGO } from './HeritageDecor';
import { sanitizeImageUrl } from '../lib/imageUtils';

type StudioTab = 'atlas' | 'keepsake';
type AtlasCycle = '2025–26' | '2026–27';
type CardEdition = 'navy' | 'ivory';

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

const STREAM_OPTIONS = [
  'FYBCOM',
  'SYBCOM',
  'TYBCOM',
  'BAF',
  'BMS',
  'BBI',
  'BFM',
  'BAMMC',
  'BSc IT',
  'Alumni / Guest',
] as const;

const WING_OPTIONS = [
  'DLLE Volunteer',
  'Documents & Tech Wing',
  'Social Media Wing',
  'Creatives & Design Wing',
  'Discipline Wing',
  'Logistics & Operations Wing',
  'Marketing & PR Wing',
  'Finance Wing',
  'Events Wing',
  'Anchoring Wing',
] as const;

const PLEDGE_OPTIONS = [
  'Reach to Unreached — learning through purposeful civic service across Mumbai.',
  'Committed to keeping Mumbai’s beaches and neighbourhoods clean & plastic-free.',
  'Dedicated to inclusive education, youth leadership, and community upliftment.',
  'Proudly representing K.P.B. Hinduja College DLLE in the 2026–27 academic cycle.',
] as const;

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

function computeKeepsakeSerial(name: string, stream: string, wing: string): string {
  const seed = `${name.trim().toUpperCase()}|${stream}|${wing}|2627`;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const code = String(Math.abs(hash) % 9000 + 1000);
  return `KPB-DLLE-2627-${code}`;
}

function loadCanvasImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

interface SpecialShowcaseStudioProps {
  events: EventItem[];
  onOpenEvent: (event: EventItem) => void;
  onNotify: (message: string) => void;
}

export function SpecialShowcaseStudio({
  events,
  onOpenEvent,
  onNotify,
}: SpecialShowcaseStudioProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('atlas');

  // Atlas state
  const [atlasCycle, setAtlasCycle] = useState<AtlasCycle>('2025–26');
  const [selectedLandmarkIdx, setSelectedLandmarkIdx] = useState<number>(9); // Start on Hinduja College HQ (2025–26)
  const [tourPlaying, setTourPlaying] = useState<boolean>(false);

  // Keepsake Pass Studio state
  const [holderName, setHolderName] = useState<string>('');
  const [stream, setStream] = useState<string>('SYBCOM');
  const [wing, setWing] = useState<string>('DLLE Volunteer');
  const [pledgeIdx, setPledgeIdx] = useState<number>(0);
  const [edition, setEdition] = useState<CardEdition>('navy');
  const [downloading, setDownloading] = useState<boolean>(false);
  const [copiedPledge, setCopiedPledge] = useState<boolean>(false);

  // 3D Tilt state
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number; gx: number; gy: number; active: boolean }>({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 35,
    active: false,
  });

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
    if (!tourPlaying || activeTab !== 'atlas') return;
    const timer = window.setInterval(() => {
      setSelectedLandmarkIdx((prev) => (prev + 1) % activeLandmarks.length);
    }, 4800);
    return () => window.clearInterval(timer);
  }, [tourPlaying, activeTab, activeLandmarks.length]);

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

  const displayName = holderName.trim() || 'Hinduja DLLE Volunteer';
  const activePledge = PLEDGE_OPTIONS[pledgeIdx] ?? PLEDGE_OPTIONS[0];
  const keepsakeSerial = useMemo(
    () => computeKeepsakeSerial(displayName, stream, wing),
    [displayName, stream, wing]
  );

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 14;
    const rx = (0.5 - py) * 12;
    setTilt({
      rx,
      ry,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
      active: true,
    });
  };

  const handleCardPointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 35, active: false });
  };

  const handleDownloadKeepsakePng = useCallback(async () => {
    setDownloading(true);
    try {
      const width = 1400;
      const height = 884;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      const isNavy = edition === 'navy';

      // Base card rounded background
      drawRoundedRectPath(ctx, 0, 0, width, height, 36);
      ctx.clip();

      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      if (isNavy) {
        bgGrad.addColorStop(0, '#0E1E38');
        bgGrad.addColorStop(0.55, '#091529');
        bgGrad.addColorStop(1, '#060E1D');
      } else {
        bgGrad.addColorStop(0, '#FDFBF7');
        bgGrad.addColorStop(0.55, '#F6F0E4');
        bgGrad.addColorStop(1, '#EDE3D2');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle atmospheric golden sheen
      const sheen = ctx.createRadialGradient(width * 0.82, height * 0.16, 40, width * 0.82, height * 0.16, 620);
      sheen.addColorStop(0, isNavy ? 'rgba(212, 175, 96, 0.22)' : 'rgba(139, 107, 46, 0.13)');
      sheen.addColorStop(1, 'rgba(212, 175, 96, 0)');
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, width, height);

      // Outer & inner museum-grade engraved gold double frame
      ctx.strokeStyle = isNavy ? 'rgba(212, 175, 96, 0.65)' : 'rgba(139, 107, 46, 0.55)';
      ctx.lineWidth = 3;
      drawRoundedRectPath(ctx, 26, 26, width - 52, height - 52, 22);
      ctx.stroke();

      ctx.strokeStyle = isNavy ? 'rgba(212, 175, 96, 0.28)' : 'rgba(15, 30, 54, 0.14)';
      ctx.lineWidth = 1.5;
      drawRoundedRectPath(ctx, 40, 40, width - 80, height - 80, 14);
      ctx.stroke();

      // Corner filigree accents
      const cornerColor = isNavy ? '#E2C174' : '#8B6B2E';
      ctx.strokeStyle = cornerColor;
      ctx.lineWidth = 2.5;
      const corners: [number, number, number, number][] = [
        [54, 54, 1, 1],
        [width - 54, 54, -1, 1],
        [54, height - 54, 1, -1],
        [width - 54, height - 54, -1, -1],
      ];
      for (const [cx, cy, sx, sy] of corners) {
        ctx.beginPath();
        ctx.moveTo(cx, cy + sy * 28);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx + sx * 28, cy);
        ctx.stroke();
      }

      // Draw authentic Hinduja & DLLE logos
      const [hindujaImg, dlleImg] = await Promise.all([
        loadCanvasImage(HINDUJA_LOGO),
        loadCanvasImage(DLLE_LOGO),
      ]);

      const headerY = 92;
      if (hindujaImg) {
        ctx.save();
        drawRoundedRectPath(ctx, 84, headerY, 92, 92, 14);
        ctx.fillStyle = '#FBF9F5';
        ctx.fill();
        ctx.strokeStyle = isNavy ? 'rgba(212,175,96,0.5)' : 'rgba(15,30,54,0.16)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        const ratio = Math.min(76 / hindujaImg.width, 76 / hindujaImg.height);
        const dw = hindujaImg.width * ratio;
        const dh = hindujaImg.height * ratio;
        ctx.drawImage(hindujaImg, 84 + (92 - dw) / 2, headerY + (92 - dh) / 2, dw, dh);
        ctx.restore();
      }

      if (dlleImg) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(242, headerY + 46, 46, 0, Math.PI * 2);
        ctx.fillStyle = '#FBF9F5';
        ctx.fill();
        ctx.strokeStyle = isNavy ? 'rgba(212,175,96,0.5)' : 'rgba(139,107,46,0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.clip();
        ctx.drawImage(dlleImg, 198, headerY + 2, 88, 88);
        ctx.restore();
      }

      // Header Institutional Typography
      const textPrimary = isNavy ? '#FBF9F5' : '#0F1E36';
      const textMuted = isNavy ? 'rgba(251, 249, 245, 0.72)' : '#57534E';
      const goldAccent = isNavy ? '#E2C174' : '#8B6B2E';

      ctx.textBaseline = 'top';
      ctx.fillStyle = goldAccent;
      ctx.font = '600 20px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText('UNIVERSITY OF MUMBAI · DLLE EXTENSION UNIT', 316, headerY + 6);

      ctx.fillStyle = textPrimary;
      ctx.font = '600 34px "Playfair Display", Georgia, serif';
      ctx.fillText('K.P.B. Hinduja College of Commerce (Autonomous)', 316, headerY + 38);

      ctx.fillStyle = textMuted;
      ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('Official Digital Volunteer Keepsake · Academic Cycle 2026–27', 316, headerY + 80);

      // Divider rule
      ctx.strokeStyle = isNavy ? 'rgba(212, 175, 96, 0.35)' : 'rgba(15, 30, 54, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(84, 232);
      ctx.lineTo(width - 84, 232);
      ctx.stroke();

      // Main Personalized Holder Name
      ctx.fillStyle = goldAccent;
      ctx.font = '600 18px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText('ISSUED TO · PROUD EXTENSION MEMBER', 84, 272);

      ctx.fillStyle = textPrimary;
      ctx.font = '700 72px "Playfair Display", Georgia, serif';
      const nameLines = wrapCanvasText(ctx, displayName, width - 168, 2);
      let cursorY = 312;
      for (const line of nameLines) {
        ctx.fillText(line, 84, cursorY);
        cursorY += 84;
      }

      // Stream & Wing Metadata Row
      const metaY = Math.max(418, cursorY + 14);
      ctx.fillStyle = goldAccent;
      ctx.font = '600 22px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(`${stream.toUpperCase()}  ·  ${wing.toUpperCase()}`, 84, metaY);

      // Civic Pledge Block
      const pledgeBoxY = metaY + 58;
      ctx.fillStyle = isNavy ? 'rgba(255, 255, 255, 0.05)' : 'rgba(15, 30, 54, 0.045)';
      drawRoundedRectPath(ctx, 84, pledgeBoxY, width - 168, 148, 16);
      ctx.fill();
      ctx.strokeStyle = isNavy ? 'rgba(212, 175, 96, 0.25)' : 'rgba(139, 107, 46, 0.24)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = goldAccent;
      ctx.font = '600 16px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText('CIVIC PLEDGE', 116, pledgeBoxY + 24);

      ctx.fillStyle = textPrimary;
      ctx.font = 'italic 500 28px "Playfair Display", Georgia, serif';
      const pledgeLines = wrapCanvasText(ctx, `“${activePledge}”`, width - 232, 2);
      pledgeLines.forEach((line, idx) => {
        ctx.fillText(line, 116, pledgeBoxY + 58 + idx * 38);
      });

      // Bottom Footer Strip
      const footerY = height - 134;
      ctx.strokeStyle = isNavy ? 'rgba(212, 175, 96, 0.28)' : 'rgba(15, 30, 54, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(84, footerY - 22);
      ctx.lineTo(width - 84, footerY - 22);
      ctx.stroke();

      ctx.fillStyle = goldAccent;
      ctx.font = '600 20px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText('॥ शीलं परं वरम् ॥  ·  REACH TO UNREACHED', 84, footerY + 2);

      ctx.fillStyle = textMuted;
      ctx.font = '500 18px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('Sadhana House, Worli, Mumbai 400018 · NAAC Accredited A+ (3.59)', 84, footerY + 34);

      ctx.textAlign = 'right';
      ctx.fillStyle = goldAccent;
      ctx.font = '600 17px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText('KEEPSAKE ID', width - 84, footerY + 2);
      ctx.fillStyle = textPrimary;
      ctx.font = '600 24px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(keepsakeSerial, width - 84, footerY + 30);

      const safeSlug = displayName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'volunteer';

      const link = document.createElement('a');
      link.download = `DLLE-Hinduja-Keepsake-${safeSlug}.png`;
      link.href = canvas.toDataURL('image/png', 1.0);
      link.click();

      onNotify('HD DLLE Keepsake Card downloaded — ready to share!');
    } catch {
      onNotify('Could not export card image. Please try again.');
    } finally {
      setDownloading(false);
    }
  }, [edition, displayName, stream, wing, activePledge, keepsakeSerial, onNotify]);

  const handleCopyShareCaption = useCallback(async () => {
    const caption = `Proud to be part of DLLE Unit — K.P.B. Hinduja College of Commerce (Autonomous), Mumbai (${stream} · ${wing}). "${activePledge}" #DLLEHinduja #ReachToUnreached #UniversityOfMumbai`;
    try {
      await navigator.clipboard.writeText(caption);
      setCopiedPledge(true);
      onNotify('Shareable DLLE caption copied to clipboard');
      window.setTimeout(() => setCopiedPledge(false), 2200);
    } catch {
      onNotify('Could not copy caption');
    }
  }, [stream, wing, activePledge, onNotify]);

  return (
    <section
      id="experience"
      aria-label="Mumbai Civic Footprint Atlas and Digital Volunteer Keepsake Studio"
      className="scroll-mt-16 heritage-linen-surface border-b border-[#0F1E36]/12"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        {/* Editorial Studio Masthead */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#8B6B2E]">
              Interactive Signature Experience · Mumbai Corridor
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-[-0.015em] text-[#0F1E36] text-balance leading-tight">
              Mumbai Impact Atlas &amp; Volunteer Keepsake Studio
            </h2>
            <p className="mt-2.5 text-sm sm:text-[15px] text-[#57534E] leading-relaxed">
              Trace every real Mumbai landmark touched by K.P.B. Hinduja College DLLE from Bhayander
              &amp; Kalina to Gateway of India — or mint your own 3D gold-foil Digital DLLE Keepsake Card to
              download and share.
            </p>
          </div>

          {/* Clean 2-Mode Studio Switcher */}
          <div
            role="tablist"
            aria-label="Choose interactive DLLE studio experience"
            className="flex w-full sm:w-auto sm:inline-flex max-w-full self-start lg:self-auto items-center gap-1 rounded-xl border border-[#0F1E36]/14 bg-white p-1.5 shadow-[0_4px_16px_-10px_rgba(15,30,54,0.14)]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'atlas'}
              onClick={() => setActiveTab('atlas')}
              className={`relative flex-1 sm:flex-initial inline-flex min-h-[44px] items-center justify-center gap-1.5 sm:gap-2 rounded-lg px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'atlas' ? 'text-[#FBF9F5]' : 'text-[#57534E] hover:text-[#0F1E36]'
              }`}
            >
              {activeTab === 'atlas' && (
                <motion.span
                  layoutId="special-studio-tab"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-lg bg-[#0F1E36]"
                  aria-hidden="true"
                />
              )}
              <Compass className="relative z-10 h-4 w-4 text-[#D4AF60] shrink-0" aria-hidden="true" />
              <span className="relative z-10 sm:hidden">Impact Atlas</span>
              <span className="relative z-10 hidden sm:inline">Mumbai Impact Atlas</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'keepsake'}
              onClick={() => {
                setTourPlaying(false);
                setActiveTab('keepsake');
              }}
              className={`relative flex-1 sm:flex-initial inline-flex min-h-[44px] items-center justify-center gap-1.5 sm:gap-2 rounded-lg px-2.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                activeTab === 'keepsake' ? 'text-[#FBF9F5]' : 'text-[#57534E] hover:text-[#0F1E36]'
              }`}
            >
              {activeTab === 'keepsake' && (
                <motion.span
                  layoutId="special-studio-tab"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-lg bg-[#0F1E36]"
                  aria-hidden="true"
                />
              )}
              <Award className="relative z-10 h-4 w-4 text-[#D4AF60] shrink-0" aria-hidden="true" />
              <span className="relative z-10 sm:hidden">Keepsake Card</span>
              <span className="relative z-10 hidden sm:inline">Digital Keepsake Card</span>
            </button>
          </div>
        </div>

        {/* Studio Stage */}
        <AnimatePresence mode="wait">
          {activeTab === 'atlas' ? (
            <motion.div
              key="atlas-mode"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
              className="mt-9"
            >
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

                          <button
                            type="button"
                            onClick={() => {
                              setTourPlaying(false);
                              setActiveTab('keepsake');
                            }}
                            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-[#8B6B2E] hover:text-[#0F1E36] transition-colors cursor-pointer"
                          >
                            <span>Create Your Keepsake Card →</span>
                          </button>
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
            </motion.div>
          ) : (
            <motion.div
              key="keepsake-mode"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
              className="mt-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* LEFT: Personalization Desk */}
              <div className="lg:col-span-5 rounded-2xl border border-[#0F1E36]/14 bg-white p-5 sm:p-7 shadow-[0_12px_30px_-18px_rgba(15,30,54,0.16)]">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8B6B2E]">
                      Personalize Your Pass · Free HD PNG
                    </p>
                    <h3 className="mt-1 font-serif text-xl sm:text-2xl font-semibold text-[#0F1E36]">
                      DLLE Volunteer Keepsake
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setHolderName('');
                      setStream('SYBCOM');
                      setWing('DLLE Volunteer');
                      setPledgeIdx(0);
                      setEdition('navy');
                    }}
                    aria-label="Reset keepsake card fields"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#0F1E36]/14 text-[#57534E] hover:border-[#8B6B2E]/50 hover:text-[#0F1E36] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-5 space-y-4">
                  {/* Name Input */}
                  <div>
                    <label
                      htmlFor="keepsake-holder-name"
                      className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0F1E36]"
                    >
                      Your Full Name
                    </label>
                    <input
                      id="keepsake-holder-name"
                      type="text"
                      maxLength={42}
                      value={holderName}
                      onChange={(e) => setHolderName(e.target.value)}
                      placeholder="e.g., Aarav Mehta or Priya Sharma"
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#0F1E36]/20 bg-[#FBF9F5] px-3.5 text-sm text-[#0F1E36] placeholder:text-[#57534E]/70 focus:border-[#8B6B2E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8B6B2E]/25"
                    />
                  </div>

                  {/* Stream Selector */}
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0F1E36]">
                      Stream / Class
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {STREAM_OPTIONS.map((option) => {
                        const active = stream === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setStream(option)}
                            className={`min-h-[38px] rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                              active
                                ? 'border-[#0F1E36] bg-[#0F1E36] text-[#FBF9F5]'
                                : 'border-[#0F1E36]/14 bg-[#FBF9F5] text-[#57534E] hover:border-[#8B6B2E]/55 hover:text-[#0F1E36]'
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Wing / Role Select */}
                  <div>
                    <label
                      htmlFor="keepsake-wing-select"
                      className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0F1E36]"
                    >
                      DLLE Wing or Role
                    </label>
                    <select
                      id="keepsake-wing-select"
                      value={wing}
                      onChange={(e) => setWing(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#0F1E36]/20 bg-[#FBF9F5] px-3.5 text-sm font-medium text-[#0F1E36] focus:border-[#8B6B2E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8B6B2E]/25 cursor-pointer"
                    >
                      {WING_OPTIONS.map((w) => (
                        <option key={w} value={w}>
                          {w}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Civic Pledge Choice */}
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0F1E36]">
                      Select Civic Pledge
                    </p>
                    <div className="mt-1.5 space-y-1.5">
                      {PLEDGE_OPTIONS.map((pledge, idx) => {
                        const active = pledgeIdx === idx;
                        return (
                          <button
                            key={pledge}
                            type="button"
                            onClick={() => setPledgeIdx(idx)}
                            className={`block w-full rounded-lg border px-3 py-2 text-left text-xs leading-relaxed transition-colors cursor-pointer ${
                              active
                                ? 'border-[#8B6B2E] bg-[#FBF7EE] text-[#0F1E36] font-medium'
                                : 'border-[#0F1E36]/10 bg-white text-[#57534E] hover:border-[#8B6B2E]/40'
                            }`}
                          >
                            {pledge}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Card Edition Finish */}
                  <div>
                    <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0F1E36]">
                      Foil Edition
                    </p>
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setEdition('navy')}
                        className={`min-h-[40px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          edition === 'navy'
                            ? 'border-[#0F1E36] bg-[#0F1E36] text-[#E2C174]'
                            : 'border-[#0F1E36]/15 bg-[#FBF9F5] text-[#57534E] hover:text-[#0F1E36]'
                        }`}
                      >
                        Heritage Navy &amp; Gold
                      </button>
                      <button
                        type="button"
                        onClick={() => setEdition('ivory')}
                        className={`min-h-[40px] rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                          edition === 'ivory'
                            ? 'border-[#8B6B2E] bg-[#F4ECE0] text-[#0F1E36]'
                            : 'border-[#0F1E36]/15 bg-[#FBF9F5] text-[#57534E] hover:text-[#0F1E36]'
                        }`}
                      >
                        Archival Ivory &amp; Bronze
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT: Live Interactive 3D Tilt Gold-Foil Card Stage */}
              <div className="lg:col-span-7 flex flex-col items-center">
                <div className="w-full rounded-2xl border border-[#0F1E36]/12 bg-gradient-to-b from-[#EDE6DA]/70 via-[#F5F0E6] to-[#EAE2D3]/80 p-3.5 sm:p-10">
                  <p className="mb-4 text-center font-mono text-[10.5px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[#8B6B2E]">
                    Interactive 3D Foil Preview · Move cursor or tap card
                  </p>

                  {/* 3D Perspective Card Wrapper */}
                  <div className="mx-auto max-w-[600px]" style={{ perspective: '1200px' }}>
                    <div
                      ref={cardRef}
                      onPointerMove={handleCardPointerMove}
                      onPointerLeave={handleCardPointerLeave}
                      style={{
                        transform: `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
                        transition: tilt.active
                          ? 'transform 80ms linear'
                          : 'transform 450ms cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                      className={`relative overflow-hidden rounded-2xl border p-3.5 sm:p-7 shadow-[0_28px_60px_-24px_rgba(10,20,38,0.65)] ${
                        edition === 'navy'
                          ? 'border-[#D4AF60]/55 bg-gradient-to-br from-[#0E1E38] via-[#091529] to-[#060E1D] text-[#FBF9F5]'
                          : 'border-[#8B6B2E]/45 bg-gradient-to-br from-[#FDFBF7] via-[#F6F0E4] to-[#ECE2D0] text-[#0F1E36]'
                      }`}
                    >
                      {/* Dynamic Pointer-Tracked Specular Foil Sheen */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                        style={{
                          opacity: tilt.active ? 0.9 : 0.4,
                          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, ${
                            edition === 'navy'
                              ? 'rgba(232, 201, 126, 0.24)'
                              : 'rgba(139, 107, 46, 0.14)'
                          }, transparent 58%)`,
                        }}
                      />

                      {/* Inner Archival Hairline Frame */}
                      <div
                        className={`relative rounded-xl border p-3.5 sm:p-5 ${
                          edition === 'navy'
                            ? 'border-[#D4AF60]/30'
                            : 'border-[#0F1E36]/14'
                        }`}
                      >
                        {/* Top Crest & College Header */}
                        <div className="flex items-center gap-3 sm:gap-4 border-b pb-3.5 border-current/12">
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-lg bg-[#FBF9F5] p-1 ring-1 ring-[#D4AF60]/45">
                              <img
                                src={HINDUJA_LOGO}
                                alt="K.P.B. Hinduja College Emblem"
                                className="h-full w-full object-contain"
                              />
                            </span>
                            <span className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-[#FBF9F5] p-0.5 ring-1 ring-[#D4AF60]/45">
                              <img
                                src={DLLE_LOGO}
                                alt="University of Mumbai DLLE Seal"
                                className="h-full w-full rounded-full object-contain"
                              />
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p
                              className={`font-mono text-[9.5px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] truncate ${
                                edition === 'navy' ? 'text-[#E2C174]' : 'text-[#8B6B2E]'
                              }`}
                            >
                              University of Mumbai · DLLE Unit
                            </p>
                            <p className="mt-0.5 font-serif text-sm sm:text-base font-semibold leading-tight truncate">
                              K.P.B. Hinduja College of Commerce
                            </p>
                            <p
                              className={`text-[11px] truncate ${
                                edition === 'navy' ? 'text-[#FBF9F5]/68' : 'text-[#57534E]'
                              }`}
                            >
                              Digital Volunteer Keepsake · 2026–27
                            </p>
                          </div>
                        </div>

                        {/* Personalized Holder Identity */}
                        <div className="mt-4 sm:mt-5">
                          <p
                            className={`font-mono text-[10px] font-semibold uppercase tracking-[0.15em] ${
                              edition === 'navy' ? 'text-[#E2C174]' : 'text-[#8B6B2E]'
                            }`}
                          >
                            Issued To · Extension Member
                          </p>
                          <p className="mt-1 font-serif text-2xl sm:text-3xl font-semibold leading-tight break-words">
                            {displayName}
                          </p>
                          <p
                            className={`mt-1.5 font-mono text-[11px] sm:text-xs font-semibold uppercase tracking-[0.1em] ${
                              edition === 'navy' ? 'text-[#E2C174]/95' : 'text-[#8B6B2E]'
                            }`}
                          >
                            {stream} · {wing}
                          </p>
                        </div>

                        {/* Pledge Plaque */}
                        <div
                          className={`mt-4 rounded-lg border px-3.5 py-3 ${
                            edition === 'navy'
                              ? 'border-[#D4AF60]/25 bg-white/[0.04]'
                              : 'border-[#8B6B2E]/25 bg-[#0F1E36]/[0.03]'
                          }`}
                        >
                          <p className="font-serif italic text-xs sm:text-sm leading-relaxed">
                            &ldquo;{activePledge}&rdquo;
                          </p>
                        </div>

                        {/* Bottom Serial & Motto */}
                        <div className="mt-4 flex flex-wrap items-end justify-between gap-2.5 border-t pt-3 border-current/12">
                          <div className="min-w-0">
                            <p
                              className={`font-mono text-[9.5px] sm:text-[10px] font-semibold tracking-[0.1em] sm:tracking-[0.12em] ${
                                edition === 'navy' ? 'text-[#E2C174]' : 'text-[#8B6B2E]'
                              }`}
                            >
                              ॥ शीलं परं वरम् ॥ · REACH TO UNREACHED
                            </p>
                            <p
                              className={`mt-0.5 text-[10.5px] ${
                                edition === 'navy' ? 'text-[#FBF9F5]/62' : 'text-[#57534E]'
                              }`}
                            >
                              Worli Campus, Mumbai · NAAC A+ (3.59)
                            </p>
                          </div>
                          <div className="text-left sm:text-right font-mono tabular-nums">
                            <p
                              className={`text-[9px] uppercase tracking-[0.14em] ${
                                edition === 'navy' ? 'text-[#E2C174]/85' : 'text-[#8B6B2E]'
                              }`}
                            >
                              Keepsake ID
                            </p>
                            <p className="text-xs font-semibold">{keepsakeSerial}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Controls Below Card */}
                  <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                    <button
                      type="button"
                      disabled={downloading}
                      onClick={handleDownloadKeepsakePng}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#0F1E36] px-6 py-2.5 text-sm font-semibold text-[#FBF9F5] hover:bg-[#193053] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Download className="h-4 w-4 text-[#E2C174]" aria-hidden="true" />
                      <span>{downloading ? 'Rendering HD Card...' : 'Download HD Card (PNG)'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleCopyShareCaption}
                      className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-[#0F1E36]/20 bg-white px-5 py-2.5 text-sm font-semibold text-[#0F1E36] hover:border-[#8B6B2E] hover:bg-[#FBF9F5] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {copiedPledge ? (
                        <>
                          <Check className="h-4 w-4 text-[#8B6B2E]" aria-hidden="true" />
                          <span>Caption Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 text-[#8B6B2E]" aria-hidden="true" />
                          <span>Copy Share Caption</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
