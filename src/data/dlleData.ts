export type NoticeCategory = 'Circulars' | 'Deadlines' | 'Diary';

export interface NoticeItem {
  id: string;
  referenceNo: string;
  title: string;
  category: NoticeCategory;
  date: string;
  summary: string;
  details: string[];
  issuedBy: string;
  actionDeadline?: string;
  urgent?: boolean;
}

export type EventCategory =
  | 'Udaan Festival'
  | 'Community'
  | 'Entrepreneurship'
  | 'Sustainability'
  | 'Workshop';

export interface EventItem {
  id: string;
  title: string;
  category: EventCategory;
  status: 'Upcoming' | 'Completed';
  date: string;
  time: string;
  venue: string;
  creditHours: number;
  seatsTotal: number;
  seatsRegistered: number;
  projectCode: string;
  coordinator: string;
  image?: string;
  galleryImages?: string[];
  figureLabel?: string;
  summary: string;
  highlights: string[];
}

export interface AchievementItem {
  id: string;
  year: '2026–27' | '2025–26' | '2024–25' | '2023–24';
  award: string;
  event: string;
  recipient: string;
  category: string;
  citation: string;
}

export interface GalleryItem {
  id: string;
  figureNo: string;
  title: string;
  albumName?: string;
  category: 'Campus' | 'Outreach' | 'Sustainability' | 'Entrepreneurship' | 'Awards';
  date: string;
  location: string;
  caption: string;
  image: string;
  aspect: 'wide' | 'standard';
}

export type TeamGroup =
  | 'Leadership & Faculty'
  | 'Student Managers'
  | 'Deputy Student Managers'
  | 'Student Executives';

export interface TeamMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  group: TeamGroup;
  streamOrDept: string;
  portfolio: string;
  officeHours: string;
  email: string;
  photo: string;
  photoPosition?: string;
}

// Previous hero: '/src/assets/images/hero_hinduja_campus_1796321008566.jpg'
export const HERO_IMAGE = '/assets/aistudio/image_e8c45c98.png';
export const AWARDS_IMAGE = '/src/assets/images/activity_beach_cleanup_news_mahanagar.jpg';

export const OFFICIAL_DLLE_EMAIL = 'dlle@hindujacollege.edu.in';

export const INSTITUTIONAL_METRICS = [
  {
    value: '120',
    unit: 'Hours',
    label: 'Annual Extension Credit',
    detail: '10h Training · 20h Festival · 40h College · 40h Community · 10h Report',
  },
  {
    value: '10',
    unit: 'Projects',
    label: 'Extension Work Tracks',
    detail: 'Vocational Career, Community-Oriented & New Civic Initiatives',
  },
  {
    value: '3',
    unit: 'UG Years',
    label: 'FY, SY & TY Eligible',
    detail: 'Open to all Aided & Self-Finance undergraduate streams',
  },
  {
    value: '10',
    unit: 'Grace Marks',
    label: 'University Certification',
    detail: 'Awarded by University of Mumbai upon 120 verified hours & report',
  },
];

export const HOUR_ALLOCATION = [
  { label: 'Training Programme', hours: 10, note: 'First-term orientation & department training' },
  { label: 'Annual Extension Showcase', hours: 20, note: 'Inter-collegiate street play, posters & showcase' },
  { label: 'College-Level Program', hours: 40, note: 'Campus competitions, seminars, exhibitions & talks' },
  { label: 'Community-Level Program', hours: 40, note: 'Field surveys, beach cleanups, walkathons & teaching' },
  { label: 'Project Report', hours: 10, note: 'Annual Extension Work Project Report & records' },
];

export const DLLE_OBJECTIVES = [
  'Provide academic support for community-based activities with university departments and colleges.',
  'Serve as an intellectual intervention in the community’s living problems.',
  'Develop among students a sense of responsibility towards society and prepare them for greater social commitment.',
  'Design programs that help students face life and its challenges, creating an ambience for a learning society.',
  'Enhance student employability skills and cater to the needs of the unreached to promote a knowledge-based society.',
  'Conduct vocational, skill-development, and community projects through Street Play, Exhibition, Poster Making, Songs, Speech, Survey, Elocution, Seminars & Conferences.',
];

export const EXTENSION_ACTIVITY_MODES = [
  'Street Play',
  'Seminar & Group Papers',
  'Debate',
  'Poster Competition',
  'Essay & Creative Writing',
  'Talk or Lecture',
  'Group Discussion',
  'One-Act Play',
  'Composing Songs / Powada',
  'Exhibition & Short Film',
];

export const EXTENSION_BENEFITS = [
  'Self-Assessment for Future Planning',
  'Development of Better Organising Skills',
  'Time Management',
  'Social Awareness',
  'Personality Development',
  'Official Certificate from University of Mumbai',
];

export const NOTICES: NoticeItem[] = [
  {
    id: 'nt-01',
    referenceNo: 'DLLE/2026/041',
    title: 'DLLE 2026–27 Registrations Open for FY, SY & TY Students',
    category: 'Circulars',
    date: '02 Dec 2026',
    urgent: true,
    actionDeadline: '15 Dec 2026',
    issuedBy: 'Dr. Kailas Kagade (Convener) & Dr. Mrunalini Shringare (Co-Convener)',
    summary:
      'Enroll for the 2026–27 DLLE academic cycle across Vocational Career, Community-Oriented, or New Projects to earn University of Mumbai certification and 10 Grace Marks.',
    details: [
      'Open to First Year, Second Year, and Third Year undergraduate students across Aided and Self-Finance streams (each completed year qualifies for +10 University of Mumbai grace marks).',
      'Students must complete 120 hours across Training (10 hrs), Annual Festival (20 hrs), College-Level Programs (40 hrs), Community-Level Programs (40 hrs), and Project Report (10 hrs).',
      'Report to the DLLE Desk (Sadhana House, Worli Campus) with your College ID card to finalize your Extension Work Project track with our Student Managers.',
    ],
  },
  {
    id: 'nt-03',
    referenceNo: 'DLLE/2026/035',
    title: 'Project Report & Material Submission Guidelines (CP, IOP, PEC & EEP Tracks)',
    category: 'Diary',
    date: '21 Nov 2026',
    actionDeadline: '18 Dec 2026',
    issuedBy: 'DLLE Faculty Verification Committee',
    summary:
      'Mandatory checklist of charts, booklets, employer LOAs, survey questionnaires, and project reports required for University verification.',
    details: [
      'Career Project (CP): Submit 2–4 charts, career pamphlet/brochure, written 5-minute talk, interview schedules of 2 professionals, and Annual Project Report.',
      'Industry Orientation Project (IOP): Submit Registration-cum-Undertaking, Letter of Assignment (LOA) from Employer, daily work record for 150 hours, and final report.',
      'Environment Education Project (EEP): Submit 40–50 filled respondent questionnaires, analysis sheet, community work photos, street play scripts, posters, and Project Report.',
    ],
  },
  {
    id: 'nt-04',
    referenceNo: 'DLLE/2026/031',
    title: 'Population Education Club (PEC) Group Allocation & College/Community Schedule',
    category: 'Deadlines',
    date: '15 Nov 2026',
    actionDeadline: '14 Dec 2026',
    issuedBy: 'Dr. Kailas Kagade, Convener DLLE',
    summary:
      'PEC volunteers will be organized into teams of 5–7 students to execute 3 college-level and 2 community-level awareness programs.',
    details: [
      'Approved PEC themes include Women’s Policy & Laws, Banking & Legal Procedures, Child Labour, Water Harvesting, Consumer Protection Act 2019, E-Waste Management, First Aid, and Voting/Human Rights.',
      'Maintain separate College-Level and Community-Level proforma records (Sr. No., Date, Topic, Methodology, Co-ordinating Agency, AV Aids, Outcome & Hours).',
      'The most impactful group presentation will be recognized by the DLLE unit.',
    ],
  },
  {
    id: 'nt-05',
    referenceNo: 'DLLE/2026/027',
    title: 'Press Commendation: Shivaji Park Beach Cleanup Clears 1,000+ kg Coastal Waste',
    category: 'Circulars',
    date: '09 Nov 2026',
    issuedBy: 'DLLE Unit, K.P.B. Hinduja College of Commerce',
    summary:
      'Heartfelt congratulations to all Hinduja DLLE volunteers featured in Aapla Mahanagar for removing over 1,000 kg of post-Ganesh Visarjan waste at Shivaji Park Beach.',
    details: [
      'Conducted in collaboration with Change In Us (CIU) under the Environment Education Project (EEP) Save the Environment campaign.',
      'Verified attendance hours have been credited under Community-Level Program (40-hour bracket).',
      'Upcoming coastal & urban sustainability rosters will be announced shortly at the DLLE Desk (Worli Campus).',
    ],
  },
];

