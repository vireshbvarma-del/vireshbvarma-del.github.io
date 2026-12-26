import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore/lite';
import {
  ACHIEVEMENTS,
  AchievementItem,
  EVENTS,
  EventCategory,
  EventItem,
  GALLERY_ITEMS,
  GalleryItem,
  NOTICES,
  NoticeCategory,
  NoticeItem,
  TeamGroup,
  TeamMember,
} from '../data/dlleData';
import { auth, BOOTSTRAP_ADMIN_EMAIL, db, handleFirestoreError, OperationType } from './firebase';
import { sanitizeImageUrl } from './imageUtils';

const EVENT_STATUSES: EventItem['status'][] = ['Upcoming', 'Completed'];
const GALLERY_ASPECTS: GalleryItem['aspect'][] = ['wide', 'standard'];
const NOTICE_CATEGORIES: NoticeCategory[] = ['Circulars', 'Deadlines', 'Diary'];
const ACHIEVEMENT_YEARS: AchievementItem['year'][] = ['2026–27', '2025–26', '2024–25', '2023–24'];
const TEAM_GROUPS: TeamGroup[] = [
  'Leadership & Faculty',
  'Student Managers',
  'Deputy Student Managers',
  'Student Executives',
];
const DOC_ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;

function assertValidDocId(id: string): string {
  if (!DOC_ID_PATTERN.test(id)) {
    throw new Error('Invalid document identifier.');
  }
  return id;
}

function requireVerifiedAdminUid(): string {
  const currentUser = auth.currentUser;
  if (!currentUser?.uid || !currentUser.emailVerified) {
    throw new Error('Verified administrator authentication is required.');
  }
  return currentUser.uid;
}

function clampString(val: string, max: number): string {
  return val.trim().slice(0, max);
}

function clampStringList(items: string[], maxItems: number, maxLen: number): string[] {
  const cleaned = items
    .map((line) => clampString(line, maxLen))
    .filter((line) => line.length > 0)
    .slice(0, maxItems);
  return cleaned.length > 0 ? cleaned : ['Details will be announced by the DLLE Desk.'];
}