export const EVENTS: EventItem[] = [
  {
    id: 'ev-career-exhibition',
    title: 'Career Project (CP) Charts Exhibition & Guidance Talks',
    category: 'Workshop',
    status: 'Upcoming',
    date: '22 Dec 2026',
    time: '10:00 AM – 02:30 PM',
    venue: 'K.P.B. Hinduja College Central Quadrangle',
    creditHours: 10,
    seatsTotal: 80,
    seatsRegistered: 61,
    projectCode: 'DLLE-CP-2026',
    coordinator: 'Ms. Rasika Devlu (SYBCOM) & Ms. Ritika Kanojiya (SYBAF)',
    image: '/src/assets/images/activity_career_charts_cs.jpg',
    figureLabel: 'Career Guidance Club — Student-Designed Career Charts',
    summary:
      'Interactive Career Guidance Club exhibition where students showcase 2–4 researched charts, career brochures, and 5-minute talks covering Company Secretary, Actuarial Science, Business Analytics, HR Talent Acquisition, and Fashion Designing.',
    highlights: [
      'Students interview 2 practicing professionals and compile qualifications, working conditions, and 5-year earnings outlook.',
      'Open exhibition for FY, SY, and TY undergraduates to explore alternative career paths before committing.',
      'Counts toward the College-Level Program (40-hour) extension allocation.',
    ],
  },
  {
    id: 'ev-udaan',
    title: 'Udaan Annual Extension Festival — Street Play, Posters & Research Showcase',
    category: 'Udaan Festival',
    status: 'Upcoming',
    date: '19 Jan 2027',
    time: '09:00 AM – 04:30 PM',
    venue: 'University of Mumbai Fort Campus & Quadrangle',
    creditHours: 20,
    seatsTotal: 70,
    seatsRegistered: 52,
    projectCode: 'DLLE-UDAAN-27',
    coordinator: 'Mr. Viresh Varma (SYBLSCM) & Mr. Moksham Jain (TYBCOM)',
    image: '/assets/aistudio/image_29b2c46a.png',
    figureLabel: 'University of Mumbai DLLE Annual Extension Festival',
    summary:
      'Flagship University of Mumbai DLLE festival uniting affiliated colleges through Street Plays, Poster Competitions, Powada, Creative Writing, and community research exhibitions.',
    highlights: [
      'Accounts for the official 20-hour Annual Festival allocation within the 120-hour DLLE framework.',
      'Hinduja DLLE teams compete across Street Play, Hand-Painted Posters, Elocution, and Research Showcases.',
      'Guided by Conveners Dr. Kailas Kagade and Dr. Mrunalini Shringare.',
    ],
  },
  {
    id: 'ev-second-term-training',
    title: 'Second Term Training Programme — University of Mumbai DLLE (79 Colleges)',
    category: 'Workshop',
    status: 'Completed',
    date: '10 Dec 2026',
    time: '10:00 AM – 01:30 PM',
    venue: '4th Floor Auditorium, K.P.B. Hinduja College of Commerce, Worli Campus',
    creditHours: 10,
    seatsTotal: 350,
    seatsRegistered: 320,
    projectCode: 'DLLE-STTP-26',
    coordinator: 'Dr. Kailas Kagade, Dr. Mrunalini Shringare & DLLE Student Managers',
    image: '/assets/aistudio/20261210_113615AMByGPSMapCamera_d9563d6d.jpg',
    galleryImages: [
      '/assets/aistudio/20261210_113615AMByGPSMapCamera_d9563d6d.jpg',
      '/assets/aistudio/IMG_2266_20734742.jpg',
      '/assets/aistudio/IMG_2314_c0cee19d.jpg',
      '/assets/aistudio/IMG_2303_15c1ea42.JPG',
      '/assets/aistudio/20261210_100256AMByGPSMapCamera_c845b66e.jpg',
      '/assets/aistudio/IMG_2246_c9fd7a37.jpg',
      '/assets/aistudio/IMG_2375_2122a9ea.jpg',
    ],
    figureLabel:
      'Second Term Training Programme (10 Dec 2026) — University of Mumbai DLLE & K.P.B. Hinduja College (79 Affiliated Colleges)',
    summary:
      'On 10th December 2026, the Department of Lifelong Learning and Extension (DLLE), University of Mumbai, in association with K.P.B. Hinduja College of Commerce, organized the Second Term Training Programme at its Worli campus, with participation from 79 affiliated colleges. The programme focused on second-term projects, fieldwork documentation, community outreach, and preparations for the upcoming Udaan Festival. University officials and college dignitaries graced the occasion, while student managers efficiently coordinated the event. The programme encouraged inter-collegiate collaboration, leadership, and knowledge exchange.',
    highlights: [
      'Jointly organized by the Department of Lifelong Learning and Extension (DLLE), University of Mumbai, and K.P.B. Hinduja College of Commerce at the Worli campus with participation from 79 affiliated colleges.',
      'Focused on second-term extension projects, fieldwork documentation, community outreach, and preparations for the upcoming Udaan Festival.',
      'Graced by University of Mumbai DLLE Director Dr. B.N. Gaikwad, Principal Prof. (Dr.) Navin M. Punjabi, university officials, and faculty dignitaries, with seamless coordination by Hinduja DLLE Student Managers.',
      'Fostered inter-collegiate collaboration, student leadership, and knowledge exchange across participating extension units.',
    ],
  },
  {
    id: 'ev-pustak-mahotsav',
    title: 'Book Exhibition Visit — Mumbai Pustak Mahotsav (Kalina Campus)',
    category: 'Workshop',
    status: 'Completed',
    date: '24 Nov 2026',
    time: '11:00 AM – 03:30 PM',
    venue: 'Mumbai Pustak Mahotsav, University of Mumbai, Vidyanagari, Kalina Campus',
    creditHours: 6,
    seatsTotal: 70,
    seatsRegistered: 65,
    projectCode: 'DLLE-BOOK-26',
    coordinator: 'Dr. Mrunalini Shringare & DLLE Faculty Coordinators',
    image: '/assets/aistudio/IMG-20261124-WA0177_3d6dfd65.jpg',
    galleryImages: [
      '/assets/aistudio/IMG-20261124-WA0177_3d6dfd65.jpg',
      '/assets/aistudio/IMG-20261124-WA0185_2d22e9a4.jpg',
      '/assets/aistudio/20261123_114247_21f7af31.jpg',
      '/assets/aistudio/20261123_110942_f967948f.jpg',
    ],
    figureLabel:
      'Mumbai Pustak Mahotsav (24–29 Nov) — K.P.B. Hinduja College DLLE Contingent at Kalina Campus',
    summary:
      'On 24th November 2026, the DLLE Unit of K.P.B. Hinduja College of Commerce organized a Book Exhibition Visit to the Mumbai Pustak Mahotsav at the University of Mumbai’s Kalina Campus. Guided by faculty coordinators including Dr. Mrunalini Shringare, student volunteers explored diverse literary genres, interacted with publishers, and engaged with cultural displays.',
    highlights: [
      'Explored diverse literary genres, academic titles, and regional publications across the Mumbai Pustak Mahotsav pavilions at University of Mumbai, Kalina Campus.',
      'Guided by Dr. Mrunalini Shringare and DLLE faculty coordinators, volunteers interacted with publishers and engaged with cultural and heritage displays.',
      'Cultivated reading habits, broadened academic horizons, and reinforced the DLLE mission of lifelong learning.',
    ],
  },
  {
    id: 'ev-attendance-portal-presentation',
    title: 'DLLE Attendance Portal Presentation — University of Mumbai (V.V. Bhavan)',
    category: 'Workshop',
    status: 'Completed',
    date: '04 Nov 2026',
    time: '11:30 AM – 01:00 PM',
    venue: 'Director’s Office, DLLE, V.V. Bhavan, University of Mumbai',
    creditHours: 4,
    seatsTotal: 10,
    seatsRegistered: 10,
    projectCode: 'DLLE-TECH-26',
    coordinator: 'Dr. Mrunalini Shringare & Student Manager Mr. Viresh Varma',
    image: '/assets/aistudio/image__14__17f663a0.png',
    galleryImages: ['/assets/aistudio/image__14__17f663a0.png'],
    figureLabel: 'Digital Extension Governance — Presentation to the Director of DLLE, University of Mumbai',
    summary:
      'On 4th November 2026, the DLLE Unit of K.P.B. Hinduja College of Commerce—represented by Student Manager Viresh Varma and Dr. Mrunalini Shringare—presented its new DLLE Attendance Portal to the Director of DLLE at V.V. Bhavan, University of Mumbai. Designed for over 400 volunteers, the platform automates 120-hour extension tracking (Ordinance 0.229.A) and QR-based verification, earning praise for streamlining record-keeping and transparency.',
    highlights: [
      'Represented by Student Manager Mr. Viresh Varma and Co-Convener Dr. Mrunalini Shringare before the Director of DLLE at V.V. Bhavan, University of Mumbai.',
      'Designed for 400+ volunteers to automate 120-hour extension tracking under Ordinance 0.229.A with QR-based verification.',
      'Earned University-level appreciation for modernizing DLLE record-keeping, accountability, and operational transparency.',
    ],
  },
  {
    id: 'ev-teaching-outreach',
    title: 'Community Children’s Teaching & Learning Activity',
    category: 'Community',
    status: 'Completed',
    date: 'Oct 2026',
    time: '03:00 PM – 05:30 PM',
    venue: 'Adopted South Mumbai Neighbourhood Community Site',
    creditHours: 8,
    seatsTotal: 45,
    seatsRegistered: 45,
    projectCode: 'DLLE-EFA-115',
    coordinator: 'Mr. Nakul Rajpurohit (SYBCOM) & DLLE Volunteers',
    image: '/src/assets/images/activity_teaching_outreach.jpg',
    figureLabel: 'Education for All (EFA) — Grassroots Teaching Outreach',
    summary:
      'Grassroots community teaching initiative where Hinduja DLLE volunteers engaged over 40 neighbourhood children with foundational numeracy, storytelling, hygiene awareness, and joyful learning.',
    highlights: [
      'Direct community engagement living the DLLE mission of catering to the needs of the unreached.',
      'Interactive group games, reading basics, and stationery distribution.',
      'Core field experience for Education for All (EFA) and PEC volunteers.',
    ],
  },
  {
    id: 'ev-bhajan-sandhya',
    title: 'University of Mumbai Annual Bhajan Sandhya at Gateway of India',
    category: 'Community',
    status: 'Completed',
    date: '02 Oct 2026',
    time: '03:30 PM – 07:00 PM',
    venue: 'Gateway of India, Apollo Bandar, Colaba, Mumbai',
    creditHours: 10,
    seatsTotal: 35,
    seatsRegistered: 30,
    projectCode: 'DLLE-BHAJAN-26',
    coordinator: 'Dr. Mrunalini Shringare (Co-Convener, DLLE)',
    image: '/assets/aistudio/IMG-20261002-WA0024_dc1343a1.jpg',
    galleryImages: [
      '/assets/aistudio/IMG-20261002-WA0024_dc1343a1.jpg',
      '/assets/aistudio/GMC02102026_155332__1__d69dd081.jpg',
    ],
    figureLabel:
      'Gandhi & Shastri Jayanti Commemoration — University of Mumbai Bhajan Sandhya, Gateway of India',
    summary:
      'On 2nd October 2026, the DLLE Unit of K.P.B. Hinduja College of Commerce participated in the University of Mumbai’s annual Bhajan Sandhya at the Gateway of India to commemorate the birth anniversaries of Mahatma Gandhi and Lal Bahadur Shastri. Guided by Dr. Mrunalini Shringare, student volunteers joined devotional hymns, took a Swachhata and Non-Violence Pledge, and earned 10 hours of DLLE extension work credit.',
    highlights: [
      'Commemorated the birth anniversaries of Mahatma Gandhi and Lal Bahadur Shastri at the iconic Gateway of India alongside University of Mumbai extension units.',
      'Guided by Dr. Mrunalini Shringare, student volunteers participated in devotional hymns and took a collective Swachhata and Non-Violence Pledge.',
      'Volunteers earned 10 hours of official DLLE extension work credit while instilling values of peace, communal harmony, and civic responsibility.',
    ],
  },
  {
    id: 'ev-alumni-meet',
    title: 'Annual Alumni Meet — DLLE Mentorship & Reunion',
    category: 'Community',
    status: 'Completed',
    date: '02 Oct 2026',
    time: '10:30 AM – 01:30 PM',
    venue: 'K.P.B. Hinduja College of Commerce Campus, Worli, Mumbai',
    creditHours: 5,
    seatsTotal: 40,
    seatsRegistered: 40,
    projectCode: 'DLLE-ALM-26',
    coordinator: 'Dr. Mrunalini Shringare, Student Managers & Deputy Student Managers',
    image: '/assets/aistudio/image__12__f81e1e55.png',
    galleryImages: [
      '/assets/aistudio/image__12__f81e1e55.png',
      '/assets/aistudio/image__13__ea939bd8.png',
    ],
    figureLabel: 'DLLE Annual Alumni Meet — Intergenerational Mentorship & Campus Reunion',
    summary:
      'On 2nd October 2026, K.P.B. Hinduja College’s DLLE Unit joined the Annual Alumni Meet on campus to connect current Student Managers and Deputy Student Managers with past batches. Guided by Dr. Mrunalini Shringare, alumni shared career insights and mentored student leaders on event execution, teamwork, conflict resolution, and professional networking.',
    highlights: [
      'Connected current Student Managers (SMs) and Deputy Student Managers (DSMs) with former DLLE batches under the guidance of Dr. Mrunalini Shringare.',
      'Alumni shared practical career insights and mentored student leaders on event execution, teamwork, conflict resolution, and professional networking.',
      'Awarded 5 hours of official DLLE extension work credit while fostering intergenerational mentorship, career readiness, and institutional pride.',
    ],
  },
  {
    id: 'ev-skill-india-nsdc',
    title: 'Free National-Level Certificate Course (Skill India & NSDC)',
    category: 'Workshop',
    status: 'Completed',
    date: '29 Sep 2026',
    time: '11:00 AM – 02:30 PM',
    venue: 'E-Learning Classroom, DLLE, V.V. Bhavan, Churchgate, Mumbai',
    creditHours: 6,
    seatsTotal: 45,
    seatsRegistered: 45,
    projectCode: 'DLLE-NSDC-26',
    coordinator: 'DLLE, University of Mumbai & K.P.B. Hinduja College DLLE Unit',
    image: '/assets/aistudio/IMG_20260929_120259_bdf9a402.jpg',
    galleryImages: [
      '/assets/aistudio/IMG_20260929_120259_bdf9a402.jpg',
      '/assets/aistudio/image__11__25742bc5.png',
      '/assets/aistudio/20260928_11044PMByGPSMapCamera_ed4d8549.jpg',
    ],
    figureLabel: 'Skill India & NSDC National-Level Certificate Course — V.V. Bhavan, Churchgate',
    summary:
      'On 29th September 2026, Day 2 of the Free National-Level Certificate Course (Skill India & NSDC) was held at the E-Learning Classroom, DLLE, V.V. Bhavan, Churchgate. Through practical activities focusing on communication, teamwork, and adaptability, the programme boosted career readiness and awarded eligible participants dual attendance and Skill India e-certificates.',
    highlights: [
      'Hosted at the E-Learning Classroom, DLLE, V.V. Bhavan, Churchgate under the Skill India & NSDC national certification initiative.',
      'Hands-on practical activities strengthening workplace communication, collaborative teamwork, and adaptability.',
      'Boosted student career readiness and awarded eligible participants dual attendance and Skill India e-certificates.',
    ],
  },
  {
    id: 'ev-beach-cleanup',
    title: 'Mega Beach Cleanup Drive — Dadar Chowpatty Beach',
    category: 'Sustainability',
    status: 'Completed',
    date: '26 Sep 2026',
    time: '07:30 AM – 10:30 AM',
    venue: 'Dadar Chowpatty Beach (Shivaji Park), Mumbai',
    creditHours: 8,
    seatsTotal: 90,
    seatsRegistered: 90,
    projectCode: 'DLLE-EEP-2026',
    coordinator: 'Dr. Mrunalini Shringare · DLLE, NSS, Green Club & Departments (with M.D. Foundation)',
    image: '/assets/aistudio/image__9__551ac70c.png',
    galleryImages: [
      '/assets/aistudio/image__9__551ac70c.png',
      '/assets/aistudio/image__8__6ca7791a.png',
      '/assets/aistudio/image__10__3c3294d2.png',
    ],
    figureLabel: '“Every Helping Hand Counts: Together for a Cleaner Coast” — Dadar Chowpatty',
    summary:
      'On 26th September 2026 at 7:30 a.m., the DLLE Unit of K.P.B. Hinduja College of Commerce—alongside NSS, Green Club, and the BCOM, BAF, BFM, and BMM departments in collaboration with M.D. Foundation—participated in a Mega Beach Cleanup Drive at Dadar Chowpatty Beach. Under the theme “Every Helping Hand Counts: Together for a Cleaner Coast,” students collected coastal waste while learning about responsible waste management and marine pollution.',
    highlights: [
      'Joint college mobilization by DLLE, NSS, Green Club, and BCOM, BAF, BFM & BMM departments in collaboration with M.D. Foundation.',
      'Theme: “Every Helping Hand Counts: Together for a Cleaner Coast” — active shoreline waste collection and coastal ecosystem awareness.',
      'Fostered teamwork, environmental awareness, and social responsibility, earning public appreciation for Hinduja College volunteers.',
    ],
  },
  {
    id: 'ev-lets-connect',
    title: '“Let’s Connect” — Interactive Peer-Engagement Session',
    category: 'Workshop',
    status: 'Completed',
    date: '08 Sep 2026',
    time: '12:00 PM – 02:00 PM',
    venue: 'K.P.B. Hinduja College of Commerce, Worli, Mumbai',
    creditHours: 4,
    seatsTotal: 80,
    seatsRegistered: 80,
    projectCode: 'DLLE-CON-26',
    coordinator: 'DLLE Faculty Committee & Student Council',
    image: '/assets/aistudio/image__7__36d61945.png',
    galleryImages: [
      '/assets/aistudio/image__7__36d61945.png',
      '/assets/aistudio/image__5__8564e745.png',
      '/assets/aistudio/image__6__ee4924bc.png',
    ],
    figureLabel: '“Let’s Connect” — Team Activities, Communication & Peer Bonding',
    summary:
      'On 8th September 2026 at 12:00 PM, the DLLE Unit of K.P.B. Hinduja College of Commerce organized an interactive peer-engagement session titled “Let’s Connect” to foster a welcoming environment outside the classroom. Dressed in formal or semi-formal attire, students participated enthusiastically in team-based games, exciting challenges, and group activities designed to encourage confident self-expression.',
    highlights: [
      'Students dressed in formal and semi-formal attire engaged in energetic team-based games, challenges, and interactive group activities.',
      'Encouraged confident self-expression and built meaningful peer connections in a welcoming environment beyond the classroom.',
      'Strengthened volunteers’ interpersonal, communication, and teamwork skills under the guidance of College Leadership and the DLLE Faculty Committee.',
    ],
  },
  {
    id: 'ev-rakshabandhan-blind-school',
    title: 'Raksha Bandhan at Smt. Kamla Mehta School for the Blind, Dadar',
    category: 'Community',
    status: 'Completed',
    date: '27 Aug 2026',
    time: '10:00 AM – 01:00 PM',
    venue: 'Smt. Kamla Mehta School for the Blind, Dadar, Mumbai',
    creditHours: 3,
    seatsTotal: 30,
    seatsRegistered: 30,
    projectCode: 'DLLE-COM-112',
    coordinator: 'Dr. Mrunalini Shringare (in association with Samarth Siddhi Sevabhavi Nyas)',
    image: '/assets/aistudio/IMG_20260827_111121_56e31b6e.jpg',
    galleryImages: [
      '/assets/aistudio/IMG_20260827_111121_56e31b6e.jpg',
      '/assets/aistudio/IMG_8300_d6e39353.jpg',
      '/assets/aistudio/IMG_20260827_115912_4f668e35.jpg',
      '/assets/aistudio/20260827_110550AMByGPSMapCamera_4880a517.jpg',
    ],
    figureLabel: 'Raksha Bandhan Outreach — Smt. Kamla Mehta School for the Blind, Dadar',
    summary:
      'On 27th August 2026, 30 volunteers from K.P.B. Hinduja College’s DLLE Unit, in association with Samarth Siddhi Sevabhavi Nyas, celebrated Raksha Bandhan at Smt. Kamla Mehta School for the Blind, Dadar. Guided by Dr. Mrunalini Shringare, the programme featured an orchestra performance by the blind school students, followed by volunteers tying Rakhis and distributing sweets and gifts.',
    highlights: [
      '30 DLLE volunteers collaborated with Samarth Siddhi Sevabhavi Nyas at Smt. Kamla Mehta School for the Blind, Dadar, under the guidance of Dr. Mrunalini Shringare.',
      'Featured an orchestra performance by the blind school students, followed by volunteers tying Rakhis and distributing sweets and gifts.',
      'Earned participating volunteers 3 hours of extension service work while fostering empathy, inclusivity, and community solidarity.',
    ],
  },
  {
    id: 'ev-rakshabandhan',
    title: 'Rakshabandhan Celebration with Mumbai Police Officers',
    category: 'Community',
    status: 'Completed',
    date: 'Aug 2026',
    time: '11:00 AM – 01:00 PM',
    venue: 'N. M. Joshi Marg Police Station, Mumbai',
    creditHours: 4,
    seatsTotal: 30,
    seatsRegistered: 30,
    projectCode: 'DLLE-COM-109',
    coordinator: 'Dr. Mrunalini Shringare (Co-Convener, DLLE) & Student Volunteers',
    image: '/src/assets/images/activity_rakshabandhan.jpg',
    galleryImages: [
      '/src/assets/images/activity_rakshabandhan.jpg',
      '/assets/aistudio/image__1__422c14e3.png',
      '/assets/aistudio/image__2__fb3cf51c.png',
      '/assets/aistudio/image__3__d52aac41.png',
    ],
    figureLabel: 'Gratitude & Community Bonding — N. M. Joshi Marg Police Station',
    summary:
      'Heartfelt Rakshabandhan visit by K.P.B. Hinduja College DLLE faculty coordinator Dr. Mrunalini Shringare and student volunteers to N. M. Joshi Marg Police Station, honouring Mumbai Police officers for their round-the-clock dedication to citizen safety.',
    highlights: [
      'Faculty and student volunteers applied tilak, tied rakhis, and shared sweets with on-duty officers at N. M. Joshi Marg Police Station.',
      'Reinforced mutual respect, gratitude, and civic partnership between youth and frontline law enforcement.',
      'Recognized under Community-Level social commitment initiatives.',
    ],
  },
  {
    id: 'ev-annabhau-sathe',
    title: 'National Workshop on Translating Anna Bhau Sathe (University of Mumbai)',
    category: 'Workshop',
    status: 'Completed',
    date: '24 Aug 2026',
    time: '10:00 AM – 03:30 PM',
    venue: 'University of Mumbai (DLLE & Anna Bhau Sathe Adhyasan Kendra)',
    creditHours: 6,
    seatsTotal: 60,
    seatsRegistered: 60,
    projectCode: 'DLLE-SEM-104',
    coordinator: 'Dr. Mrunalini Shringare & Dr. Kailas Kagade, DLLE Unit',
    image: '/assets/aistudio/img1anbhsa_09daab27.jpg',
    galleryImages: [
      '/assets/aistudio/img1anbhsa_09daab27.jpg',
      '/assets/aistudio/img2anbhsa_00e1770d.jpg',
    ],
    figureLabel: 'National Workshop: "Translating Anna Bhau Sathe: Linguistic, Cultural and Practical Challenges"',
    summary:
      'On August 24, 2026, students from K.P.B. Hinduja College of Commerce attended a national workshop organized by the DLLE, University of Mumbai, focusing on the translation of Anna Bhau Sathe’s literary works. The sessions emphasized the challenges of preserving cultural context, emotion, and meaning while translating regional literature for wider audiences.',
    highlights: [
      'National workshop organized by DLLE, University of Mumbai in collaboration with Sahityaratna Anna Bhau Sathe Adhyasan Kendra & ARTI.',
      'Explored linguistic, cultural, and practical challenges in preserving emotion, cultural context, and meaning while translating regional literature.',
      'Deepened participants’ academic exposure to language diversity, cultural representation, and literary expression.',
    ],
  },
  {
    id: 'ev-walkathon',
    title: 'Maha Walkathon 2026 – Walk for Water (Worli Seaface)',
    category: 'Sustainability',
    status: 'Completed',
    date: '21 Aug 2026',
    time: '06:30 AM – 09:30 AM',
    venue: 'Worli Seaface Promenade, Mumbai',
    creditHours: 6,
    seatsTotal: 75,
    seatsRegistered: 75,
    projectCode: 'DLLE-WALK-26',
    coordinator: 'Dr. Mrunalini Shringare (Co-Convener, DLLE) & Student Council',
    image: '/assets/aistudio/imgwlk_6bc1dc20.jpg',
    galleryImages: [
      '/assets/aistudio/imgwlk_6bc1dc20.jpg',
      '/assets/aistudio/imgwlk3_42d7ef3d.jpg',
      '/assets/aistudio/imgwlk2_f69e15b5.jpg',
    ],
    figureLabel: 'State-Level Maha Walkathon 2026 – Walk for Water (Government of Maharashtra)',
    summary:
      'On 21st August 2026, the DLLE Unit of K.P.B. Hinduja College of Commerce participated in the state-level "Maha Walkathon 2026 – Walk for Water" at Worli Seaface, organised by the Government of Maharashtra to mark Water Conservation Day. Guided by Dr. Mrunalini Shringare, student volunteers marched along the promenade with banners and slogans to spread awareness on water preservation and groundwater recharge.',
    highlights: [
      'Participated in the Government of Maharashtra state-level "Maha Walkathon 2026 – Walk for Water" on Water Conservation Day at Worli Seaface.',
      'Guided by Dr. Mrunalini Shringare, volunteers marched with the official K.P.B. Hinduja College DLLE banner and awareness slogans on water preservation and groundwater recharge.',
      'Fostered civic consciousness, teamwork, and environmental leadership across the participating student contingent.',
    ],
  },
  {
    id: 'ev-independence-posters',
    title: 'Independence Day Poster Making & Slogan Competition',
    category: 'Workshop',
    status: 'Completed',
    date: 'Aug 2026',
    time: '10:30 AM – 01:00 PM',
    venue: 'K.P.B. Hinduja College Classroom Wing',
    creditHours: 4,
    seatsTotal: 50,
    seatsRegistered: 50,
    projectCode: 'DLLE-CLG-105',
    coordinator: 'Mr. Sarthak Sharma (SYBFM) & Mr. Rishi Chaudhri (SYBLSCM)',
    image: '/src/assets/images/activity_independence_day_posters.jpg',
    figureLabel: 'College-Level Creative Advocacy Competition',
    summary:
      'Campus-level patriotic poster making and slogan writing competition encouraging students to express civic values, freedom, and social harmony through visual art.',
    highlights: [
      'Original hand-drawn posters and civic slogans created by FY, SY, and TY volunteers.',
      'Prepared participants for Inter-Collegiate Poster Making standards.',
      'Credited under College-Level Program hours.',
    ],
  },
  {
    id: 'ev-vande-mataram',
    title: 'University of Mumbai Mass Singing — Vande Mataram',
    category: 'Community',
    status: 'Completed',
    date: 'Aug 2026',
    time: '08:30 AM – 11:30 AM',
    venue: 'University of Mumbai Ground',
    creditHours: 4,
    seatsTotal: 65,
    seatsRegistered: 65,
    projectCode: 'DLLE-CUL-110',
    coordinator: 'Dr. Mrunalini Shringare & Student Managers',
    image: '/src/assets/images/activity_mass_singing_vande_mataram.jpg',
    figureLabel: 'राष्ट्रीय गीत वंदे मातरम् सामूहिक गायन कार्यक्रम',
    summary:
      'Collective rendition of the National Song "Vande Mataram" organized under University of Mumbai DLLE, bringing Hinduja College faculty and student volunteers together in civic solidarity.',
    highlights: [
      'Joined hundreds of University of Mumbai volunteers for the synchronized patriotic singing event.',
      'Strengthened inter-collegiate camaraderie and institutional pride.',
      'Logged under College & University cultural extension hours.',
    ],
  },
  {
    id: 'ev-first-term-training',
    title: 'First-Term DLLE Training Programme — Chief Guest Mr. Arvind Paranjpye',
    category: 'Workshop',
    status: 'Completed',
    date: '13 Aug 2026',
    time: '11:00 AM – 01:30 PM',
    venue: 'Room No. 18, K.P.B. Hinduja College of Commerce',
    creditHours: 10,
    seatsTotal: 120,
    seatsRegistered: 120,
    projectCode: 'DLLE-TRG-100',
    coordinator: 'Dr. Kailas Kagade & Dr. Mrunalini Shringare',
    image: '/assets/aistudio/img2fttp_7a4e9dfd.jpg',
    galleryImages: [
      '/assets/aistudio/img2fttp_7a4e9dfd.jpg',
      '/assets/aistudio/img4fttp_8c074ffa.jpg',
      '/assets/aistudio/img3fttp_aea51633.jpg',
      '/assets/aistudio/img1fttp_94717642.jpg',
    ],
    figureLabel:
      'First-Term Training Programme (Room No. 18) — Chief Guest Mr. Arvind Paranjpye & Official SM/DSM Announcement',
    summary:
      'On 13th August 2026, the DLLE Unit of K.P.B. Hinduja College of Commerce conducted its First-Term Training Programme in Room No. 18 to orient volunteers on extension activities and social responsibility. Chief Guest Mr. Arvind Paranjpye, Director of Nehru Planetarium, delivered a motivating session, during which the Student Managers (SM) and Deputy Student Managers (DSM) were officially announced.',
    highlights: [
      'Motivating keynote session by Chief Guest Mr. Arvind Paranjpye, Director of Nehru Planetarium, felicitated by Vice-Principal Prof. (Dr.) Chandrakala Joshi.',
      'Official announcement and badge induction of the 2026–27 DLLE Student Managers (SM) and Deputy Student Managers (DSM).',
      'Oriented volunteers on University of Mumbai extension tracks, teamwork, leadership, and the mandatory 10-hour training allocation.',
    ],
  },
  {
    id: 'ev-drug-free-mumbai',
    title: 'Drug-Free Mumbai Youth Awareness Event at NSCI Dome',
    category: 'Community',
    status: 'Completed',
    date: '30 Jul 2026',
    time: '09:30 AM – 01:00 PM',
    venue: 'NSCI New Sports Annex / National Science Dome, Worli, Mumbai',
    creditHours: 6,
    seatsTotal: 85,
    seatsRegistered: 85,
    projectCode: 'DLLE-PEC-101',
    coordinator: 'Mr. Harsh Kumar Saini (SYBBA) & Ms. Krupa Gharat (SYBAF)',
    image: '/src/assets/images/activity_drug_free_mumbai.jpg',
    figureLabel: 'No To Drugs Today, Brighter Future Forever — Worli',
    summary:
      'Large-scale University of Mumbai DLLE youth mobilization at NSCI Dome, Worli pledging "No To Drugs Today, Brighter Future Forever" with strong participation from Hinduja College volunteers.',
    highlights: [
      'Represented K.P.B. Hinduja College DLLE alongside University of Mumbai extension units.',
      'Focused on youth health awareness, peer support, and substance-free campus culture.',
      'Documented with GPS-verified field attendance for Community-Level Program credits.',
    ],
  },
  {
    id: 'ev-guru-purnima',
    title: 'Guru Purnima Celebration — Tulsi Felicitation & Faculty Gratitude Drive',
    category: 'Community',
    status: 'Completed',
    date: 'Jul 2026',
    time: '10:30 AM – 01:30 PM',
    venue: 'Principal’s Office & Faculty Wings, K.P.B. Hinduja College of Commerce',
    creditHours: 4,
    seatsTotal: 40,
    seatsRegistered: 35,
    projectCode: 'DLLE-GURU-26',
    coordinator: 'Dr. Kailas Kagade, Dr. Mrunalini Shringare & DLLE Student Council',
    image: '/assets/aistudio/img2gp_350523cd.jpg',
    galleryImages: [
      '/assets/aistudio/img2gp_350523cd.jpg',
      '/assets/aistudio/image_5196e710.png',
    ],
    figureLabel:
      'Guru Purnima Felicitation — Presenting Tulsi Plants & Greeting Cards to Principal, Vice-Principal & Faculty',
    summary:
      'The DLLE Unit of K.P.B. Hinduja College of Commerce celebrated Guru Purnima by presenting Tulsi plants and greeting cards to Principal Prof. (Dr.) Navin M. Punjabi and Vice-Principal Prof. (Dr.) Chandrakala Joshi. Volunteers also distributed greeting cards to all Degree and SFC faculty members as well as non-teaching staff to express their heartfelt gratitude.',
    highlights: [
      'Presented eco-friendly Tulsi plants and greeting cards to Principal Prof. (Dr.) Navin M. Punjabi and Vice-Principal Prof. (Dr.) Chandrakala Joshi.',
      'Distributed handcrafted greeting cards across all Degree, Self-Finance (SFC) faculty members, and non-teaching staff.',
      'Promoted respect, environmental awareness, and a stronger bond between students and the college community.',
    ],
  },
];

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ach-00',
    year: '2026–27',
    award: 'Press Recognition — 1,000+ kg Waste Cleared at Shivaji Park Beach',
    event: 'Aapla Mahanagar Newspaper · Post-Ganesh Visarjan Cleanup with Change In Us (CIU)',
    recipient: 'DLLE Unit, K.P.B. Hinduja College of Commerce (Autonomous)',
    category: 'Environmental Stewardship & Media',
    citation:
      'Featured in Aapla Mahanagar ("हिंदुजाच्या विद्यार्थ्यांकडून किनाऱ्यांची साफसफाई") for mobilizing student volunteers to remove over 1,000 kg of coastal waste and protect Mumbai’s shoreline.',
  },
  {
    id: 'ach-02',
    year: '2025–26',
    award: 'Institutional Excellence — NAAC Re-Accredited "A+" Grade (CGPA 3.59)',
    event: 'K.P.B. Hinduja College of Commerce (Autonomous)',
    recipient: 'DLLE Extension Unit under Principal Prof. (Dr.) Navin M. Punjabi',
    category: 'Institutional Distinction',
    citation:
      'Extension work, social outreach, and student leadership recognized as pillars of holistic undergraduate education at the Autonomous institution.',
  },
  {
    id: 'ach-03',
    year: '2024–25',
    award: 'Best Extension Work Unit Commendation',
    event: 'DLLE Annual Review, University of Mumbai',
    recipient: 'DLLE Unit, K.P.B. Hinduja College of Commerce',
    category: 'Institutional Excellence',
    citation:
      'Awarded for high-integrity Extension Work Project Reports across Vocational Career, Community-Oriented, and Environment Education tracks.',
  },
  {
    id: 'ach-05',
    year: '2023–24',
    award: 'Certificate of Civic Appreciation — Coastal Cleanliness',
    event: 'South Mumbai Municipal & Waterfront Civic Drives',
    recipient: 'Hinduja DLLE Environmental Volunteers',
    category: 'Civic Service',
    citation:
      'Acknowledged for sustained coastal clean-up, dry-waste segregation, and public awareness drives across South Mumbai.',
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-sttp-07',
    figureNo: 'Fig. 43',
    title: 'Second Term Training Programme — K.P.B. Hinduja College DLLE Unit',
    albumName: 'Second Term Training Programme — 79 Colleges (10 Dec 2026)',
    category: 'Campus',
    date: '10 Dec 2026',
    location: '4th Floor Auditorium, Worli Campus, Mumbai',
    caption:
      'K.P.B. Hinduja College DLLE Student Council and volunteers alongside Director DLLE Dr. B.N. Gaikwad, Dr. Kailas Kagade, and Dr. Mrunalini Shringare at the Second Term Training Programme attended by 79 affiliated colleges.',
    image: '/assets/aistudio/20261210_113615AMByGPSMapCamera_d9563d6d.jpg',
    aspect: 'wide',
  },
  {
    id: 'gal-sttp-04',
    figureNo: 'Fig. 44',
    title: 'University of Mumbai Officials & College Leadership at Principal’s Office',
    albumName: 'Second Term Training Programme — 79 Colleges (10 Dec 2026)',
    category: 'Campus',
    date: '10 Dec 2026',
    location: 'Principal’s Office, K.P.B. Hinduja College, Worli Campus',
    caption:
      'Principal Prof. (Dr.) Navin M. Punjabi, Director DLLE Dr. B.N. Gaikwad, Dr. Mrunalini Shringare, and University of Mumbai DLLE dignitaries convening prior to the inter-collegiate training session.',
    image: '/assets/aistudio/IMG_2266_20734742.jpg',
    aspect: 'wide',
  },
  {
    id: 'gal-sttp-01',
    figureNo: 'Fig. 45',
    title: 'Second Term Training Programme — Dignitaries & Student Managers on Stage',
    albumName: 'Second Term Training Programme — 79 Colleges (10 Dec 2026)',
    category: 'Campus',
    date: '10 Dec 2026',
    location: 'K.P.B. Hinduja College of Commerce, Worli Campus',
    caption:
      'Official group photograph featuring Principal Prof. (Dr.) Navin M. Punjabi, University of Mumbai DLLE Director Dr. B.N. Gaikwad, university & college dignitaries, faculty coordinators, and Hinduja DLLE Student Managers during the Second Term Training Programme attended by 79 affiliated colleges.',
    image: '/assets/aistudio/IMG_2314_c0cee19d.jpg',
    aspect: 'wide',
  },
  {
    id: 'gal-sttp-02',
    figureNo: 'Fig. 46',
    title: 'Felicitation of Dr. B.N. Gaikwad, Director DLLE, University of Mumbai',
    albumName: 'Second Term Training Programme — 79 Colleges (10 Dec 2026)',
    category: 'Campus',
    date: '10 Dec 2026',
    location: '4th Floor Auditorium, Worli Campus, Mumbai',
    caption:
      'Principal Prof. (Dr.) Navin M. Punjabi felicitating Dr. B.N. Gaikwad, Director of DLLE, University of Mumbai, with a traditional shawl and sapling on the dais.',
    image: '/assets/aistudio/IMG_2303_15c1ea42.JPG',
    aspect: 'standard',
  },
  {
    id: 'gal-sttp-03',
    figureNo: 'Fig. 47',
    title: 'Keynote Address on Second-Term Extension Projects & Udaan Preparations',
    albumName: 'Second Term Training Programme — 79 Colleges (10 Dec 2026)',
    category: 'Campus',
    date: '10 Dec 2026',
    location: '4th Floor Auditorium, K.P.B. Hinduja College, Worli',
    caption:
      'University official addressing teachers and student managers from 79 affiliated colleges on second-term projects, fieldwork documentation, community outreach, and preparations for the upcoming Udaan Festival.',
    image: '/assets/aistudio/20261210_100256AMByGPSMapCamera_c845b66e.jpg',
    aspect: 'standard',
  },
  {
    id: 'gal-sttp-05',
    figureNo: 'Fig. 48',
    title: 'Inter-Collegiate Student Delegates in Training Hall Session',
    albumName: 'Second Term Training Programme — 79 Colleges (10 Dec 2026)',
    category: 'Campus',
    date: '10 Dec 2026',
    location: 'K.P.B. Hinduja College of Commerce, Worli Campus',
    caption:
      'Participating students and extension coordinators from affiliated colleges engaging in collaborative discussions on second-term fieldwork documentation and leadership.',
    image: '/assets/aistudio/IMG_2246_c9fd7a37.jpg',
    aspect: 'wide',
  },
  {
    id: 'gal-sttp-06',
    figureNo: 'Fig. 49',
    title: 'Hinduja DLLE Student Council & Volunteers with Director DLLE',
    albumName: 'Second Term Training Programme — 79 Colleges (10 Dec 2026)',
    category: 'Campus',
    date: '10 Dec 2026',
    location: '4th Floor Auditorium, K.P.B. Hinduja College, Worli',
    caption:
      'Student Managers, Deputy Student Managers, and DLLE volunteers who efficiently coordinated the 79-college programme posing with Director DLLE Dr. B.N. Gaikwad and faculty coordinators.',
    image: '/assets/aistudio/IMG_2375_2122a9ea.jpg',
    aspect: 'standard',
  },
  {
    id: 'gal-pustak-01',
    figureNo: 'Fig. 01',
    title: 'Mumbai Pustak Mahotsav — Hinduja DLLE Contingent',
    albumName: 'Mumbai Pustak Mahotsav — Kalina Campus',
    category: 'Campus',
    date: '24 Nov 2026',
    location: 'University of Mumbai, Kalina Campus',
    caption:
      'K.P.B. Hinduja College DLLE student volunteers and faculty coordinators posing with the unit banner at the Mumbai Pustak Mahotsav exhibition.',
    image: '/assets/aistudio/IMG-20261124-WA0177_3d6dfd65.jpg',
    aspect: 'wide',
  },
  {
    id: 'gal-pustak-02',
    figureNo: 'Fig. 02',
    title: 'Faculty Coordinators & Volunteers at Vidyanagari Pavilions',
    albumName: 'Mumbai Pustak Mahotsav — Kalina Campus',
    category: 'Campus',
    date: '24 Nov 2026',
    location: 'Vidyanagari, Kalina Campus, Mumbai',
    caption:
      'DLLE faculty coordinators including Dr. Mrunalini Shringare with student volunteers exploring book stalls, publishers, and cultural exhibits.',
    image: '/assets/aistudio/IMG-20261124-WA0185_2d22e9a4.jpg',
    aspect: 'standard',
  },
  {
    id: 'gal-pustak-03',
    figureNo: 'Fig. 03',
    title: 'Book Exhibition & Library Reading Group — Hinduja DLLE',
    albumName: 'Mumbai Pustak Mahotsav — Kalina Campus',
    category: 'Campus',
    date: '24 Nov 2026',
    location: 'K.P.B. Hinduja College Library & Kalina Campus',
    caption:
      'DLLE Convener Dr. Kailas Kagade, faculty coordinator, and student volunteers celebrating reading habits and lifelong learning.',
    image: '/assets/aistudio/20261123_114247_21f7af31.jpg',
    aspect: 'wide',
  },
  {
    id: 'gal-pustak-04',
    figureNo: 'Fig. 04',
    title: 'Student Volunteers Engaged in Literary Reading & Reflection',
    albumName: 'Mumbai Pustak Mahotsav — Kalina Campus',
    category: 'Campus',
    date: '24 Nov 2026',
    location: 'K.P.B. Hinduja College Library',
    caption:
      'Volunteers participating in focused reading, writing, and literary reflection sessions cultivating lifelong reading habits.',
    image: '/assets/aistudio/20261123_110942_f967948f.jpg',
    aspect: 'standard',
  },
  {
    id: 'gal-portal-01',
    figureNo: 'Fig. 05',
    title: 'DLLE Attendance Portal Presentation to Director of DLLE, University of Mumbai',
    albumName: 'DLLE Attendance Portal — V.V. Bhavan Presentation',
    category: 'Awards',
    date: '04 Nov 2026',
    location: 'DLLE Office, V.V. Bhavan, University of Mumbai',
    caption:
      'Student Manager Mr. Viresh Varma and Dr. Mrunalini Shringare presenting K.P.B. Hinduja College’s automated 120-hour (Ordinance 0.229.A) & QR-verified DLLE Attendance Portal for 400+ volunteers to the Director of DLLE at V.V. Bhavan.',
    image: '/assets/aistudio/image__14__17f663a0.png',
    aspect: 'wide',
  },
  {
    id: 'gal-06',
    figureNo: 'Fig. 06',
    title: 'Community Children’s Teaching Activity',
    albumName: 'Community Outreach & Social Care',
    category: 'Outreach',
    date: 'Oct 2026',
    location: 'South Mumbai Community Centre',
    caption:
      'Student volunteers conducting interactive learning and foundational teaching sessions with neighbourhood children.',
    image: '/src/assets/images/activity_teaching_outreach.jpg',
    aspect: 'wide',
  },
  {
    id: 'gal-13',
    figureNo: 'Fig. 07',
    title: 'Career Project (CP) — Company Secretary Chart Showcase',
    albumName: 'Career Project Exhibition Charts',
    category: 'Entrepreneurship',
    date: 'Oct 2026',
    location: 'K.P.B. Hinduja College',
    caption:
      'Hand-crafted Career Project exhibition chart detailing qualifications, scope, and career pathways in Company Secretaryship.',
    image: '/src/assets/images/activity_career_charts_cs.jpg',
    aspect: 'standard',
  },
  {
    id: 'gal-14',
    figureNo: 'Fig. 08',
    title: 'Career Project (CP) — HR Talent Acquisition Research Chart',
    albumName: 'Career Project Exhibition Charts',
    category: 'Entrepreneurship',
    date: 'Oct 2026',
    location: 'K.P.B. Hinduja College',
    caption:
      'Student-designed Career Guidance Club chart mapping roles, salary benchmarks, and professional interview insights in HR Talent Acquisition.',
    image: '/src/assets/images/activity_career_charts_hr.jpg',
    aspect: 'standard',
  },
  {
    id: 'gal-bhajan-01',
    figureNo: 'Fig. 09',
    title: 'University of Mumbai Bhajan Sandhya — Stage Contingent',
    albumName: 'Bhajan Sandhya — Gateway of India',
    category: 'Outreach',
    date: '02 Oct 2026',
    location: 'Gateway of India, Mumbai',
    caption:
      'K.P.B. Hinduja College DLLE volunteers with Dr. Mrunalini Shringare at the University of Mumbai annual Bhajan Sandhya commemorating Mahatma Gandhi and Lal Bahadur Shastri.',
    image: '/assets/aistudio/IMG-20261002-WA0024_dc1343a1.jpg',
    aspect: 'wide',
  },
  {
    id: 'gal-bhajan-02',
    figureNo: 'Fig. 10',
    title: 'Gandhi & Shastri Jayanti — Gateway of India Plaza',
    albumName: 'Bhajan Sandhya — Gateway of India',
    category: 'Outreach',
    date: '02 Oct 2026',
    location: 'Gateway of India, Mumbai',
    caption:
      'Hinduja College DLLE contingent holding the unit banner in front of the Gateway of India after taking the Swachhata and Non-Violence Pledge (10 hours DLLE extension credit).',
    image: '/assets/aistudio/GMC02102026_155332__1__d69dd081.jpg',
    aspect: 'standard',
  },
  {
    id: 'gal-alm-01',
    figureNo: 'Fig. 11',
    title: 'DLLE Alumni Reunion in Front of the Official Unit Banner',
    albumName: 'Annual Alumni Meet — DLLE Mentorship',
    category: 'Campus',
    date: '02 Oct 2026',
    location: 'K.P.B. Hinduja College of Commerce, Worli',
    caption:
      'Past DLLE batches returning to K.P.B. Hinduja College of Commerce for the Annual Alumni Meet on 2nd October 2026, celebrating institutional pride and lifelong mentorship.',
    image: '/assets/aistudio/image__12__f81e1e55.png',
    aspect: 'wide',
  },
  {
    id: 'gal-alm-02',
    figureNo: 'Fig. 12',
    title: 'Alumni & Current Student Leaders — Interactive Mentorship Session',
    albumName: 'Annual Alumni Meet — DLLE Mentorship',
    category: 'Campus',
    date: '02 Oct 2026',
    location: 'K.P.B. Hinduja College of Commerce, Worli',
    caption:
      'DLLE alumni alongside current Student Managers and Deputy Student Managers after mentoring sessions on career readiness, teamwork, event execution, and professional networking (5 hours DLLE credit).',
    image: '/assets/aistudio/image__13__ea939bd8.png',
    aspect: 'wide',
  },
  {
    id: 'gal-nsdc-01',
    figureNo: 'Fig. 13',
    title: 'Skill India & NSDC Certificate Course — DLLE, V.V. Bhavan',
    albumName: 'Skill India & NSDC Certificate Course',
    category: 'Campus',
    date: '29 Sep 2026',
    location: 'E-Learning Classroom, DLLE, V.V. Bhavan, Churchgate',
    caption:
      'Participants and resource faculty at DLLE, University of Mumbai (V.V. Bhavan, Churchgate) during Day 2 of the Free National-Level Certificate Course (Skill India & NSDC).',
    image: '/assets/aistudio/IMG_20260929_120259_bdf9a402.jpg',
    aspect: 'standard',
  },
  {
    id: 'gal-nsdc-02',
    figureNo: 'Fig. 14',
    title: 'E-Learning Classroom Cohort — Career Readiness & Teamwork',
    albumName: 'Skill India & NSDC Certificate Course',
    category: 'Campus',
    date: '29 Sep 2026',
    location: 'E-Learning Classroom, DLLE, V.V. Bhavan, Churchgate',
    caption:
      'Student participants gathered in the E-Learning Classroom at Churchgate for practical exercises in communication, teamwork, and workplace adaptability.',
    image: '/assets/aistudio/image__11__25742bc5.png',
    aspect: 'wide',
  },
  {
    id: 'gal-nsdc-03',
    figureNo: 'Fig. 15',
    title: 'Interactive Trainer Session — Dual & Skill India E-Certification',
    albumName: 'Skill India & NSDC Certificate Course',
    category: 'Campus',
    date: '29 Sep 2026',
    location: 'E-Learning Classroom, DLLE, V.V. Bhavan, Churchgate',
    caption:
      'Facilitator guiding participating students through career-readiness modules leading to dual attendance and Skill India e-certificates.',
    image: '/assets/aistudio/20260928_11044PMByGPSMapCamera_ed4d8549.jpg',
    aspect: 'standard',
  },
  {
    id: 'gal-bc-01',
    figureNo: 'Fig. 16',
    title: 'Mega Beach Cleanup Contingent — Dadar Chowpatty Beach',
    albumName: 'Mega Beach Cleanup Drive — Dadar Chowpatty',
    category: 'Sustainability',
    date: '26 Sep 2026',
    location: 'Dadar Chowpatty Beach, Mumbai',
    caption:
      'Dr. Mrunalini Shringare and K.P.B. Hinduja College DLLE volunteers holding the official unit banner beside collected waste bags at Dadar Chowpatty under the theme “Every Helping Hand Counts: Together for a Cleaner Coast”.',
    image: '/assets/aistudio/image__9__551ac70c.png',
    aspect: 'wide',
  },
  {
    id: 'gal-bc-02',
    figureNo: 'Fig. 17',
    title: 'Coastal Waste Collection Along the Shoreline',
    albumName: 'Mega Beach Cleanup Drive — Dadar Chowpatty',
    category: 'Sustainability',
    date: '26 Sep 2026',
    location: 'Dadar Chowpatty / Shivaji Park Beach, Mumbai',
    caption:
      'Volunteers from DLLE, NSS, Green Club, and BCOM, BAF, BFM & BMM departments collecting beach waste in collaboration with M.D. Foundation on 26th September 2026.',
    image: '/assets/aistudio/image__8__6ca7791a.png',
    aspect: 'standard',
  },
  {
    id: 'gal-bc-03',
    figureNo: 'Fig. 18',
    title: 'Public Recognition for Hinduja College Beach Cleanup Warriors',
    albumName: 'Mega Beach Cleanup Drive — Dadar Chowpatty',
    category: 'Sustainability',
    date: '26 Sep 2026',
    location: 'Dadar Chowpatty Beach, Mumbai',
    caption:
      'Community appreciation spotlighting K.P.B. Hinduja College student volunteers actively removing post-Visarjan waste to protect Mumbai’s coastal ecosystems.',
    image: '/assets/aistudio/image__10__3c3294d2.png',
    aspect: 'standard',
  },
  {
    id: 'gal-lc-01',
    figureNo: 'Fig. 19',
    title: '“Let’s Connect” — Live Interactive Peer-Engagement Session',
    albumName: '“Let’s Connect” — Peer-Engagement Session',
    category: 'Campus',
    date: '08 Sep 2026',
    location: 'K.P.B. Hinduja College of Commerce, Worli',
    caption:
      'Dr. Mrunalini Shringare facilitating team-based challenges and interactive activities with formally dressed students during the “Let’s Connect” session on 8th September 2026.',
    image: '/assets/aistudio/image__7__36d61945.png',
    aspect: 'wide',
  },
  {
    id: 'gal-lc-02',
    figureNo: 'Fig. 20',
    title: 'College Leadership & DLLE Conveners Addressing Students',
    albumName: '“Let’s Connect” — Peer-Engagement Session',
    category: 'Campus',
    date: '08 Sep 2026',
    location: 'K.P.B. Hinduja College of Commerce, Worli',
    caption:
      'Principal Prof. (Dr.) Navin Punjabi addressing DLLE volunteers alongside Vice-Principal Prof. (Dr.) Chandrakala Joshi, Convener Dr. Kailas Kagade, and Co-Convener Dr. Mrunalini Shringare.',
    image: '/assets/aistudio/image__5__8564e745.png',
    aspect: 'standard',
  },
  {
    id: 'gal-lc-03',
    figureNo: 'Fig. 21',
    title: 'DLLE Faculty Committee & Student Council — “Let’s Connect”',
    albumName: '“Let’s Connect” — Peer-Engagement Session',
    category: 'Campus',
    date: '08 Sep 2026',
    location: 'K.P.B. Hinduja College of Commerce, Worli',
    caption:
      'DLLE Faculty Committee members and formally dressed Student Council volunteers after the energetic session strengthening communication, interpersonal, and teamwork skills.',
    image: '/assets/aistudio/image__6__ee4924bc.png',
    aspect: 'standard',
  },
  {
    id: 'gal-rkbs-01',
    figureNo: 'Fig. 22',
    title: 'Raksha Bandhan Programme — Samarth Siddhi Sevabhavi Nyas & Hinduja DLLE',
    albumName: 'Raksha Bandhan — School for the Blind, Dadar',
    category: 'Outreach',
    date: '27 Aug 2026',
    location: 'Smt. Kamla Mehta School for the Blind, Dadar',
    caption:
      'Stage felicitation during the Raksha Bandhan celebration organised by K.P.B. Hinduja College DLLE in association with Samarth Siddhi Sevabhavi Nyas at Smt. Kamla Mehta School for the Blind, Dadar.',
    image: '/assets/aistudio/IMG_20260827_111121_56e31b6e.jpg',
    aspect: 'wide',
  },
  {
    id: 'gal-rkbs-02',
    figureNo: 'Fig. 23',
    title: 'Heartwarming Rakhi Tying with Blind School Students',
    albumName: 'Raksha Bandhan — School for the Blind, Dadar',
    category: 'Outreach',
    date: '27 Aug 2026',
    location: 'Smt. Kamla Mehta School for the Blind, Dadar',
    caption:
      'Students of Smt. Kamla Mehta School for the Blind tying sacred Rakhis to K.P.B. Hinduja College DLLE volunteers during the inclusive festive gathering.',
    image: '/assets/aistudio/IMG_8300_d6e39353.jpg',
    aspect: 'standard',
  },
  {
    id: 'gal-rkbs-03',
    figureNo: 'Fig. 24',
    title: 'Volunteers Celebrating & Distributing Sweets and Gifts',
    albumName: 'Raksha Bandhan — School for the Blind, Dadar',
    category: 'Outreach',
    date: '27 Aug 2026',
    location: 'Smt. Kamla Mehta School for the Blind, Dadar',
    caption:
      'DLLE volunteers tying Rakhis, applying tilak, and sharing sweets and gifts, fostering empathy, inclusivity, and community solidarity.',
    image: '/assets/aistudio/IMG_20260827_115912_4f668e35.jpg',
    aspect: 'wide',
  },
  {
    id: 'gal-rkbs-04',
    figureNo: 'Fig. 25',
    title: 'Orchestra Gathering & 30-Volunteer DLLE Contingent at Dadar',
    albumName: 'Raksha Bandhan — School for the Blind, Dadar',
    category: 'Outreach',
    date: '27 Aug 2026',
    location: 'Smt. Kamla Mehta School for the Blind, Dadar East',
    caption:
      'Students and 30 K.P.B. Hinduja College DLLE volunteers gathered in the school hall on 27th August 2026 for the blind school students’ orchestra performance and Raksha Bandhan celebration.',
    image: '/assets/aistudio/20260827_110550AMByGPSMapCamera_4880a517.jpg',
    aspect: 'wide',
  },
  {
    id: 'gal-raksha-01',
    figureNo: 'Fig. 26',
    title: 'DLLE Contingent at N. M. Joshi Marg Police Station',
    albumName: 'Rakshabandhan with Mumbai Police',
    category: 'Outreach',
    date: 'Aug 2026',
    location: 'N. M. Joshi Marg Police Station, Mumbai',
    caption:
      'Dr. Mrunalini Shringare and Hinduja College DLLE volunteers with officers at N. M. Joshi Marg Police Station celebrating Rakshabandhan in gratitude for their public service.',
    image: '/src/assets/images/activity_rakshabandhan.jpg',
    aspect: 'wide',
  },
  {
    id: 'gal-raksha-02',
    figureNo: 'Fig. 27',
    title: 'Tying Rakhi to On-Duty Police Officers',
    albumName: 'Rakshabandhan with Mumbai Police',
    category: 'Outreach',
    date: 'Aug 2026',
    location: 'N. M. Joshi Marg Police Station, Mumbai',
    caption:
      'Dr. Mrunalini Shringare tying a sacred Rakhi to a Mumbai Police officer during the DLLE gratitude visit.',
    image: '/assets/aistudio/image__1__422c14e3.png',
    aspect: 'standard',
  },
  {
    id: 'gal-raksha-03',
    figureNo: 'Fig. 28',
    title: 'Tilak & Festive Greetings by DLLE Volunteers',
    albumName: 'Rakshabandhan with Mumbai Police',
    category: 'Outreach',
    date: 'Aug 2026',
    location: 'N. M. Joshi Marg Police Station, Mumbai',
    caption:
      'Student volunteers applying tilak and offering sweets to Mumbai Police personnel as a token of respect and community solidarity.',
    image: '/assets/aistudio/image__2__fb3cf51c.png',
    aspect: 'standard',
  },
  {
    id: 'gal-raksha-04',
    figureNo: 'Fig. 29',
    title: 'Interaction with Senior Police Leadership',
    albumName: 'Rakshabandhan with Mumbai Police',
    category: 'Outreach',
    date: 'Aug 2026',
    location: 'N. M. Joshi Marg Police Station, Mumbai',
    caption:
      'Dr. Mrunalini Shringare exchanging Rakshabandhan greetings with the Senior Police Inspector at N. M. Joshi Marg Police Station.',
    image: '/assets/aistudio/image__3__d52aac41.png',
    aspect: 'standard',
  },
  {
    id: 'gal-abs-01',
    figureNo: 'Fig. 30',
    title: 'Hinduja DLLE Delegation — National Workshop on Anna Bhau Sathe',
    albumName: 'National Workshop — Translating Anna Bhau Sathe',
    category: 'Campus',
    date: '24 Aug 2026',
    location: 'University of Mumbai',
    caption:
      'K.P.B. Hinduja College of Commerce students with Dr. Mrunalini Shringare at the National Workshop on "Translating Anna Bhau Sathe: Linguistic, Cultural and Practical Challenges" organized by DLLE, University of Mumbai.',
    image: '/assets/aistudio/img1anbhsa_09daab27.jpg',
    aspect: 'wide',
  },
  {
    id: 'gal-abs-02',
    figureNo: 'Fig. 31',
    title: 'Dais Felicitation — National Literary Translation Workshop',
    albumName: 'National Workshop — Translating Anna Bhau Sathe',
    category: 'Campus',
    date: '24 Aug 2026',
    location: 'University of Mumbai',
    caption:
      'Felicitation on the dais during the University of Mumbai DLLE National Workshop exploring language diversity, cultural context, and literary expression in Anna Bhau Sathe’s works.',
    image: '/assets/aistudio/img2anbhsa_00e1770d.jpg',
    aspect: 'wide',
  },
  {
    id: 'gal-wlk-01',
    figureNo: 'Fig. 32',
    title: 'Maha Walkathon 2026 — DLLE Contingent with Banner',
    albumName: 'Maha Walkathon 2026 – Walk for Water',
    category: 'Sustainability',
    date: '21 Aug 2026',
    location: 'Worli Seaface, Mumbai',
    caption:
      'Dr. Mrunalini Shringare and K.P.B. Hinduja College DLLE volunteers with the official unit banner during the state-level "Maha Walkathon 2026 – Walk for Water" organised by the Government of Maharashtra.',
    image: '/assets/aistudio/imgwlk_6bc1dc20.jpg',
    aspect: 'wide',
  },
  {
    id: 'gal-wlk-02',
    figureNo: 'Fig. 33',
    title: 'Finish Line — Water Conservation Day March',
    albumName: 'Maha Walkathon 2026 – Walk for Water',
    category: 'Sustainability',
    date: '21 Aug 2026',
    location: 'Worli Seaface Finish Arch, Mumbai',
    caption:
      'Dr. Mrunalini Shringare with student volunteers at the Walk for Water finish line after marching to spread awareness on water preservation and groundwater recharge.',
    image: '/assets/aistudio/imgwlk3_42d7ef3d.jpg',
    aspect: 'wide',
  },
  {
    id: 'gal-wlk-03',
    figureNo: 'Fig. 34',
    title: 'Volunteers Along the Worli Seaface Promenade',
    albumName: 'Maha Walkathon 2026 – Walk for Water',
    category: 'Sustainability',
    date: '21 Aug 2026',
    location: 'Worli Seaface Promenade, Mumbai',
    caption:
      'Hinduja College DLLE volunteers in official Walk for Water bibs championing civic consciousness, teamwork, and environmental leadership along Worli Seaface.',
    image: '/assets/aistudio/imgwlk2_f69e15b5.jpg',
    aspect: 'standard',
  },
  {
    id: 'gal-fttp-01',
    figureNo: 'Fig. 35',
    title: 'First-Term Training Programme — Official SM & DSM Induction',
    albumName: 'First-Term Training Programme (13 Aug 2026)',
    category: 'Campus',
    date: '13 Aug 2026',
    location: 'Room No. 18, K.P.B. Hinduja College',
    caption:
      'Chief Guest Mr. Arvind Paranjpye (Director, Nehru Planetarium), Vice-Principal Prof. (Dr.) Chandrakala Joshi, DLLE Conveners, and the newly announced Student Managers & Deputy Student Managers.',
    image: '/assets/aistudio/img2fttp_7a4e9dfd.jpg',
    aspect: 'wide',
  },
  {
    id: 'gal-fttp-02',
    figureNo: 'Fig. 36',
    title: 'Volunteers Packed Room No. 18 for First-Term Orientation',
    albumName: 'First-Term Training Programme (13 Aug 2026)',
    category: 'Campus',
    date: '13 Aug 2026',
    location: 'Room No. 18, K.P.B. Hinduja College',
    caption:
      'Full-house attendance of DLLE student volunteers alongside Chief Guest Mr. Arvind Paranjpye, faculty coordinators, and student leaders.',
    image: '/assets/aistudio/img4fttp_8c074ffa.jpg',
    aspect: 'wide',
  },
  {
    id: 'gal-fttp-03',
    figureNo: 'Fig. 37',
    title: 'Felicitation of Chief Guest Mr. Arvind Paranjpye',
    albumName: 'First-Term Training Programme (13 Aug 2026)',
    category: 'Campus',
    date: '13 Aug 2026',
    location: 'Room No. 18, K.P.B. Hinduja College',
    caption:
      'Vice-Principal Prof. (Dr.) Chandrakala Joshi felicitating Chief Guest Mr. Arvind Paranjpye, Director of Nehru Planetarium.',
    image: '/assets/aistudio/img3fttp_aea51633.jpg',
    aspect: 'standard',
  },
  {
    id: 'gal-fttp-04',
    figureNo: 'Fig. 38',
    title: 'Newly Inducted Student Managers & Deputy Student Managers',
    albumName: 'First-Term Training Programme (13 Aug 2026)',
    category: 'Campus',
    date: '13 Aug 2026',
    location: 'Room No. 18, K.P.B. Hinduja College',
    caption:
      'Candid celebration with newly announced SM & DSM leaders proudly wearing their official University of Mumbai DLLE badges.',
    image: '/assets/aistudio/img1fttp_94717642.jpg',
    aspect: 'standard',
  },
  {
    id: 'gal-05',
    figureNo: 'Fig. 39',
    title: 'Mass Singing — Vande Mataram',
    albumName: 'Civic & Youth Campaigns 2026',
    category: 'Campus',
    date: 'Aug 2026',
    location: 'University of Mumbai Ground',
    caption:
      'Hinduja College DLLE contingent participating in the University of Mumbai collective Vande Mataram singing ceremony.',
    image: '/src/assets/images/activity_mass_singing_vande_mataram.jpg',
    aspect: 'wide',
  },
  {
    id: 'gal-03',
    figureNo: 'Fig. 40',
    title: 'Drug-Free Mumbai Event at NSCI Dome',
    albumName: 'Civic & Youth Campaigns 2026',
    category: 'Outreach',
    date: '30 Jul 2026',
    location: 'NSCI New Sports Annex, Worli',
    caption:
      'Hinduja College DLLE volunteers rallying at National Science Dome, Worli under the banner "No To Drugs Today, Brighter Future Forever!".',
    image: '/src/assets/images/activity_drug_free_mumbai.jpg',
    aspect: 'wide',
  },
  {
    id: 'gal-gp-01',
    figureNo: 'Fig. 41',
    title: 'Guru Purnima — Tulsi Plant Presentation with Principal & Vice-Principal',
    albumName: 'Guru Purnima Celebration 2026',
    category: 'Campus',
    date: 'Jul 2026',
    location: 'Principal’s Office, K.P.B. Hinduja College',
    caption:
      'DLLE volunteers and faculty presenting Tulsi plants and greeting cards to Principal Prof. (Dr.) Navin M. Punjabi and Vice-Principal Prof. (Dr.) Chandrakala Joshi on Guru Purnima.',
    image: '/assets/aistudio/img2gp_350523cd.jpg',
    aspect: 'wide',
  },
  {
    id: 'gal-gp-02',
    figureNo: 'Fig. 42',
    title: 'Guru Purnima — Greeting Cards for Degree & SFC Faculty',
    albumName: 'Guru Purnima Celebration 2026',
    category: 'Campus',
    date: 'Jul 2026',
    location: 'Faculty Wing, K.P.B. Hinduja College',
    caption:
      'DLLE student volunteers expressing gratitude by presenting Guru Purnima greeting cards to Degree, SFC faculty, and non-teaching staff.',
    image: '/assets/aistudio/image_5196e710.png',
    aspect: 'standard',
  },
];

export const TEAM_MEMBERS: TeamMember[] = [
  // College Leadership & DLLE Conveners / Faculty
  {
    id: 'tm-principal',
    name: 'Prof. (Dr.) Navin M. Punjabi',
    initials: 'NP',
    role: 'Principal & Chief Patron',
    group: 'Leadership & Faculty',
    streamOrDept: 'K.P.B. Hinduja College of Commerce (Autonomous)',
    portfolio:
      'Chief institutional patron championing academic autonomy, civic values, and holistic student growth across K.P.B. Hinduja College.',
    officeHours: 'Principal’s Office · K.P.B. Hinduja College',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/principal_navin_punjabi.jpg',
  },
  {
    id: 'tm-vp',
    name: 'Prof. (Dr.) Chandrakala Joshi',
    initials: 'CJ',
    role: 'Vice-Principal',
    group: 'Leadership & Faculty',
    streamOrDept: 'K.P.B. Hinduja College of Commerce (Autonomous)',
    portfolio:
      'Guiding academic leadership and cross-department extension synergy to nurture socially responsible commerce graduates.',
    officeHours: 'Vice-Principal’s Office · K.P.B. Hinduja College',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/vp_chandrakala_joshi.jpg',
  },
  {
    id: 'tm-convener',
    name: 'Dr. Kailas Kagade',
    initials: 'KK',
    role: 'Convener — DLLE',
    group: 'Leadership & Faculty',
    streamOrDept: 'DLLE Unit Leadership',
    portfolio:
      'Official University of Mumbai DLLE liaison steering annual unit governance, extension standards, and certification excellence.',
    officeHours: 'DLLE Desk · Mon – Sat · 10:00 AM – 04:00 PM',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/convener_kailas_kagade.jpg',
  },
  {
    id: 'tm-coconvener',
    name: 'Dr. Mrunalini Shringare',
    initials: 'MS',
    role: 'Co-Convener — DLLE',
    group: 'Leadership & Faculty',
    streamOrDept: 'DLLE Unit Leadership',
    portfolio:
      'Mentoring flagship community drives, coastal sustainability missions, inter-collegiate training programmes, and student leadership.',
    officeHours: 'DLLE Desk · Mon – Sat · 10:00 AM – 04:00 PM',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/coconvener_mrunalini_shringare.jpg',
  },
  {
    id: 'tm-fac-1',
    name: 'Ms. Mithu Biswas',
    initials: 'MB',
    role: 'Faculty Member (Aided Section)',
    group: 'Leadership & Faculty',
    streamOrDept: 'Aided Section · DLLE Committee',
    portfolio:
      'Mentoring Aided-section extension teams in community literacy, social outreach planning, and annual project report evaluation.',
    officeHours: 'DLLE Faculty Consultation Hours',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/faculty_mithu_biswas.jpg',
  },
  {
    id: 'tm-fac-2',
    name: 'Dr. Jayashree Patil-Dake',
    initials: 'JP',
    role: 'Faculty Member (Aided Section)',
    group: 'Leadership & Faculty',
    streamOrDept: 'Aided Section · DLLE Committee',
    portfolio:
      'Guiding field survey methodology, research-oriented extension curricula, and academic quality reviews across Aided cohorts.',
    officeHours: 'DLLE Faculty Consultation Hours',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/faculty_jayashree_patil_dake.jpg',
  },
  {
    id: 'tm-fac-3',
    name: 'Dr. Rashmi Maurya',
    initials: 'RM',
    role: 'Faculty Member (Self Finance)',
    group: 'Leadership & Faculty',
    streamOrDept: 'Self Finance Section · DLLE Committee',
    portfolio:
      'Spearheading Self-Finance student participation across Career Projects, Industry Orientation placements, and skill workshops.',
    officeHours: 'DLLE Faculty Consultation Hours',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/faculty_rashmi_maurya.jpg',
  },
  {
    id: 'tm-fac-4',
    name: 'Dr. Shital Mody',
    initials: 'SM',
    role: 'Faculty Member (Self Finance)',
    group: 'Leadership & Faculty',
    streamOrDept: 'Self Finance Section · DLLE Committee',
    portfolio:
      'Advising Self-Finance cohorts on structured extension documentation, viva preparation, and University compliance audits.',
    officeHours: 'DLLE Faculty Consultation Hours',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/faculty_shital_mody.jpg',
  },

  // Student Managers (8)
  {
    id: 'tm-sm-1',
    name: 'Mr. Viresh Varma',
    initials: 'VV',
    role: 'Student Manager',
    group: 'Student Managers',
    streamOrDept: 'SYBLSCM',
    portfolio:
      'Orchestrating end-to-end unit operations, first-term volunteer onboarding, and seamless field execution across Mumbai drives.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/sm_viresh_varma.jpg',
  },
  {
    id: 'tm-sm-2',
    name: 'Ms. Rasika Devlu',
    initials: 'RD',
    role: 'Student Manager',
    group: 'Student Managers',
    streamOrDept: 'SYBCOM',
    portfolio:
      'Leading Career Project (CP) exhibition curation, volunteer cohort rosters, and academic record coordination.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/sm_rasika_devlu.jpg',
  },
  {
    id: 'tm-sm-3',
    name: 'Ms. Ritika Kanojiya',
    initials: 'RK',
    role: 'Student Manager',
    group: 'Student Managers',
    streamOrDept: 'SYBAF',
    portfolio:
      'Managing annual student registrations, verified attendance ledgers, and campus-wide awareness programmes.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/sm_ritika_kanojiya.jpg',
  },
  {
    id: 'tm-sm-4',
    name: 'Mr. Shravan Dhavan',
    initials: 'SD',
    role: 'Student Manager',
    group: 'Student Managers',
    streamOrDept: 'SYBBA',
    portfolio:
      'Driving grassroots community mobilization, Worli walkathon formations, and youth entrepreneurship tracks.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/sm_shravan_dhavan.jpg',
  },
  {
    id: 'tm-sm-5',
    name: 'Mr. Pratham Somani',
    initials: 'PS',
    role: 'Student Manager',
    group: 'Student Managers',
    streamOrDept: 'SYBBI',
    portfolio:
      'Overseeing annual Extension Work Project reports, proforma verification checkpoints, and peer guidance desks.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/sm_pratham_somani.jpg',
  },
  {
    id: 'tm-sm-6',
    name: 'Mr. Moksham Jain',
    initials: 'MJ',
    role: 'Student Manager',
    group: 'Student Managers',
    streamOrDept: 'TYBCOM',
    portfolio:
      'Providing senior council mentorship, strategic unit planning, and inter-collegiate University of Mumbai liaison.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/sm_moksham_jain.jpg',
  },
  {
    id: 'tm-sm-7',
    name: 'Mr. Harsh Kumar Saini',
    initials: 'HS',
    role: 'Student Manager',
    group: 'Student Managers',
    streamOrDept: 'SYBBA',
    portfolio:
      'Leading coastal cleanup campaigns, urban sustainability drives, and structured digital documentation workflows.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/sm_harsh_kumar_saini.jpg',
  },
  {
    id: 'tm-sm-8',
    name: 'Ms. Krupa Gharat',
    initials: 'KG',
    role: 'Student Manager',
    group: 'Student Managers',
    streamOrDept: 'SYBAF',
    portfolio:
      'Coordinating inclusive community outreach, cultural showcase contingents, and first-year volunteer mentoring.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/sm_krupa_gharat.jpg',
  },

  // Deputy Student Managers (4)
  {
    id: 'tm-dsm-2',
    name: 'Mr. Nakul Rajpurohit',
    initials: 'NR',
    role: 'Deputy Student Manager',
    group: 'Deputy Student Managers',
    streamOrDept: 'SYBCOM',
    portfolio:
      'Bridging field-site coordination, on-ground attendance accuracy, and rapid volunteer deployment during outreach drives.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/dsm_nakul_rajpurohit.jpg',
  },
  {
    id: 'tm-dsm-3',
    name: 'Mr. Sarthak Sharma',
    initials: 'SS',
    role: 'Deputy Student Manager',
    group: 'Deputy Student Managers',
    streamOrDept: 'SYBFM (CFP)',
    portfolio:
      'Spearheading campus competitions, poster and slogan exhibitions, and daily student query resolution at the DLLE desk.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/dsm_sarthak_sharma.jpg',
  },
  {
    id: 'tm-dsm-4',
    name: 'Mr. Rishi Chaudhri',
    initials: 'RC',
    role: 'Deputy Student Manager',
    group: 'Deputy Student Managers',
    streamOrDept: 'SYBLSCM',
    portfolio:
      'Directing coastal cleanup supply chains, walkathon route logistics, and orderly batch movement on location.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/dsm_rishi_chaudhri.jpg',
  },
  {
    id: 'tm-dsm-5',
    name: 'Mr. Arihant Jain',
    initials: 'AJ',
    role: 'Deputy Student Manager',
    group: 'Deputy Student Managers',
    streamOrDept: 'TYBLSCM',
    portfolio:
      'Mentoring junior volunteer squads, coordinating skill-building workshops, and ensuring smooth programme execution.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/dsm_arihant_jain.jpg',
  },

  // Student Executives (grouped by wing: Documents & Tech -> Social Media -> Creatives & Design -> Discipline -> Logistics -> Marketing & PR -> Finance -> Events -> Anchoring)
  {
    id: 'tm-exec-docs-tech',
    name: 'Mr. Sneh Pant',
    initials: 'SP',
    role: 'Student Executive · Documents & Tech',
    group: 'Student Executives',
    streamOrDept: 'Documents & Tech Wing',
    portfolio:
      'Architecting digital documentation workflows, official event dossiers, and technical presentation systems for the unit.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_11.44.24_AM_b07a80d8.jpeg',
  },
  {
    id: 'tm-exec-puja-pal',
    name: 'Ms. Puja Pal',
    initials: 'PP',
    role: 'Student Executive · Documents & Tech',
    group: 'Student Executives',
    streamOrDept: 'Documents & Tech Wing',
    portfolio:
      'Curating verified event chronicles, volunteer participation archives, and structured University submission records.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_11.44.24_AM__1__24590c2e.jpeg',
  },
  {
    id: 'tm-exec-aish-jain',
    name: 'Ms. Aish Jain',
    initials: 'AJ',
    role: 'Student Executive · Documents & Tech',
    group: 'Student Executives',
    streamOrDept: 'Documents & Tech Wing',
    portfolio:
      'Compiling concise post-event summaries, meeting minutes, and clean digital registers for seamless faculty review.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_11.08.38_PM_1ed618c2.jpeg',
    photoPosition: 'object-[50%_10%]',
  },
  {
    id: 'tm-exec-aayan-koradia',
    name: 'Mr. Aayan Koradia',
    initials: 'AK',
    role: 'Student Executive · Documents & Tech',
    group: 'Student Executives',
    streamOrDept: 'Documents & Tech Wing',
    portfolio:
      'Powering AV technical setups, digital registration sheets, and real-time portal media preparation during campus events.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/exec_aayan_formal_1797262197601.jpg',
    photoPosition: 'object-top',
  },
  {
    id: 'tm-exec-minakshi-shaw',
    name: 'Ms. Minakshi Shaw',
    initials: 'MS',
    role: 'Student Executive · Social Media',
    group: 'Student Executives',
    streamOrDept: 'Social Media Wing',
    portfolio:
      'Shaping DLLE Hinduja’s digital voice through campaign calendars, storytelling captions, and consistent campus engagement.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_11.44.26_AM_a1ccfa79.jpeg',
  },
  {
    id: 'tm-exec-devarsh-mohile',
    name: 'Mr. Devarsh Mohile',
    initials: 'DM',
    role: 'Student Executive · Social Media',
    group: 'Student Executives',
    streamOrDept: 'Social Media Wing',
    portfolio:
      'Directing dynamic event reels, on-ground video transitions, and high-energy aftermovies from Mumbai drives.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/assets/aistudio/WhatsApp_Image_2026-11-27_at_11.07.38_PM_1cf362f0.jpeg',
    photoPosition: 'object-[50%_26%]',
  },
  {
    id: 'tm-exec-sidak-saini',
    name: 'Mr. Sidak Saini',
    initials: 'SS',
    role: 'Student Executive · Social Media',
    group: 'Student Executives',
    streamOrDept: 'Social Media Wing',
    portfolio:
      'Capturing live candid event stories, behind-the-scenes volunteer moments, and instant campus highlight updates.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/exec_sidak_charcoal_1797271645855.jpg',
    photoPosition: 'object-top',
  },
  {
    id: 'tm-exec-teesha-tawde',
    name: 'Ms. Teesha Tawde',
    initials: 'TT',
    role: 'Student Executive · Social Media',
    group: 'Student Executives',
    streamOrDept: 'Social Media Wing',
    portfolio:
      'Crafting cohesive grid narratives, interactive student polls, and thoughtful outreach posts that amplify social impact.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/exec_teesha_formal_1797262195577.jpg',
    photoPosition: 'object-top',
  },
  {
    id: 'tm-exec-krti-nagdev',
    name: 'Ms. Krti Nagdev',
    initials: 'KN',
    role: 'Student Executive · Creatives & Design',
    group: 'Student Executives',
    streamOrDept: 'Creatives & Design Wing',
    portfolio:
      'Leading visual identity aesthetics across flagship event posters, formal invitations, and exhibition stage backdrops.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/exec_krti_beige_1797271648523.jpg',
    photoPosition: 'object-top',
  },
  {
    id: 'tm-exec-diya-bhansali',
    name: 'Ms. Diya Bhansali',
    initials: 'DB',
    role: 'Student Executive · Creatives & Design',
    group: 'Student Executives',
    streamOrDept: 'Creatives & Design Wing',
    portfolio:
      'Designing clean typographic layouts, social media carousel templates, and cohesive digital collaterals.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/assets/aistudio/WhatsApp_Image_2026-12-10_at_11.38.20_PM_578b5916.jpeg',
    photoPosition: 'object-[50%_28%]',
  },
  {
    id: 'tm-exec-dhanashree-naik',
    name: 'Ms. Dhanashree Naik',
    initials: 'DN',
    role: 'Student Executive · Creatives & Design',
    group: 'Student Executives',
    streamOrDept: 'Creatives & Design Wing',
    portfolio:
      'Creating vibrant hand-crafted banners, campus standees, and artistic props for awareness rallies and festivals.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/assets/aistudio/WhatsApp_Image_2026-12-09_at_6.12.39_PM__2__910891d9.jpeg',
    photoPosition: 'object-top',
  },
  {
    id: 'tm-exec-shreya-gore',
    name: 'Ms. Shreya Gore',
    initials: 'SG',
    role: 'Student Executive · Creatives & Design',
    group: 'Student Executives',
    streamOrDept: 'Creatives & Design Wing',
    portfolio:
      'Illustrating campaign graphics, appreciation certificates, and expressive visual motifs for community initiatives.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/assets/aistudio/Gemini_Generated_Image_jkrqn7jkrqn7jkrq_4c1b8469.png',
    photoPosition: 'object-[50%_10%]',
  },
  {
    id: 'tm-exec-jayti-savaj',
    name: 'Ms. Jayti Savaj',
    initials: 'JS',
    role: 'Student Executive · Discipline',
    group: 'Student Executives',
    streamOrDept: 'Discipline Wing',
    portfolio:
      'Upholding dignified volunteer conduct, punctual batch check-ins, and welcoming guest hospitality at campus events.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/assets/aistudio/WhatsApp_Image_2026-11-26_at_11.44.25_AM_1b769404.jpeg',
  },
  {
    id: 'tm-exec-joydip-mahajan',
    name: 'Mr. Joydip Mahajan',
    initials: 'JM',
    role: 'Student Executive · Discipline',
    group: 'Student Executives',
    streamOrDept: 'Discipline Wing',
    portfolio:
      'Coordinating orderly auditorium seating, stage-entry queues, and calm crowd flow during large college gatherings.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/exec_joydip_formal_1797262199569.jpg',
    photoPosition: 'object-top',
  },
  {
    id: 'tm-exec-vedika-biradar',
    name: 'Ms. Vedika Biradar',
    initials: 'VB',
    role: 'Student Executive · Discipline',
    group: 'Student Executives',
    streamOrDept: 'Discipline Wing',
    portfolio:
      'Ensuring disciplined uniform standards, systematic attendance sign-ins, and attentive group supervision in the field.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/assets/aistudio/WhatsApp_Image_2026-12-09_at_2.38.52_PM_1b0e4062.jpeg',
    photoPosition: 'object-top',
  },
  {
    id: 'tm-exec-mandar-dhuri',
    name: 'Mr. Mandar Dhuri',
    initials: 'MD',
    role: 'Student Executive · Discipline',
    group: 'Student Executives',
    streamOrDept: 'Discipline Wing',
    portfolio:
      'Overseeing outdoor rally formations, coastal cleanup safety perimeters, and smooth contingent transit across venues.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/exec_mandar_formal_1797265704057.jpg',
    photoPosition: 'object-top',
  },
  {
    id: 'tm-exec-adesh-gaikwad',
    name: 'Mr. Adesh Gaikwad',
    initials: 'AG',
    role: 'Student Executive · Logistics & Operations',
    group: 'Student Executives',
    streamOrDept: 'Logistics & Operations Wing',
    portfolio:
      'Coordinating end-to-end venue readiness, stage arrangements, and timely equipment setup before every programme.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/assets/aistudio/WhatsApp_Image_2026-12-10_at_11.11.27_PM__1__dc07afe0.jpeg',
    photoPosition: 'object-top',
  },
  {
    id: 'tm-exec-ketan-solanki',
    name: 'Mr. Ketan Solanki',
    initials: 'KS',
    role: 'Student Executive · Logistics & Operations',
    group: 'Student Executives',
    streamOrDept: 'Logistics & Operations Wing',
    portfolio:
      'Managing unit inventory, outreach drive kits, refreshment distribution, and clean post-event wrap-ups.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/assets/aistudio/WhatsApp_Image_2026-12-10_at_11.25.26_PM_5d74b2cd.jpeg',
    photoPosition: 'object-top',
  },
  {
    id: 'tm-exec-hussain-dhilawala',
    name: 'Mr. Hussain Dhilawala',
    initials: 'HD',
    role: 'Student Executive · Logistics & Operations',
    group: 'Student Executives',
    streamOrDept: 'Logistics & Operations Wing',
    portfolio:
      'Handling on-ground vendor coordination, banner installations, and rapid troubleshooting during live campus activities.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/exec_hussain_navy_1797271650116.jpg',
    photoPosition: 'object-top',
  },
  {
    id: 'tm-exec-pranay-umale',
    name: 'Mr. Pranay Umale',
    initials: 'PU',
    role: 'Student Executive · Logistics & Operations',
    group: 'Student Executives',
    streamOrDept: 'Logistics & Operations Wing',
    portfolio:
      'Planning transport schedules, outdoor drive supplies, and seamless backstage operational support across all wings.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/assets/aistudio/WhatsApp_Image_2026-12-10_at_11.43.50_PM_0be364c0.jpeg',
    photoPosition: 'object-[50%_15%]',
  },
  {
    id: 'tm-exec-om',
    name: 'Mr. Om',
    initials: 'OM',
    role: 'Student Executive · Marketing & PR',
    group: 'Student Executives',
    streamOrDept: 'Marketing & PR Wing',
    portfolio:
      'Building enthusiastic campus buzz through classroom outreach, peer referrals, and high-turnout event promotions.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/assets/aistudio/WhatsApp_Image_2026-11-27_at_10.18.19_PM_64610197.jpeg',
    photoPosition: 'object-[50%_58%]',
  },
  {
    id: 'tm-exec-vashu-gupta',
    name: 'Mr. Vashu Gupta',
    initials: 'VG',
    role: 'Student Executive · Marketing & PR',
    group: 'Student Executives',
    streamOrDept: 'Marketing & PR Wing',
    portfolio:
      'Cultivating external collaborations, NGO touchpoints, and community partnerships for impactful Mumbai drives.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/assets/aistudio/WhatsApp_Image_2026-12-10_at_11.52.33_PM_56f93f89.jpeg',
    photoPosition: 'object-[50%_50%]',
  },
  {
    id: 'tm-exec-rushil-shetty',
    name: 'Mr. Rushil Shetty',
    initials: 'RS',
    role: 'Student Executive · Marketing & PR',
    group: 'Student Executives',
    streamOrDept: 'Marketing & PR Wing',
    portfolio:
      'Driving sponsor communication, promotional visibility campaigns, and inter-collegiate outreach for flagship showcases.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/exec_rushil_formal_1797265708735.jpg',
    photoPosition: 'object-top',
  },
  {
    id: 'tm-exec-aayush-vasat',
    name: 'Mr. Aayush Vasat',
    initials: 'AV',
    role: 'Student Executive · Marketing & PR',
    group: 'Student Executives',
    streamOrDept: 'Marketing & PR Wing',
    portfolio:
      'Strengthening public relations, guest reception coordination, and student-body engagement across Aided and Self-Finance streams.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/exec_aayush_formal_1797269051446.jpg',
    photoPosition: 'object-top',
  },
  {
    id: 'tm-exec-arya',
    name: 'Ms. Arya Salunkhe',
    initials: 'AS',
    role: 'Student Executive · Finance',
    group: 'Student Executives',
    streamOrDept: 'Finance Wing',
    portfolio:
      'Structuring transparent event budgets, resource allocation forecasts, and clean financial summaries for every drive.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/exec_arya_formal_1797269047896.jpg',
    photoPosition: 'object-top',
  },
  {
    id: 'tm-exec-shaurya-sharma',
    name: 'Mr. Shaurya Sharma',
    initials: 'SS',
    role: 'Student Executive · Finance',
    group: 'Student Executives',
    streamOrDept: 'Finance Wing',
    portfolio:
      'Tracking vendor quotations, procurement cost efficiency, and sponsorship fund utilization with precision.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/exec_shaurya_formal_1797265704059.jpg',
    photoPosition: 'object-top',
  },
  {
    id: 'tm-exec-rohan-udakant',
    name: 'Mr. Rohan Udakant',
    initials: 'RU',
    role: 'Student Executive · Finance',
    group: 'Student Executives',
    streamOrDept: 'Finance Wing',
    portfolio:
      'Maintaining organized voucher trails, bill verifications, and timely expense reconciliation after each campus event.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/exec_rohan_navy_1797271648639.jpg',
    photoPosition: 'object-top',
  },
  {
    id: 'tm-exec-harshvi-jain',
    name: 'Ms. Harshvi Jain',
    initials: 'HJ',
    role: 'Student Executive · Finance',
    group: 'Student Executives',
    streamOrDept: 'Finance Wing',
    portfolio:
      'Supporting financial planning, transparent ledger documentation, and audit-ready accounts for annual DLLE reviews.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/exec_harshvi_slate_1797271648004.jpg',
    photoPosition: 'object-top',
  },
  {
    id: 'tm-exec-soham-mantri',
    name: 'Mr. Soham Mantri',
    initials: 'SM',
    role: 'Student Executive · Events',
    group: 'Student Executives',
    streamOrDept: 'Events Wing',
    portfolio:
      'Conceptualizing engaging event formats, minute-to-minute run sheets, and seamless stage execution from opening to finale.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/exec_soham_formal_1797265707563.jpg',
    photoPosition: 'object-top',
  },
  {
    id: 'tm-exec-omkar-soneone',
    name: 'Mr. Omkar Soneone',
    initials: 'OS',
    role: 'Student Executive · Events',
    group: 'Student Executives',
    streamOrDept: 'Events Wing',
    portfolio:
      'Coordinating participant flow, activity stations, and energetic on-ground programme delivery across college and community venues.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_10.50.48_PM_07ce658a.jpeg',
    photoPosition: 'object-[50%_12%]',
  },
  {
    id: 'tm-exec-riya-choudhary',
    name: 'Ms. Riya Choudhary',
    initials: 'RC',
    role: 'Student Executive · Anchoring',
    group: 'Student Executives',
    streamOrDept: 'Anchoring Wing',
    portfolio:
      'Bringing warmth, poise, and crisp bilingual scripting to formal inaugurations, guest welcomes, and cultural showcases.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/assets/aistudio/WhatsApp_Image_2026-12-11_at_10.50.15_PM_421df4d6.jpeg',
    photoPosition: 'object-top',
  },
  {
    id: 'tm-exec-ajay-yadav',
    name: 'Mr. Ajay Yadav',
    initials: 'AY',
    role: 'Student Executive · Anchoring',
    group: 'Student Executives',
    streamOrDept: 'Anchoring Wing',
    portfolio:
      'Commanding the stage with energetic crowd interaction, smooth segment transitions, and confident live programme hosting.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/exec_ajay_formal_1797269049410.jpg',
    photoPosition: 'object-top',
  },
  {
    id: 'tm-exec-mariya-ansari',
    name: 'Ms. Mariya Ansari',
    initials: 'MA',
    role: 'Student Executive · Anchoring',
    group: 'Student Executives',
    streamOrDept: 'Anchoring Wing',
    portfolio:
      'Elevating college ceremonies and civic assemblies with articulate stage presence, engaging audience rapport, and thoughtful programme narration.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/assets/aistudio/WhatsApp_Image_2026-12-13_at_9.25.13_PM_2ee9a9fc.jpeg',
    photoPosition: 'object-top',
  },
  {
    id: 'tm-exec-kashvi-poojari',
    name: 'Ms. Kashvi Poojari',
    initials: 'KP',
    role: 'Student Executive · Anchoring',
    group: 'Student Executives',
    streamOrDept: 'Anchoring Wing',
    portfolio:
      'Guiding formal college sessions and interactive student forums with graceful diction, poised pacing, and effortless stage transitions.',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '/src/assets/images/exec_kashvi_formal_1797271644364.jpg',
    photoPosition: 'object-top',
  },
];