export function makeDocId(prefix: string): string {
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16) || 'doc';
  const bytes = new Uint8Array(6);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const rand = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${safePrefix}-${Date.now()}-${rand}`;
}

function toMillis(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  return 0;
}

export async function checkIsAdminUser(
  uid: string,
  email: string | null,
  emailVerified: boolean
): Promise<boolean> {
  if (!emailVerified) return false;
  if (email && email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export type AnnouncementTarget = 'none' | 'notices' | 'events' | 'gallery' | 'tracks' | 'enroll';
export type EventThemeMode = 'heritage' | 'convocation';
export type EnrollmentStatus = 'Pending' | 'Verified' | 'Archived';

export interface SiteMetaData {
  seeded: boolean;
  announcementEnabled: boolean;
  announcementText: string;
  announcementLinkLabel: string;
  announcementTarget: AnnouncementTarget;
  eventThemeMode: EventThemeMode;
  hiddenIds: string[];
}

export const DEFAULT_SITE_META: SiteMetaData = {
  seeded: false,
  announcementEnabled: false,
  announcementText: '',
  announcementLinkLabel: '',
  announcementTarget: 'notices',
  eventThemeMode: 'heritage',
  hiddenIds: [],
};

export function subscribeSiteMeta(
  onValue: (meta: SiteMetaData) => void,
  onError?: (err: Error) => void
) {
  let cancelled = false;
  const path = 'meta/site';
  getDoc(doc(db, 'meta', 'site'))
    .then((snap) => {
      if (cancelled) return;
      if (!snap.exists()) {
        onValue(DEFAULT_SITE_META);
        return;
      }
      const data = snap.data();
      const target = data.announcementTarget as AnnouncementTarget | undefined;
      const mode = data.eventThemeMode as EventThemeMode | undefined;
      onValue({
        seeded: data.seeded === true,
        announcementEnabled: data.announcementEnabled === true,
        announcementText: typeof data.announcementText === 'string' ? data.announcementText : '',
        announcementLinkLabel:
          typeof data.announcementLinkLabel === 'string' ? data.announcementLinkLabel : '',
        announcementTarget:
          target && ['none', 'notices', 'events', 'gallery', 'tracks', 'enroll'].includes(target)
            ? target
            : 'notices',
        eventThemeMode:
          mode && ['heritage', 'convocation'].includes(mode) ? mode : 'heritage',
        hiddenIds: Array.isArray(data.hiddenIds)
          ? data.hiddenIds.filter((id): id is string => typeof id === 'string' && DOC_ID_PATTERN.test(id))
          : [],
      });
    })
    .catch((error) => {
      if (cancelled) return;
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    });
  return () => {
    cancelled = true;
  };
}

export async function saveHiddenIds(hiddenIds: string[], currentSeeded: boolean): Promise<void> {
  const uid = requireVerifiedAdminUid();
  const cleanIds = Array.from(new Set(hiddenIds.filter((id) => DOC_ID_PATTERN.test(id)))).slice(
    0,
    150
  );
  const path = 'meta/site';
  try {
    await setDoc(
      doc(db, 'meta', 'site'),
      {
        seeded: currentSeeded,
        hiddenIds: cleanIds,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveSiteAnnouncement(
  config: {
    announcementEnabled: boolean;
    announcementText: string;
    announcementLinkLabel: string;
    announcementTarget: AnnouncementTarget;
    eventThemeMode?: EventThemeMode;
  },
  currentSeeded: boolean
): Promise<void> {
  const uid = requireVerifiedAdminUid();
  const safeMode: EventThemeMode =
    config.eventThemeMode && ['heritage', 'convocation'].includes(config.eventThemeMode)
      ? config.eventThemeMode
      : 'heritage';

  const path = 'meta/site';
  try {
    await setDoc(
      doc(db, 'meta', 'site'),
      {
        seeded: currentSeeded,
        announcementEnabled: Boolean(config.announcementEnabled),
        announcementText: clampString(config.announcementText, 200),
        announcementLinkLabel: clampString(config.announcementLinkLabel, 40),
        announcementTarget: config.announcementTarget,
        eventThemeMode: safeMode,
        updatedAt: serverTimestamp(),
        updatedBy: uid,
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeEvents(
  onValue: (items: EventItem[]) => void,
  onError?: (err: Error) => void
) {
  let cancelled = false;
  const path = 'events';
  const q = query(collection(db, 'events'), where('status', 'in', EVENT_STATUSES), limit(100));
  getDocs(q)
    .then((snapshot) => {
      if (cancelled) return;
      const list = snapshot.docs
        .map((d) => {
          const data = d.data();
          return {
            item: {
              id: d.id,
              academicYear:
                data.academicYear === '2025–26' || data.academicYear === '2026–27'
                  ? data.academicYear
                  : undefined,
              title: String(data.title ?? ''),
              category: data.category as EventCategory,
              status: data.status as EventItem['status'],
              date: String(data.date ?? ''),
              time: String(data.time ?? ''),
              venue: String(data.venue ?? ''),
              creditHours: Number(data.creditHours ?? 0),
              seatsTotal: Number(data.seatsTotal ?? 50),
              seatsRegistered: Number(data.seatsRegistered ?? 0),
              projectCode: String(data.projectCode ?? ''),
              coordinator: String(data.coordinator ?? ''),
              image: data.image ? sanitizeImageUrl(String(data.image)) : undefined,
              figureLabel: data.figureLabel ? String(data.figureLabel) : undefined,
              summary: String(data.summary ?? ''),
              highlights: Array.isArray(data.highlights) ? data.highlights.map(String) : [],
            } as EventItem,
            createdAt: toMillis(data.createdAt),
          };
        })
        .sort((a, b) => b.createdAt - a.createdAt)
        .map((entry) => entry.item);
      onValue(list);
    })
    .catch((error) => {
      if (cancelled) return;
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    });
  return () => {
    cancelled = true;
  };
}

export function subscribeGallery(
  onValue: (items: GalleryItem[]) => void,
  onError?: (err: Error) => void
) {
  let cancelled = false;
  const path = 'gallery';
  const q = query(collection(db, 'gallery'), where('aspect', 'in', GALLERY_ASPECTS), limit(100));
  getDocs(q)
    .then((snapshot) => {
      if (cancelled) return;
      const list = snapshot.docs
        .map((d) => {
          const data = d.data();
          return {
            item: {
              id: d.id,
              figureNo: String(data.figureNo ?? 'Fig.'),
              title: String(data.title ?? ''),
              albumName: data.albumName ? String(data.albumName) : undefined,
              category: data.category as GalleryItem['category'],
              date: String(data.date ?? ''),
              location: String(data.location ?? ''),
              caption: String(data.caption ?? ''),
              image: sanitizeImageUrl(String(data.image ?? '')) ?? '',
              aspect: (data.aspect === 'wide' ? 'wide' : 'standard') as GalleryItem['aspect'],
            } as GalleryItem,
            createdAt: toMillis(data.createdAt),
          };
        })
        .sort((a, b) => b.createdAt - a.createdAt)
        .map((entry) => entry.item);
      onValue(list);
    })
    .catch((error) => {
      if (cancelled) return;
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    });
  return () => {
    cancelled = true;
  };
}

export function subscribeNotices(
  onValue: (items: NoticeItem[]) => void,
  onError?: (err: Error) => void
) {
  let cancelled = false;
  const path = 'notices';
  const q = query(collection(db, 'notices'), where('category', 'in', NOTICE_CATEGORIES), limit(100));
  getDocs(q)
    .then((snapshot) => {
      if (cancelled) return;
      const list = snapshot.docs
        .map((d) => {
          const data = d.data();
          return {
            item: {
              id: d.id,
              referenceNo: String(data.referenceNo ?? ''),
              title: String(data.title ?? ''),
              category: data.category as NoticeCategory,
              date: String(data.date ?? ''),
              summary: String(data.summary ?? ''),
              details: Array.isArray(data.details) ? data.details.map(String) : [],
              issuedBy: String(data.issuedBy ?? ''),
              actionDeadline: data.actionDeadline ? String(data.actionDeadline) : undefined,
              urgent: Boolean(data.urgent),
            } as NoticeItem,
            createdAt: toMillis(data.createdAt),
          };
        })
        .sort((a, b) => b.createdAt - a.createdAt)
        .map((entry) => entry.item);
      onValue(list);
    })
    .catch((error) => {
      if (cancelled) return;
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    });
  return () => {
    cancelled = true;
  };
}

export function subscribeAchievements(
  onValue: (items: AchievementItem[]) => void,
  onError?: (err: Error) => void
) {
  let cancelled = false;
  const path = 'achievements';
  const q = query(
    collection(db, 'achievements'),
    where('year', 'in', ACHIEVEMENT_YEARS),
    limit(100)
  );
  getDocs(q)
    .then((snapshot) => {
      if (cancelled) return;
      const list = snapshot.docs
        .map((d) => {
          const data = d.data();
          return {
            item: {
              id: d.id,
              year: data.year as AchievementItem['year'],
              award: String(data.award ?? ''),
              event: String(data.event ?? ''),
              recipient: String(data.recipient ?? ''),
              category: String(data.category ?? ''),
              citation: String(data.citation ?? ''),
            } as AchievementItem,
            createdAt: toMillis(data.createdAt),
          };
        })
        .sort((a, b) => b.createdAt - a.createdAt)
        .map((entry) => entry.item);
      onValue(list);
    })
    .catch((error) => {
      if (cancelled) return;
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    });
  return () => {
    cancelled = true;
  };
}

/**
 * Atomic seed or refresh of curated official presentation content to Firestore.
 * Preserves immutable createdAt/createdBy fields on existing documents to comply
 * strictly with Firestore security rules.
 */
export async function seedInitialContentToFirestore(forceSync = false): Promise<void> {
  const uid = requireVerifiedAdminUid();

  const path = 'meta/site';
  try {
    const metaRef = doc(db, 'meta', 'site');
    if (!forceSync) {
      const existingMeta = await getDoc(metaRef);
      if (existingMeta.exists() && existingMeta.data()?.seeded === true) {
        return;
      }
    }

    const eventRefs = EVENTS.map((ev) => doc(db, 'events', ev.id));
    const galleryRefs = GALLERY_ITEMS.map((photo) => doc(db, 'gallery', photo.id));
    const noticeRefs = NOTICES.map((notice) => doc(db, 'notices', notice.id));
    const achRefs = ACHIEVEMENTS.map((ach) => doc(db, 'achievements', ach.id));

    const existingFlags = forceSync
      ? await Promise.all(
          [...eventRefs, ...galleryRefs, ...noticeRefs, ...achRefs].map((ref) =>
            getDoc(ref).then((snap) => snap.exists())
          )
        )
      : [];

    let cursor = 0;
    const existsNext = () => (forceSync ? Boolean(existingFlags[cursor++]) : false);

    const batch = writeBatch(db);
    const now = serverTimestamp();

    for (let i = 0; i < EVENTS.length; i++) {
      const ev = EVENTS[i];
      const ref = eventRefs[i];
      const alreadyExists = existsNext();
      const mutableFields: Record<string, unknown> = {
        title: clampString(ev.title, 160),
        category: ev.category,
        status: ev.status,
        date: clampString(ev.date, 40),
        time: clampString(ev.time, 60),
        venue: clampString(ev.venue, 180),
        creditHours: ev.creditHours,
        seatsTotal: ev.seatsTotal,
        seatsRegistered: ev.seatsRegistered,
        projectCode: clampString(ev.projectCode, 40),
        coordinator: clampString(ev.coordinator, 100),
        image: ev.image ? clampString(ev.image, 350000) : '',
        figureLabel: ev.figureLabel ? clampString(ev.figureLabel, 180) : '',
        summary: clampString(ev.summary, 800),
        highlights: clampStringList(ev.highlights, 10, 400),
        updatedAt: now,
      };
      if (alreadyExists) {
        batch.update(ref, mutableFields);
      } else {
        batch.set(ref, {
          ...mutableFields,
          createdAt: now,
          createdBy: uid,
        });
      }
    }

    for (let i = 0; i < GALLERY_ITEMS.length; i++) {
      const photo = GALLERY_ITEMS[i];
      const ref = galleryRefs[i];
      const alreadyExists = existsNext();
      const mutableFields: Record<string, unknown> = {
        figureNo: clampString(photo.figureNo, 24),
        title: clampString(photo.title, 140),
        albumName: clampString(photo.albumName ?? `${photo.category} Highlights`, 100),
        category: photo.category,
        date: clampString(photo.date, 40),
        location: clampString(photo.location, 120),
        caption: clampString(photo.caption, 400),
        image: clampString(photo.image, 350000),
        aspect: photo.aspect,
        updatedAt: now,
      };
      if (alreadyExists) {
        batch.update(ref, mutableFields);
      } else {
        batch.set(ref, {
          ...mutableFields,
          createdAt: now,
          createdBy: uid,
        });
      }
    }

    for (let i = 0; i < NOTICES.length; i++) {
      const notice = NOTICES[i];
      const ref = noticeRefs[i];
      const alreadyExists = existsNext();
      const mutableFields: Record<string, unknown> = {
        referenceNo: clampString(notice.referenceNo, 40),
        title: clampString(notice.title, 180),
        category: notice.category,
        date: clampString(notice.date, 40),
        summary: clampString(notice.summary, 600),
        details: clampStringList(notice.details, 10, 400),
        issuedBy: clampString(notice.issuedBy, 120),
        actionDeadline: notice.actionDeadline ? clampString(notice.actionDeadline, 40) : '',
        urgent: Boolean(notice.urgent),
        updatedAt: now,
      };
      if (alreadyExists) {
        batch.update(ref, mutableFields);
      } else {
        batch.set(ref, {
          ...mutableFields,
          createdAt: now,
          createdBy: uid,
        });
      }
    }

    for (let i = 0; i < ACHIEVEMENTS.length; i++) {
      const ach = ACHIEVEMENTS[i];
      const ref = achRefs[i];
      const alreadyExists = existsNext();
      const mutableFields: Record<string, unknown> = {
        year: ach.year,
        award: clampString(ach.award, 160),
        event: clampString(ach.event, 160),
        recipient: clampString(ach.recipient, 160),
        category: clampString(ach.category, 80),
        citation: clampString(ach.citation, 500),
        updatedAt: now,
      };
      if (alreadyExists) {
        batch.update(ref, mutableFields);
      } else {
        batch.set(ref, {
          ...mutableFields,
          createdAt: now,
          createdBy: uid,
        });
      }
    }

    batch.set(
      metaRef,
      {
        seeded: true,
        updatedAt: now,
        updatedBy: uid,
      },
      { merge: true }
    );

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/* ---------- Admin CRUD: Events ---------- */
export async function saveEventDoc(
  eventData: Omit<EventItem, 'id'>,
  existingId?: string
): Promise<string> {
  const uid = requireVerifiedAdminUid();
  const id = existingId ? assertValidDocId(existingId) : makeDocId('ev');
  const path = `events/${id}`;

  const rawImage = eventData.image?.trim() ?? '';
  const safeImage = rawImage ? sanitizeImageUrl(rawImage) : '';
  if (rawImage && !safeImage) {
    throw new Error('Event cover image must be an uploaded raster photo or a valid https:// URL.');
  }

  const seatsTotal = Math.max(1, Math.min(5000, Math.round(Number(eventData.seatsTotal) || 50)));
  const seatsRegistered = Math.max(
    0,
    Math.min(seatsTotal, Math.round(Number(eventData.seatsRegistered) || 0))
  );

  const baseFields: Record<string, unknown> = {
    title: clampString(eventData.title, 160),
    category: eventData.category,
    status: eventData.status,
    academicYear: eventData.academicYear === '2025–26' ? '2025–26' : '2026–27',
    date: clampString(eventData.date, 40),
    time: clampString(eventData.time, 60),
    venue: clampString(eventData.venue, 180),
    creditHours: Math.max(0, Math.min(240, Math.round(Number(eventData.creditHours) || 0))),
    seatsTotal,
    seatsRegistered,
    projectCode: clampString(eventData.projectCode, 40),
    coordinator: clampString(eventData.coordinator, 100),
    image: safeImage ?? '',
    figureLabel: eventData.figureLabel ? clampString(eventData.figureLabel, 180) : '',
    summary: clampString(eventData.summary, 800),
    highlights: clampStringList(eventData.highlights, 10, 400),
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = doc(db, 'events', id);
    const snap = existingId ? await getDoc(ref) : null;
    if (snap?.exists()) {
      await updateDoc(ref, baseFields);
    } else {
      await setDoc(ref, {
        ...baseFields,
        createdAt: serverTimestamp(),
        createdBy: uid,
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteEventDoc(id: string): Promise<void> {
  requireVerifiedAdminUid();
  const safeId = assertValidDocId(id);
  const path = `events/${safeId}`;
  try {
    await deleteDoc(doc(db, 'events', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* ---------- Admin CRUD: Gallery Photos ---------- */
export async function saveGalleryDoc(
  photoData: Omit<GalleryItem, 'id'>,
  existingId?: string
): Promise<string> {
  const uid = requireVerifiedAdminUid();
  const id = existingId ? assertValidDocId(existingId) : makeDocId('gal');
  const path = `gallery/${id}`;

  const safeImage = sanitizeImageUrl(photoData.image);
  if (!safeImage) {
    throw new Error('Photograph must be an uploaded raster image or a valid https:// URL.');
  }

  const baseFields: Record<string, unknown> = {
    figureNo: clampString(photoData.figureNo, 24),
    title: clampString(photoData.title, 140),
    albumName: clampString(photoData.albumName ?? '', 100),
    category: photoData.category,
    date: clampString(photoData.date, 40),
    location: clampString(photoData.location, 120),
    caption: clampString(photoData.caption, 400),
    image: safeImage,
    aspect: photoData.aspect === 'wide' ? 'wide' : 'standard',
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = doc(db, 'gallery', id);
    const snap = existingId ? await getDoc(ref) : null;
    if (snap?.exists()) {
      await updateDoc(ref, baseFields);
    } else {
      await setDoc(ref, {
        ...baseFields,
        createdAt: serverTimestamp(),
        createdBy: uid,
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteGalleryDoc(id: string): Promise<void> {
  requireVerifiedAdminUid();
  const safeId = assertValidDocId(id);
  const path = `gallery/${safeId}`;
  try {
    await deleteDoc(doc(db, 'gallery', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* ---------- Admin CRUD: Notices ---------- */
export async function saveNoticeDoc(
  noticeData: Omit<NoticeItem, 'id'>,
  existingId?: string
): Promise<string> {
  const uid = requireVerifiedAdminUid();
  const id = existingId ? assertValidDocId(existingId) : makeDocId('nt');
  const path = `notices/${id}`;
  const baseFields: Record<string, unknown> = {
    referenceNo: clampString(noticeData.referenceNo, 40),
    title: clampString(noticeData.title, 180),
    category: noticeData.category,
    date: clampString(noticeData.date, 40),
    summary: clampString(noticeData.summary, 600),
    details: clampStringList(noticeData.details, 10, 400),
    issuedBy: clampString(noticeData.issuedBy, 120),
    actionDeadline: noticeData.actionDeadline ? clampString(noticeData.actionDeadline, 40) : '',
    urgent: Boolean(noticeData.urgent),
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = doc(db, 'notices', id);
    const snap = existingId ? await getDoc(ref) : null;
    if (snap?.exists()) {
      await updateDoc(ref, baseFields);
    } else {
      await setDoc(ref, {
        ...baseFields,
        createdAt: serverTimestamp(),
        createdBy: uid,
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteNoticeDoc(id: string): Promise<void> {
  requireVerifiedAdminUid();
  const safeId = assertValidDocId(id);
  const path = `notices/${safeId}`;
  try {
    await deleteDoc(doc(db, 'notices', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* ---------- Admin CRUD: Achievements ---------- */
export async function saveAchievementDoc(
  achData: Omit<AchievementItem, 'id'>,
  existingId?: string
): Promise<string> {
  const uid = requireVerifiedAdminUid();
  const id = existingId ? assertValidDocId(existingId) : makeDocId('ach');
  const path = `achievements/${id}`;
  const baseFields: Record<string, unknown> = {
    year: achData.year,
    award: clampString(achData.award, 160),
    event: clampString(achData.event, 160),
    recipient: clampString(achData.recipient, 160),
    category: clampString(achData.category, 80),
    citation: clampString(achData.citation, 500),
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = doc(db, 'achievements', id);
    const snap = existingId ? await getDoc(ref) : null;
    if (snap?.exists()) {
      await updateDoc(ref, baseFields);
    } else {
      await setDoc(ref, {
        ...baseFields,
        createdAt: serverTimestamp(),
        createdBy: uid,
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteAchievementDoc(id: string): Promise<void> {
  requireVerifiedAdminUid();
  const safeId = assertValidDocId(id);
  const path = `achievements/${safeId}`;
  try {
    await deleteDoc(doc(db, 'achievements', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* ---------- Student Volunteer Enrollments (PII Protected) ---------- */
const ALLOWED_ENROLLMENT_STREAMS = [
  'FY B.Com',
  'SY B.Com',
  'TY B.Com',
  'BMS',
  'BAF',
  'BBI',
  'BFM',
  'BMM / BAMMC',
] as const;

const ENROLLMENT_STATUSES: EnrollmentStatus[] = ['Pending', 'Verified', 'Archived'];

export interface StudentEnrollmentDoc {
  id: string;
  refId: string;
  fullName: string;
  stream: string;
  rollNumber: string;
  projectTrack: string;
  email: string;
  phone: string;
  submittedAt: string;
  status: EnrollmentStatus;
}

export async function submitStudentEnrollmentToFirestore(payload: {
  refId: string;
  fullName: string;
  stream: string;
  rollNumber: string;
  projectTrack: string;
  email: string;
  phone: string;
  submittedAt: string;
}): Promise<string> {
  const id = makeDocId('enr');
  const path = `enrollments/${id}`;

  const safeStream = ALLOWED_ENROLLMENT_STREAMS.includes(
    payload.stream as (typeof ALLOWED_ENROLLMENT_STREAMS)[number]
  )
    ? payload.stream
    : 'FY B.Com';

  const cleanPhone = payload.phone.replace(/[^0-9+\-\s()]/g, '').trim().slice(0, 20);

  try {
    await setDoc(doc(db, 'enrollments', id), {
      refId: clampString(payload.refId, 40),
      fullName: clampString(payload.fullName, 100),
      stream: safeStream,
      rollNumber: clampString(payload.rollNumber, 40),
      projectTrack: clampString(payload.projectTrack, 100),
      email: clampString(payload.email.toLowerCase(), 120),
      phone: cleanPhone,
      submittedAt: clampString(payload.submittedAt, 40),
      status: 'Pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeEnrollments(
  onValue: (items: StudentEnrollmentDoc[]) => void,
  onError?: (err: Error) => void
) {
  let cancelled = false;
  const path = 'enrollments';
  const q = query(
    collection(db, 'enrollments'),
    where('status', 'in', ENROLLMENT_STATUSES),
    limit(200)
  );
  getDocs(q)
    .then((snapshot) => {
      if (cancelled) return;
      const list = snapshot.docs
        .map((d) => {
          const data = d.data();
          const rawStatus = String(data.status ?? 'Pending');
          const status: EnrollmentStatus =
            rawStatus === 'Verified' || rawStatus === 'Archived' ? rawStatus : 'Pending';
          return {
            item: {
              id: d.id,
              refId: String(data.refId ?? ''),
              fullName: String(data.fullName ?? ''),
              stream: String(data.stream ?? ''),
              rollNumber: String(data.rollNumber ?? ''),
              projectTrack: String(data.projectTrack ?? ''),
              email: String(data.email ?? ''),
              phone: String(data.phone ?? ''),
              submittedAt: String(data.submittedAt ?? ''),
              status,
            } as StudentEnrollmentDoc,
            createdAt: toMillis(data.createdAt),
          };
        })
        .sort((a, b) => b.createdAt - a.createdAt)
        .map((entry) => entry.item);
      onValue(list);
    })
    .catch((error) => {
      if (cancelled) return;
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    });
  return () => {
    cancelled = true;
  };
}

export async function updateEnrollmentStatus(id: string, status: EnrollmentStatus): Promise<void> {
  requireVerifiedAdminUid();
  const safeId = assertValidDocId(id);
  const path = `enrollments/${safeId}`;
  try {
    await updateDoc(doc(db, 'enrollments', safeId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEnrollmentDoc(id: string): Promise<void> {
  requireVerifiedAdminUid();
  const safeId = assertValidDocId(id);
  const path = `enrollments/${safeId}`;
  try {
    await deleteDoc(doc(db, 'enrollments', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Neutralizes spreadsheet formula injection (CWE-1236) before RFC 4180 CSV quoting.
 */
function escapeSafeCsvCell(value: string): string {
  const str = String(value ?? '');
  const trimmedLeading = str.replace(/^[\s\u0000-\u001F]+/, '');
  const neutralized = /^[=+\-@\t\r]/.test(trimmedLeading) || /^[=+\-@\t\r]/.test(str)
    ? `'${str}`
    : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function buildSafeEnrollmentsCsv(rows: StudentEnrollmentDoc[]): string {
  const headers = [
    'Reference ID',
    'Student Name',
    'Stream / Class',
    'Roll Number',
    'Project Track',
    'Email',
    'Mobile Number',
    'Submitted On',
    'Verification Status',
  ];
  const lines = [
    headers.map(escapeSafeCsvCell).join(','),
    ...rows.map((r) =>
      [
        r.refId,
        r.fullName,
        r.stream,
        r.rollNumber,
        r.projectTrack,
        r.email,
        r.phone,
        r.submittedAt,
        r.status,
      ]
        .map(escapeSafeCsvCell)
        .join(',')
    ),
  ];
  return `\uFEFF${lines.join('\r\n')}`;
}