export const PROJECT_TRACKS = [
  'Career Project (CP)',
  'Industry Orientation Project (IOP)',
  'Anna Poorna Yojana (APY)',
  'Population Education Club (PEC)',
  'Survey Research (SR)',
  'Education for All (EFA — NIOS / IDOL)',
  'Environment Education Project (EEP)',
  'Citizenship Education / Civic Sense (CEP)',
  'Consumer Guidance Project (CGP)',
  'Skill Development Project (SDP)',
];

export type ProjectCategoryGroup =
  | 'Vocational Career-Oriented'
  | 'Community-Oriented'
  | 'New Projects';

export interface ProjectTrackDetail {
  code: string;
  name: string;
  categoryGroup: ProjectCategoryGroup;
  trackValue: string;
  focus: string;
  idealFor: string;
  activities: string[];
  deliverable: string;
}

export const PROJECT_TRACK_DETAILS: ProjectTrackDetail[] = [
  {
    code: 'CP',
    name: 'Career Project',
    categoryGroup: 'Vocational Career-Oriented',
    trackValue: 'Career Project (CP)',
    focus:
      'Aims at students gaining practical information about alternative careers pursued during their study years through the Career Guidance Club.',
    idealFor:
      'FY, SY & TY students exploring careers before committing and mastering research & interview skills.',
    activities: [
      'Attend college & department training, choose a career of interest, and interview 2 professionals in that field.',
      'Design 2–4 charts detailing career aspects and prepare a career booklet/brochure (qualifications, work nature, working conditions, earnings outlook, pros & cons).',
      'Draft a 5-minute presentation, display charts at the Career Exhibition, attend the Annual Festival, and submit the Project Report.',
    ],
    deliverable:
      '2–4 Charts + Pamphlet/Brochure + Written 5-Min Talk + 2 Interview Schedules + Annual Project Report',
  },
  {
    code: 'IOP',
    name: 'Industry Orientation Project',
    categoryGroup: 'Vocational Career-Oriented',
    trackValue: 'Industry Orientation Project (IOP)',
    focus:
      'A Vocational / Career-Oriented Program empowering students with marketable work-skills through real-time experiential training with a business or industrial firm.',
    idealFor:
      'Students seeking real-world workplace placement experience to boost employability.',
    activities: [
      'Submit the Registration Form-cum-Undertaking and attend the college Orientation Program.',
      'Identify an employer for academic placement and obtain an official Letter of Assignment (LOA).',
      'Complete a minimum of 150 hours of supervised work experience and maintain a daily work experience record.',
    ],
    deliverable:
      'Registration-cum-Undertaking + Employer Letter of Assignment (LOA) + 150-Hour Daily Work Record',
  },
  {
    code: 'APY',
    name: 'Anna Poorna Yojana',
    categoryGroup: 'Vocational Career-Oriented',
    trackValue: 'Anna Poorna Yojana (APY)',
    focus:
      'Vocational micro-entrepreneurship project building financial self-reliance, pricing discipline, and small-scale enterprise management.',
    idealFor:
      'Aspiring entrepreneurs across all streams interested in food, crafts, and hands-on business ledgers.',
    activities: [
      'Plan, source, price, and run hygienic, zero-plastic food or artisan stalls at college fairs.',
      'Maintain transparent unit-cost, inventory, and profit-and-loss accounting ledgers.',
      'Participate in the Annual Festival and present reflections in the final Project Report.',
    ],
    deliverable: 'Audited Micro-Enterprise Ledger + Activity Photographs + Annual Project Report',
  },
  {
    code: 'PEC',
    name: 'Population Education Club',
    categoryGroup: 'Community-Oriented',
    trackValue: 'Population Education Club (PEC)',
    focus:
      'Broadens perspectives and challenges prejudices through structured college and community awareness programs on contemporary social, legal, and civic themes.',
    idealFor:
      'Teams of 5–7 communicators passionate about street plays, debates, seminars, powada, and social awareness.',
    activities: [
      'Form groups of 5–7 students (min. 20 enrolled) and organize at least 3 programs at college and 2 programs in the community.',
      'Cover approved themes: Women’s Policy & Laws, Banking/Legal Procedures, Child Labour, Pollution & Water Harvesting, LGBT & Human Rights, Consumer Act 2019, E-Waste, First Aid, and Voting Rights.',
      'Use Street Play, Seminars, Debates, Posters, Elocution, Powada, Rallies, or Short Films; attend the Annual Festival and submit proforma logs & report.',
    ],
    deliverable:
      'Separate College & Community Level Proforma Records + Annual Festival Attendance + Project Report',
  },
  {
    code: 'SR',
    name: 'Survey Research',
    categoryGroup: 'Community-Oriented',
    trackValue: 'Survey Research (SR)',
    focus:
      'Community-oriented primary research training students to gather, tabulate, analyze, and interpret real-world socio-economic data accurately.',
    idealFor:
      'Students interested in fieldwork, statistical accuracy, social research, and public policy.',
    activities: [
      'Learn research methodology and build rapport with respondents in the selected local area.',
      'Collect structured household or neighbourhood survey questionnaires with precision.',
      'Tabulate and interpret findings on a computer and compile the annual Project Report.',
    ],
    deliverable: 'Completed Survey Questionnaires + Tabulated Data Analysis + Annual Project Report',
  },
  {
    code: 'EFA',
    name: 'Education for All (NIOS / IDOL)',
    categoryGroup: 'Community-Oriented',
    trackValue: 'Education for All (EFA — NIOS / IDOL)',
    focus:
      'Extends literacy, open-schooling awareness (NIOS / IDOL), and foundational teaching support to unreached learners and community children.',
    idealFor:
      'Volunteers committed to grassroots teaching, mentoring children, and promoting lifelong education.',
    activities: [
      'Conduct community teaching sessions and reading/numeracy support for neighbourhood children.',
      'Spread awareness about distance and open education opportunities (NIOS & University of Mumbai IDOL).',
      'Document outreach hours, photos, and learner reflections in the Annual Project Report.',
    ],
    deliverable: 'Community Teaching Logs + Outreach Photographs + Annual Project Report',
  },
  {
    code: 'EEP',
    name: 'Environment Education Project',
    categoryGroup: 'New Projects',
    trackValue: 'Environment Education Project (EEP)',
    focus:
      'Theme: "Save the Environment" — builds environmental sensitivity through standardized community surveys (Parts A–F) and grassroots ecological drives.',
    idealFor:
      'Volunteers eager to combine community surveys with Beach Cleanups, Tree Plantations, and Swachhata Rallies.',
    activities: [
      'Work in an adopted area and survey 40–50 individuals (aged 20–65) using the standardized environmental knowledge & attitude questionnaire.',
      'Tabulate responses, score Part B using the University Evaluation Key (0–20 scale), and write Part F Interpretation & Conclusion.',
      'Conduct community awareness via Tree Plantation, Beach Clean Drives (e.g., Shivaji Park), Swachhata Rallies, pamphlets, and street plays.',
    ],
    deliverable:
      'Filled Questionnaires + Analysis Sheet + Community Work Photos + Street Play Script + Posters & Pamphlets',
  },
  {
    code: 'CEP',
    name: 'Citizenship Education / Civic Sense',
    categoryGroup: 'New Projects',
    trackValue: 'Citizenship Education / Civic Sense (CEP)',
    focus:
      'Promotes constitutional values, active civic sense, voting rights awareness, and responsible urban citizenship.',
    idealFor:
      'Students passionate about public discipline, civic walkathons, voter awareness, and governance.',
    activities: [
      'Organize civic awareness rallies, walkathons, and campus discussions on fundamental duties and voting rights.',
      'Collaborate with local civic bodies and frontline officers on neighbourhood awareness initiatives.',
      'Compile field reflections and civic outreach documentation in the Annual Project Report.',
    ],
    deliverable: 'Civic Campaign Documentation + Attendance Logs + Annual Project Report',
  },
  {
    code: 'CGP',
    name: 'Consumer Guidance Project',
    categoryGroup: 'New Projects',
    trackValue: 'Consumer Guidance Project (CGP)',
    focus:
      'Educates students and local citizens on consumer rights, ethical commerce, and protections under the Consumer Protection Act 2019.',
    idealFor:
      'Commerce, finance, and management students interested in consumer advocacy and fair trade.',
    activities: [
      'Conduct workshops, poster drives, and talks explaining consumer rights and grievance redressal mechanisms.',
      'Educate neighbourhood households on safe digital transactions and product quality verification.',
      'Submit awareness material and campaign impact summary in the Annual Project Report.',
    ],
    deliverable: 'Consumer Awareness Resource Material + Event Records + Annual Project Report',
  },
  {
    code: 'SDP',
    name: 'Skill Development Project',
    categoryGroup: 'New Projects',
    trackValue: 'Skill Development Project (SDP)',
    focus:
      'Enhances student employability, personality development, organising skills, and time management through practical workshops.',
    idealFor:
      'Undergraduates looking to sharpen communication, leadership, and career-readiness competencies.',
    activities: [
      'Participate in and organize hands-on skill workshops, group seminars, and elocution sessions.',
      'Practice self-assessment for future planning, team coordination, and public speaking.',
      'Document acquired skills, workshop logs, and reflections in the Annual Project Report.',
    ],
    deliverable: 'Workshop Participation Records + Skill Reflection Portfolio + Annual Project Report',
  },
];

export const GRACE_MARKS_STEPS = [
  {
    step: '01',
    title: 'Register & Choose Your Project',
    detail:
      'Enroll in FY, SY, or TY, attend the 10-hour First-Term Training Programme, and pick from 10 official University of Mumbai projects.',
  },
  {
    step: '02',
    title: 'Complete 120 Verified Hours',
    detail:
      'Fulfill 10 hrs Training, 20 hrs Annual Extension Showcase, 40 hrs College-Level Programs, 40 hrs Community-Level Programs, and 10 hrs Project Report.',
  },
  {
    step: '03',
    title: 'Submit Report & Earn +10 Grace Marks',
    detail:
      'Submit your countersigned Project Report and track deliverables to earn the University of Mumbai DLLE Certificate and +10 Grace Marks every year.',
  },
];

export interface CommunityVoice {
  id: string;
  quote: string;
  author: string;
  role: string;
}

export const COMMUNITY_VOICES: CommunityVoice[] = [
  {
    id: 'vc-01',
    quote:
      'Clearing over 1,000 kg of waste at Shivaji Park Beach alongside Change In Us and seeing our unit recognized in Aapla Mahanagar proved how much real impact college youth can deliver together.',
    author: 'DLLE Beach Cleanup Contingent',
    role: 'Environment Education Project (EEP) · K.P.B. Hinduja College',
  },
  {
    id: 'vc-02',
    quote:
      'From designing Career Project charts and interviewing working professionals to organizing the Walkathon and Drug-Free Mumbai rally, DLLE builds real organising skills and confidence.',
    author: 'DLLE Student Managers Desk',
    role: 'SY & TY Student Managers · K.P.B. Hinduja College',
  },
  {
    id: 'vc-03',
    quote:
      'Teaching neighbourhood children and celebrating Rakshabandhan with our local Mumbai Police officers truly brings the University motto "Reach to Unreached" to life.',
    author: 'Community Outreach Volunteers',
    role: 'Population Education Club (PEC) & Education for All (EFA)',
  },
];