/* ---------- Admin CRUD: Team Members ---------- */
export function subscribeTeam(
  onValue: (items: TeamMember[]) => void,
  onError?: (err: Error) => void
) {
  let cancelled = false;
  const path = 'team';
  const q = query(collection(db, 'team'), where('group', 'in', TEAM_GROUPS), limit(150));
  getDocs(q)
    .then((snapshot) => {
      if (cancelled) return;
      const list = snapshot.docs
        .map((d) => {
          const data = d.data();
          const rawGroup = String(data.group ?? 'Student Executives') as TeamGroup;
          return {
            item: {
              id: d.id,
              name: String(data.name ?? ''),
              initials: String(data.initials ?? 'DL'),
              role: String(data.role ?? ''),
              group: TEAM_GROUPS.includes(rawGroup) ? rawGroup : 'Student Executives',
              streamOrDept: String(data.streamOrDept ?? ''),
              portfolio: String(data.portfolio ?? ''),
              officeHours: String(data.officeHours ?? ''),
              email: String(data.email ?? ''),
              photo: data.photo ? sanitizeImageUrl(String(data.photo)) ?? '' : '',
              photoPosition: data.photoPosition ? String(data.photoPosition) : 'object-top',
            } as TeamMember,
            createdAt: toMillis(data.createdAt),
          };
        })
        .sort((a, b) => a.createdAt - b.createdAt)
        .map((entry) => entry.item);
      onValue(list);
    })
    .catch((error) => {
      if (cancelled) return;
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    });
  return () => {
    cancelled = true;
  };
}