export interface PortalFaq {
  id: string;
  question: string;
  answer: string;
}

export const PORTAL_FAQS: PortalFaq[] = [
  {
    id: 'faq-01',
    question: 'Who can join DLLE at K.P.B. Hinduja College?',
    answer:
      'Any undergraduate student in First Year, Second Year, or Third Year at K.P.B. Hinduja College of Commerce (Autonomous) across Aided and Self-Finance streams can register—and earn +10 University of Mumbai Grace Marks each year upon successful completion.',
  },
  {
    id: 'faq-02',
    question: 'How are the mandatory 120 extension hours allocated?',
    answer:
      'Under official University of Mumbai DLLE guidelines, the 120 hours are divided into: Training (10 hrs), Annual Extension Showcase (20 hrs), College-Level Program (40 hrs), Community-Level Program (40 hrs), and Project Report (10 hrs).',
  },
  {
    id: 'faq-03',
    question: 'Which Extension Work Projects are offered at Hinduja College DLLE?',
    answer:
      'Students can select from 10 projects across 3 official categories: Vocational Career-Oriented (CP, IOP, APY), Community-Oriented (PEC, SR, EFA), and New Projects (EEP — Save the Environment, CEP / Civic Sense, CGP, and SDP).',
  },
  {
    id: 'faq-04',
    question: 'What types of activities count toward DLLE programs?',
    answer:
      'Approved University formats include Street Play, Seminars (group papers & presentations), Debates, Poster Competitions, Essay/Creative Writing, Talks & Lectures, Group Discussions, One-Act Plays, Composing Songs/Powada, Rallies, and Exhibitions.',
  },
  {
    id: 'faq-05',
    question: 'What records must be submitted for Career Project (CP) or Environment Education (EEP)?',
    answer:
      'CP volunteers submit 2–4 charts, a career pamphlet/brochure, a written 5-minute talk, 2 professional interview schedules, and the Annual Project Report. EEP volunteers submit 40–50 filled survey questionnaires, analysis sheet, community work photos, street play script, and posters.',
  },
  {
    id: 'faq-06',
    question: 'Who should students contact for registration, training, or project guidance?',
    answer:
      'Reach out to DLLE Convener Dr. Kailas Kagade, Co-Convener Dr. Mrunalini Shringare, our Aided & Self-Finance Faculty Members, or any Student Manager / Deputy Student Manager listed in the Leadership Directory above.',
  },
];