export async function saveTeamMemberDoc(
  memberData: Omit<TeamMember, 'id'>,
  existingId?: string
): Promise<string> {
  const uid = requireVerifiedAdminUid();
  const id = existingId ? assertValidDocId(existingId) : makeDocId('tm');
  const path = `team/${id}`;

  const rawPhoto = memberData.photo?.trim() ?? '';
  const safePhoto = rawPhoto ? sanitizeImageUrl(rawPhoto) : '';
  if (rawPhoto && !safePhoto) {
    throw new Error('Member photo must be an uploaded raster image or a valid https:// URL.');
  }

  const initialsFallback = memberData.name
    .trim()
    .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Mrs\.|CA)\s+/i, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('') || 'DL';

  const baseFields: Record<string, unknown> = {
    name: clampString(memberData.name, 120),
    initials: clampString(memberData.initials || initialsFallback, 6),
    role: clampString(memberData.role, 120),
    group: TEAM_GROUPS.includes(memberData.group) ? memberData.group : 'Student Executives',
    streamOrDept: clampString(memberData.streamOrDept, 120),
    portfolio: clampString(memberData.portfolio, 400),
    officeHours: clampString(memberData.officeHours, 100),
    email: clampString(memberData.email.toLowerCase(), 160),
    photo: safePhoto ?? '',
    photoPosition: clampString(memberData.photoPosition || 'object-top', 40),
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = doc(db, 'team', id);
    const snap = existingId ? await getDoc(ref) : null;
    if (snap?.exists()) {
      await updateDoc(ref, baseFields);
    } else {
      await setDoc(ref, {
        ...baseFields,
        createdAt: serverTimestamp(),
        createdBy: uid,
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteTeamMemberDoc(id: string): Promise<void> {
  requireVerifiedAdminUid();
  const safeId = assertValidDocId(id);
  const path = `team/${safeId}`;
  try {
    await deleteDoc(doc(db, 'team', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* ---------- Delegated Admin Registry (Bootstrap Admin Only) ---------- */
export interface AdminMemberDoc {
  uid: string;
  email: string;
  label: string;
}

export async function listAdminMembers(): Promise<AdminMemberDoc[]> {
  requireVerifiedAdminUid();
  const path = 'admins';
  try {
    const snap = await getDocs(query(collection(db, 'admins'), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: d.id,
        email: String(data.email ?? ''),
        label: String(data.label ?? ''),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveAdminMemberDoc(payload: {
  uid: string;
  email: string;
  label: string;
}): Promise<void> {
  const actorUid = requireVerifiedAdminUid();
  const safeUid = assertValidDocId(payload.uid.trim());
  const path = `admins/${safeUid}`;
  try {
    await setDoc(doc(db, 'admins', safeUid), {
      email: clampString(payload.email.toLowerCase(), 160),
      label: clampString(payload.label, 80),
      addedAt: serverTimestamp(),
      addedBy: actorUid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteAdminMemberDoc(targetUid: string): Promise<void> {
  requireVerifiedAdminUid();
  const safeUid = assertValidDocId(targetUid.trim());
  const path = `admins/${safeUid}`;
  try {
    await deleteDoc(doc(db, 'admins', safeUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}


