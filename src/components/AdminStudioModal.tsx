import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { User } from 'firebase/auth';
import {
  Award,
  Bell,
  Calendar,
  Check,
  Download,
  Home,
  Image as ImageIcon,
  Inbox,
  Loader2,
  LogOut,
  Megaphone,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AchievementItem,
  EventCategory,
  EventItem,
  GalleryItem,
  NoticeCategory,
  NoticeItem,
  OFFICIAL_DLLE_EMAIL,
  TeamGroup,
  TeamMember,
} from '../data/dlleData';
import {
  AdminMemberDoc,
  AnnouncementTarget,
  buildSafeEnrollmentsCsv,
  deleteAchievementDoc,
  deleteAdminMemberDoc,
  deleteEnrollmentDoc,
  deleteEventDoc,
  deleteGalleryDoc,
  deleteNoticeDoc,
  deleteTeamMemberDoc,
  EnrollmentStatus,
  EventThemeMode,
  listAdminMembers,
  saveAchievementDoc,
  saveAdminMemberDoc,
  saveEventDoc,
  saveGalleryDoc,
  saveHiddenIds,
  saveNoticeDoc,
  saveSiteAnnouncement,
  saveTeamMemberDoc,
  SiteMetaData,
  StudentEnrollmentDoc,
  subscribeEnrollments,
  updateEnrollmentStatus,
} from '../lib/dlleStore';
import { BOOTSTRAP_ADMIN_EMAIL } from '../lib/firebase';
import { compressImageFile, sanitizeImageUrl } from '../lib/imageUtils';

import { AdminAiAssistant } from './AdminAiAssistant';

export type AdminTab =
  | 'home'
  | 'ai'
  | 'events'
  | 'gallery'
  | 'notices'
  | 'achievements'
  | 'team'
  | 'site'
  | 'enrollments'
  | 'admins';

export interface AdminQuickTarget {
  tab: AdminTab;
  action?: 'new' | 'edit';
  itemId?: string;
}

interface AdminStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  isAdmin: boolean;
  authLoading: boolean;
  authError: string | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  initialTarget: AdminQuickTarget | null;
  events: EventItem[];
  gallery: GalleryItem[];
  notices: NoticeItem[];
  achievements: AchievementItem[];
  team: TeamMember[];
  siteMeta: SiteMetaData;
  onRefreshAll: () => void;
  onNotify: (msg: string) => void;
}

const EVENT_CATEGORIES: EventCategory[] = [
  'Community',
  'Workshop',
  'Sustainability',
  'Entrepreneurship',
  'Udaan Festival',
];

const GALLERY_CATEGORIES: GalleryItem['category'][] = [
  'Campus',
  'Outreach',
  'Sustainability',
  'Entrepreneurship',
  'Awards',
];

const NOTICE_CATEGORIES: NoticeCategory[] = ['Circulars', 'Deadlines', 'Diary'];
const ACHIEVEMENT_YEARS: AchievementItem['year'][] = ['2026–27', '2025–26', '2024–25', '2023–24'];
const TEAM_GROUPS: TeamGroup[] = [
  'Leadership & Faculty',
  'Student Managers',
  'Deputy Student Managers',
  'Student Executives',
];

const ANNOUNCEMENT_TARGETS: { value: AnnouncementTarget; label: string }[] = [
  { value: 'notices', label: 'Notices Section' },
  { value: 'events', label: 'Events Section' },
  { value: 'gallery', label: 'Photo Gallery' },
  { value: 'tracks', label: '10 Projects Guide' },
  { value: 'none', label: 'No Button Link' },
];

const INPUT_CLASS =
  'mt-1 w-full rounded-lg border border-[#0F1E36]/18 bg-white px-3 py-2 text-sm text-[#0F1E36] placeholder:text-[#78716C] focus:border-[#8B6B2E] focus:outline-none focus:ring-2 focus:ring-[#D4AF60]/35';

const LABEL_CLASS = 'block text-xs font-semibold text-[#0F1E36]';

function getFriendlyErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  try {
    const parsed = JSON.parse(raw) as { error?: string };
    if (parsed?.error) return parsed.error;
  } catch {
    // Plain error string
  }
  return raw.slice(0, 180) || 'Could not save changes. Please try again.';
}

function EasyImagePicker({
  label,
  value,
  onChange,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  required?: boolean;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState<string | null>(null);

  const previewUrl = value ? sanitizeImageUrl(value) : undefined;

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadErr(null);
    try {
      const { dataUrl } = await compressImageFile(file);
      onChange(dataUrl);
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'Could not process image.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="rounded-xl border border-[#0F1E36]/12 bg-[#FBF9F5] p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className={LABEL_CLASS}>
          {label} {required && <span className="text-[#8B6B2E]">*</span>}
        </span>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-[11px] font-medium text-[#7F1D1D] hover:underline cursor-pointer"
          >
            Remove
          </button>
        )}
      </div>

      <div className="mt-2.5 flex flex-col sm:flex-row items-start gap-3">
        <div className="h-20 w-28 shrink-0 overflow-hidden rounded-lg border border-[#0F1E36]/12 bg-[#ECE6DA] flex items-center justify-center">
          {previewUrl ? (
            <img src={previewUrl} alt="Preview" className="h-full w-full object-cover" />
          ) : (
            <ImageIcon className="h-6 w-6 text-[#57534E]/60" aria-hidden="true" />
          )}
        </div>

        <div className="min-w-0 flex-1 w-full space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFile}
            className="sr-only"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#0F1E36] px-3.5 py-1.5 text-xs font-semibold text-[#FBF9F5] hover:bg-[#193053] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#E2C174]" />
            ) : (
              <Upload className="h-3.5 w-3.5 text-[#E2C174]" />
            )}
            <span>{uploading ? 'Compressing...' : 'Upload Photo (Phone / PC)'}</span>
          </button>

          <input
            type="text"
            value={value.startsWith('data:') ? '' : value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={
              value.startsWith('data:')
                ? 'Photo uploaded & ready (paste URL to replace)'
                : 'Or paste https:// image link...'
            }
            className="w-full rounded-lg border border-[#0F1E36]/15 bg-white px-2.5 py-1.5 text-xs text-[#0F1E36] placeholder:text-[#78716C] focus:border-[#8B6B2E] focus:outline-none"
          />
          {uploadErr && <p className="text-[11px] font-medium text-[#991B1B]">{uploadErr}</p>}
        </div>
      </div>
    </div>
  );
}

function ConfirmDeleteButton({
  onConfirm,
  disabled,
  label = 'Delete',
}: {
  onConfirm: () => Promise<void> | void;
  disabled?: boolean;
  label?: string;
}) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() => setConfirming(true)}
        aria-label={label}
        className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#991B1B]/20 bg-white px-2.5 text-xs font-medium text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-50 transition-colors cursor-pointer"
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">{label}</span>
      </button>
    );
  }

  return (
    <div className="inline-flex items-center gap-1">
      <button
        type="button"
        disabled={disabled}
        onClick={async () => {
          setConfirming(false);
          await onConfirm();
        }}
        className="inline-flex h-9 items-center rounded-lg bg-[#991B1B] px-2.5 text-xs font-semibold text-white hover:bg-[#7F1D1D] transition-colors cursor-pointer"
      >
        Confirm
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="inline-flex h-9 items-center rounded-lg border border-[#0F1E36]/15 bg-white px-2 text-xs text-[#57534E] hover:bg-[#F2EEE6] cursor-pointer"
      >
        No
      </button>
    </div>
  );
}

export function AdminStudioModal({
  isOpen,
  onClose,
  user,
  isAdmin,
  authLoading,
  authError,
  onSignIn,
  onSignOut,
  initialTarget,
  events,
  gallery,
  notices,
  achievements,
  team,
  siteMeta,
  onRefreshAll,
  onNotify,
}: AdminStudioModalProps) {
  const isBootstrapAdmin = Boolean(
    user?.emailVerified &&
      user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()
  );

  const [tab, setTab] = useState<AdminTab>('home');
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Forms state
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [eventFormOpen, setEventFormOpen] = useState(false);
  const [eventForm, setEventForm] = useState({
    title: '',
    academicYear: '2026–27' as '2026–27' | '2025–26',
    category: 'Community' as EventCategory,
    status: 'Upcoming' as 'Upcoming' | 'Completed',
    date: '',
    time: '10:00 AM – 01:00 PM',
    venue: 'K.P.B. Hinduja College, Worli',
    creditHours: 4,
    seatsTotal: 80,
    seatsRegistered: 0,
    projectCode: 'DLLE-2627-NEW',
    coordinator: 'DLLE Faculty & Council',
    image: '',
    summary: '',
    highlightsText: '',
  });

  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [galleryFormOpen, setGalleryFormOpen] = useState(false);
  const [galleryForm, setGalleryForm] = useState({
    figureNo: 'Fig. New',
    title: '',
    albumName: '',
    category: 'Campus' as GalleryItem['category'],
    date: '',
    location: 'Worli Campus, Mumbai',
    caption: '',
    image: '',
    aspect: 'standard' as GalleryItem['aspect'],
  });

  const [editingNoticeId, setEditingNoticeId] = useState<string | null>(null);
  const [noticeFormOpen, setNoticeFormOpen] = useState(false);
  const [noticeForm, setNoticeForm] = useState({
    referenceNo: 'DLLE/2026-27/',
    title: '',
    category: 'Circulars' as NoticeCategory,
    date: '',
    summary: '',
    detailsText: '',
    issuedBy: 'DLLE Unit, K.P.B. Hinduja College',
    actionDeadline: '',
    urgent: false,
  });

  const [editingAchId, setEditingAchId] = useState<string | null>(null);
  const [achFormOpen, setAchFormOpen] = useState(false);
  const [achForm, setAchForm] = useState({
    year: '2026–27' as AchievementItem['year'],
    award: '',
    event: '',
    recipient: '',
    category: 'University Honour',
    citation: '',
  });

  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [teamFormOpen, setTeamFormOpen] = useState(false);
  const [teamForm, setTeamForm] = useState({
    name: '',
    initials: '',
    role: '',
    group: 'Student Executives' as TeamGroup,
    streamOrDept: '',
    portfolio: '',
    officeHours: 'DLLE Student Desk · Mon – Sat',
    email: OFFICIAL_DLLE_EMAIL,
    photo: '',
    photoPosition: 'object-top',
  });

  const [siteForm, setSiteForm] = useState({
    announcementEnabled: false,
    announcementText: '',
    announcementLinkLabel: 'View Details',
    announcementTarget: 'notices' as AnnouncementTarget,
    eventThemeMode: 'heritage' as EventThemeMode,
  });

  const [enrollments, setEnrollments] = useState<StudentEnrollmentDoc[]>([]);
  const [enrollmentsLoaded, setEnrollmentsLoaded] = useState(false);
  const [admins, setAdmins] = useState<AdminMemberDoc[]>([]);
  const [adminsLoaded, setAdminsLoaded] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ uid: '', email: '', label: '' });

  // Sync site banner state when modal opens
  useEffect(() => {
    if (isOpen) {
      setSiteForm({
        announcementEnabled: siteMeta.announcementEnabled,
        announcementText: siteMeta.announcementText,
        announcementLinkLabel: siteMeta.announcementLinkLabel || 'View Details',
        announcementTarget: siteMeta.announcementTarget,
        eventThemeMode: siteMeta.eventThemeMode,
      });
    }
  }, [isOpen, siteMeta]);

  // Body scroll lock & Escape handler
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  const openNewEventForm = () => {
    setFormError(null);
    setEditingEventId(null);
    setEventForm({
      title: '',
      academicYear: '2026–27',
      category: 'Community',
      status: 'Upcoming',
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      time: '10:00 AM – 01:00 PM',
      venue: 'K.P.B. Hinduja College, Worli',
      creditHours: 4,
      seatsTotal: 80,
      seatsRegistered: 0,
      projectCode: `DLLE-2627-${String(events.length + 1).padStart(2, '0')}`,
      coordinator: 'DLLE Faculty & Council',
      image: '',
      summary: '',
      highlightsText: '',
    });
    setEventFormOpen(true);
  };

  const openEditEventForm = (ev: EventItem) => {
    setFormError(null);
    setEditingEventId(ev.id);
    setEventForm({
      title: ev.title,
      academicYear:
        ev.academicYear ?? (ev.id.startsWith('ev-2526-') ? '2025–26' : '2026–27'),
      category: ev.category,
      status: ev.status,
      date: ev.date,
      time: ev.time,
      venue: ev.venue,
      creditHours: ev.creditHours,
      seatsTotal: ev.seatsTotal,
      seatsRegistered: ev.seatsRegistered,
      projectCode: ev.projectCode,
      coordinator: ev.coordinator,
      image: ev.image ?? '',
      summary: ev.summary,
      highlightsText: ev.highlights.join('\n'),
    });
    setEventFormOpen(true);
  };

  const openNewGalleryForm = () => {
    setFormError(null);
    setEditingGalleryId(null);
    setGalleryForm({
      figureNo: `Fig. ${String(gallery.length + 1).padStart(2, '0')}`,
      title: '',
      albumName: '',
      category: 'Campus',
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      location: 'Worli Campus, Mumbai',
      caption: '',
      image: '',
      aspect: 'standard',
    });
    setGalleryFormOpen(true);
  };

  const openEditGalleryForm = (g: GalleryItem) => {
    setFormError(null);
    setEditingGalleryId(g.id);
    setGalleryForm({
      figureNo: g.figureNo,
      title: g.title,
      albumName: g.albumName ?? '',
      category: g.category,
      date: g.date,
      location: g.location,
      caption: g.caption,
      image: g.image,
      aspect: g.aspect,
    });
    setGalleryFormOpen(true);
  };

  const openNewNoticeForm = () => {
    setFormError(null);
    setEditingNoticeId(null);
    setNoticeForm({
      referenceNo: `DLLE/26-27/${String(notices.length + 1).padStart(2, '0')}`,
      title: '',
      category: 'Circulars',
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      summary: '',
      detailsText: '',
      issuedBy: 'DLLE Unit, K.P.B. Hinduja College',
      actionDeadline: '',
      urgent: false,
    });
    setNoticeFormOpen(true);
  };

  const openEditNoticeForm = (n: NoticeItem) => {
    setFormError(null);
    setEditingNoticeId(n.id);
    setNoticeForm({
      referenceNo: n.referenceNo,
      title: n.title,
      category: n.category,
      date: n.date,
      summary: n.summary,
      detailsText: n.details.join('\n'),
      issuedBy: n.issuedBy,
      actionDeadline: n.actionDeadline ?? '',
      urgent: Boolean(n.urgent),
    });
    setNoticeFormOpen(true);
  };

  const openNewAchForm = () => {
    setFormError(null);
    setEditingAchId(null);
    setAchForm({
      year: '2026–27',
      award: '',
      event: '',
      recipient: '',
      category: 'University Honour',
      citation: '',
    });
    setAchFormOpen(true);
  };

  const openEditAchForm = (a: AchievementItem) => {
    setFormError(null);
    setEditingAchId(a.id);
    setAchForm({
      year: a.year,
      award: a.award,
      event: a.event,
      recipient: a.recipient,
      category: a.category,
      citation: a.citation,
    });
    setAchFormOpen(true);
  };

  const openNewTeamForm = () => {
    setFormError(null);
    setEditingTeamId(null);
    setTeamForm({
      name: '',
      initials: '',
      role: '',
      group: 'Student Executives',
      streamOrDept: '',
      portfolio: '',
      officeHours: 'DLLE Student Desk · Mon – Sat',
      email: OFFICIAL_DLLE_EMAIL,
      photo: '',
      photoPosition: 'object-top',
    });
    setTeamFormOpen(true);
  };

  const openEditTeamForm = (m: TeamMember) => {
    setFormError(null);
    setEditingTeamId(m.id);
    setTeamForm({
      name: m.name,
      initials: m.initials,
      role: m.role,
      group: m.group,
      streamOrDept: m.streamOrDept,
      portfolio: m.portfolio,
      officeHours: m.officeHours,
      email: m.email,
      photo: m.photo,
      photoPosition: m.photoPosition || 'object-top',
    });
    setTeamFormOpen(true);
  };

  // Honor deep-link shortcut (e.g., clicking "Edit Event" directly on an Event Sheet)
  useEffect(() => {
    if (!isOpen || !isAdmin || !initialTarget) return;
    setTab(initialTarget.tab);
    setSearch('');
    setFormError(null);

    if (initialTarget.tab === 'events') {
      if (initialTarget.action === 'new') openNewEventForm();
      else if (initialTarget.action === 'edit' && initialTarget.itemId) {
        const found = events.find((e) => e.id === initialTarget.itemId);
        if (found) openEditEventForm(found);
      }
    } else if (initialTarget.tab === 'notices') {
      if (initialTarget.action === 'new') openNewNoticeForm();
      else if (initialTarget.action === 'edit' && initialTarget.itemId) {
        const found = notices.find((n) => n.id === initialTarget.itemId);
        if (found) openEditNoticeForm(found);
      }
    } else if (initialTarget.tab === 'gallery' && initialTarget.action === 'new') {
      openNewGalleryForm();
    } else if (initialTarget.tab === 'achievements' && initialTarget.action === 'new') {
      openNewAchForm();
    } else if (initialTarget.tab === 'team' && initialTarget.action === 'new') {
      openNewTeamForm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, isAdmin, initialTarget]);

  // Lazy-load Enrollments inbox only when tab opened
  useEffect(() => {
    if (!isOpen || !isAdmin || tab !== 'enrollments') return;
    const unsub = subscribeEnrollments(
      (rows) => {
        setEnrollments(rows);
        setEnrollmentsLoaded(true);
      },
      (err) => {
        setFormError(getFriendlyErrorMessage(err));
        setEnrollmentsLoaded(true);
      }
    );
    return unsub;
  }, [isOpen, isAdmin, tab]);

  // Lazy-load Admins list only for bootstrap admin
  useEffect(() => {
    if (!isOpen || !isBootstrapAdmin || tab !== 'admins') return;
    listAdminMembers()
      .then((rows) => {
        setAdmins(rows);
        setAdminsLoaded(true);
      })
      .catch((err) => {
        setFormError(getFriendlyErrorMessage(err));
        setAdminsLoaded(true);
      });
  }, [isOpen, isBootstrapAdmin, tab]);

  const handleSaveEvent = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (eventForm.title.trim().length < 3) {
      setFormError('Please enter an event title (at least 3 characters).');
      return;
    }
    if (eventForm.summary.trim().length < 10) {
      setFormError('Please add a short event description (at least 10 characters).');
      return;
    }
    setSaving(true);
    try {
      await saveEventDoc(
        {
          title: eventForm.title,
          academicYear: eventForm.academicYear,
          category: eventForm.category,
          status: eventForm.status,
          date: eventForm.date || 'TBD',
          time: eventForm.time || '10:00 AM',
          venue: eventForm.venue || 'Hinduja College, Worli',
          creditHours: Number(eventForm.creditHours) || 0,
          seatsTotal: Number(eventForm.seatsTotal) || 50,
          seatsRegistered: Number(eventForm.seatsRegistered) || 0,
          projectCode: eventForm.projectCode || 'DLLE',
          coordinator: eventForm.coordinator || 'DLLE Unit',
          image: eventForm.image,
          summary: eventForm.summary,
          highlights: eventForm.highlightsText
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean),
        },
        editingEventId ?? undefined
      );
      setEventFormOpen(false);
      setEditingEventId(null);
      onRefreshAll();
      onNotify(editingEventId ? 'Event updated successfully!' : 'New event added to portal!');
    } catch (err) {
      setFormError(getFriendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleHideOrDeleteId = async (
    id: string,
    isBuiltIn: boolean,
    deleteFn: (docId: string) => Promise<void>,
    successMsg: string
  ) => {
    setFormError(null);
    setSaving(true);
    try {
      if (isBuiltIn) {
        const nextHidden = Array.from(new Set([...siteMeta.hiddenIds, id]));
        await saveHiddenIds(nextHidden, siteMeta.seeded);
      } else {
        await deleteFn(id);
      }
      onRefreshAll();
      onNotify(successMsg);
    } catch (err) {
      setFormError(getFriendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleSaveGallery = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!galleryForm.image.trim()) {
      setFormError('Please upload a photo or paste an image URL.');
      return;
    }
    if (galleryForm.title.trim().length < 3) {
      setFormError('Please enter a photo title (at least 3 characters).');
      return;
    }
    if (galleryForm.caption.trim().length < 5) {
      setFormError('Please add a short caption (at least 5 characters).');
      return;
    }
    setSaving(true);
    try {
      await saveGalleryDoc(
        {
          figureNo: galleryForm.figureNo || 'Fig.',
          title: galleryForm.title,
          albumName: galleryForm.albumName || `${galleryForm.category} Highlights`,
          category: galleryForm.category,
          date: galleryForm.date || '2026',
          location: galleryForm.location || 'Worli Campus',
          caption: galleryForm.caption,
          image: galleryForm.image,
          aspect: galleryForm.aspect,
        },
        editingGalleryId ?? undefined
      );
      setGalleryFormOpen(false);
      setEditingGalleryId(null);
      onRefreshAll();
      onNotify(editingGalleryId ? 'Photo updated!' : 'Photo added to gallery!');
    } catch (err) {
      setFormError(getFriendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNotice = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (noticeForm.title.trim().length < 3 || noticeForm.summary.trim().length < 10) {
      setFormError('Please enter a title (3+ chars) and summary (10+ chars).');
      return;
    }
    setSaving(true);
    try {
      await saveNoticeDoc(
        {
          referenceNo: noticeForm.referenceNo || 'DLLE/26-27',
          title: noticeForm.title,
          category: noticeForm.category,
          date: noticeForm.date || 'Today',
          summary: noticeForm.summary,
          details: noticeForm.detailsText
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean),
          issuedBy: noticeForm.issuedBy || 'DLLE Unit',
          actionDeadline: noticeForm.actionDeadline,
          urgent: noticeForm.urgent,
        },
        editingNoticeId ?? undefined
      );
      setNoticeFormOpen(false);
      setEditingNoticeId(null);
      onRefreshAll();
      onNotify(editingNoticeId ? 'Notice updated!' : 'Notice published!');
    } catch (err) {
      setFormError(getFriendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleSaveAch = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (achForm.award.trim().length < 3 || achForm.citation.trim().length < 10) {
      setFormError('Please enter an award title and a short citation (10+ chars).');
      return;
    }
    setSaving(true);
    try {
      await saveAchievementDoc(
        {
          year: achForm.year,
          award: achForm.award,
          event: achForm.event || 'University Event',
          recipient: achForm.recipient || 'DLLE Unit, Hinduja College',
          category: achForm.category || 'Honour',
          citation: achForm.citation,
        },
        editingAchId ?? undefined
      );
      setAchFormOpen(false);
      setEditingAchId(null);
      onRefreshAll();
      onNotify(editingAchId ? 'Achievement updated!' : 'Achievement added!');
    } catch (err) {
      setFormError(getFriendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTeam = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (teamForm.name.trim().length < 2 || teamForm.role.trim().length < 2) {
      setFormError('Please enter member name and role.');
      return;
    }
    if (teamForm.portfolio.trim().length < 5) {
      setFormError('Please enter a short role description (5+ chars).');
      return;
    }
    setSaving(true);
    try {
      await saveTeamMemberDoc(
        {
          name: teamForm.name,
          initials: teamForm.initials,
          role: teamForm.role,
          group: teamForm.group,
          streamOrDept: teamForm.streamOrDept || 'DLLE Unit',
          portfolio: teamForm.portfolio,
          officeHours: teamForm.officeHours || 'Mon – Sat',
          email: teamForm.email || OFFICIAL_DLLE_EMAIL,
          photo: teamForm.photo,
          photoPosition: teamForm.photoPosition,
        },
        editingTeamId ?? undefined
      );
      setTeamFormOpen(false);
      setEditingTeamId(null);
      onRefreshAll();
      onNotify(editingTeamId ? 'Team member updated!' : 'Team member added!');
    } catch (err) {
      setFormError(getFriendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSiteSettings = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSaving(true);
    try {
      await saveSiteAnnouncement(siteForm, siteMeta.seeded);
      onRefreshAll();
      onNotify('Site banner & theme updated!');
    } catch (err) {
      setFormError(getFriendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreAllHidden = async () => {
    setFormError(null);
    setSaving(true);
    try {
      await saveHiddenIds([], siteMeta.seeded);
      onRefreshAll();
      onNotify('All hidden items restored!');
    } catch (err) {
      setFormError(getFriendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleAddAdmin = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!newAdmin.uid.trim() || !newAdmin.email.trim() || !newAdmin.label.trim()) {
      setFormError('Please fill UID, Email, and Label.');
      return;
    }
    setSaving(true);
    try {
      await saveAdminMemberDoc(newAdmin);
      setNewAdmin({ uid: '', email: '', label: '' });
      setAdmins(await listAdminMembers());
      onNotify('Co-admin added!');
    } catch (err) {
      setFormError(getFriendlyErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const csv = buildSafeEnrollmentsCsv(enrollments);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DLLE_Enrollments_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    onNotify('Enrollments exported to CSV!');
  };

  const q = search.trim().toLowerCase();
  const filteredEvents = useMemo(
    () =>
      q
        ? events.filter(
            (e) =>
              e.title.toLowerCase().includes(q) ||
              e.venue.toLowerCase().includes(q) ||
              e.category.toLowerCase().includes(q)
          )
        : events,
    [events, q]
  );
  const filteredGallery = useMemo(
    () =>
      q
        ? gallery.filter(
            (g) =>
              g.title.toLowerCase().includes(q) ||
              (g.albumName ?? '').toLowerCase().includes(q) ||
              g.category.toLowerCase().includes(q)
          )
        : gallery,
    [gallery, q]
  );
  const filteredNotices = useMemo(
    () =>
      q
        ? notices.filter(
            (n) =>
              n.title.toLowerCase().includes(q) ||
              n.summary.toLowerCase().includes(q)
          )
        : notices,
    [notices, q]
  );
  const filteredAch = useMemo(
    () =>
      q
        ? achievements.filter(
            (a) =>
              a.award.toLowerCase().includes(q) ||
              a.event.toLowerCase().includes(q) ||
              a.recipient.toLowerCase().includes(q)
          )
        : achievements,
    [achievements, q]
  );
  const filteredTeam = useMemo(
    () =>
      q
        ? team.filter(
            (m) =>
              m.name.toLowerCase().includes(q) ||
              m.role.toLowerCase().includes(q) ||
              m.streamOrDept.toLowerCase().includes(q)
          )
        : team,
    [team, q]
  );

  const tabs: { id: AdminTab; label: string; icon: typeof Home; count?: number }[] = [
    { id: 'home', label: 'Easy Home', icon: Home },
    { id: 'ai', label: 'AI Assistant', icon: Sparkles },
    { id: 'events', label: 'Events', icon: Calendar, count: events.length },
    { id: 'gallery', label: 'Photos', icon: ImageIcon, count: gallery.length },
    { id: 'notices', label: 'Notices', icon: Bell, count: notices.length },
    { id: 'achievements', label: 'Awards', icon: Award, count: achievements.length },
    { id: 'team', label: 'Team', icon: Users, count: team.length },
    { id: 'site', label: 'Banner', icon: Megaphone },
    { id: 'enrollments', label: 'Inbox', icon: Inbox },
    ...(isBootstrapAdmin ? [{ id: 'admins' as AdminTab, label: 'Admins', icon: UserPlus }] : []),
  ];

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          role="dialog"
          aria-modal="true"
          aria-label="DLLE Admin Mode Studio"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#071122]/75 backdrop-blur-sm p-2 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-[#D4AF60]/45 bg-[#FBF9F5] shadow-[0_32px_90px_-20px_rgba(4,10,22,0.85)]"
          >
            {/* Top Header */}
            <header className="heritage-navy-plaque flex items-center justify-between gap-3 border-b border-[#D4AF60]/35 px-4 sm:px-6 py-3.5 text-[#FBF9F5] shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D4AF60]/45 bg-[#D4AF60]/15 text-[#E2C174]">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#E2C174]">
                    DLLE Hinduja · Easy Admin Studio
                  </p>
                  <h2 className="font-serif text-lg sm:text-xl font-semibold leading-tight truncate">
                    {isAdmin ? 'Manage Events, Photos & Portal Content' : 'Admin Sign-In'}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {user && (
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/[0.06] px-3 text-xs font-medium text-[#FBF9F5] hover:bg-white/[0.14] transition-colors cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5 text-[#E2C174]" aria-hidden="true" />
                    <span className="hidden sm:inline">Sign Out</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Admin Mode"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/20 bg-white/[0.06] text-[#FBF9F5] hover:bg-white/[0.16] transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </header>

            {/* Sign-In Gate */}
            {authLoading ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                <Loader2 className="h-7 w-7 animate-spin text-[#8B6B2E]" />
                <p className="text-sm text-[#57534E]">Checking admin access…</p>
              </div>
            ) : !isAdmin ? (
              <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
                <div className="w-full max-w-md rounded-2xl border border-[#0F1E36]/14 bg-white p-6 sm:p-8 text-center shadow-sm">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F1E36] text-[#E2C174]">
                    <ShieldCheck className="h-7 w-7" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-serif text-2xl font-semibold text-[#0F1E36]">
                    Enter Admin Mode
                  </h3>
                  <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
                    Sign in with the official DLLE Google account (
                    <span className="font-mono text-xs text-[#0F1E36]">{BOOTSTRAP_ADMIN_EMAIL}</span>
                    ) or an authorized co-admin account to add events and edit anything on the
                    portal.
                  </p>

                  {user && !isAdmin && (
                    <div className="mt-4 rounded-xl border border-[#991B1B]/25 bg-[#FEF2F2] p-3.5 text-left text-xs text-[#7F1D1D]">
                      <p className="font-semibold">
                        Signed in as {user.email} — not yet listed as an admin.
                      </p>
                      <p className="mt-1">
                        Ask the primary admin to add your UID in the Admins tab:
                      </p>
                      <p className="mt-1 font-mono text-[11px] break-all select-all text-[#0F1E36]">
                        {user.uid}
                      </p>
                    </div>
                  )}

                  {authError && (
                    <p className="mt-4 rounded-lg bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]">
                      {authError}
                    </p>
                  )}

                  <div className="mt-6 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={onSignIn}
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#0F1E36] px-5 py-2.5 text-sm font-semibold text-[#FBF9F5] hover:bg-[#193053] transition-colors cursor-pointer"
                    >
                      <ShieldCheck className="h-4 w-4 text-[#E2C174]" aria-hidden="true" />
                      <span>{user ? 'Switch Google Account' : 'Continue with Google'}</span>
                    </button>
                    {user && (
                      <button
                        type="button"
                        onClick={onSignOut}
                        className="text-xs font-medium text-[#57534E] hover:text-[#0F1E36] cursor-pointer py-1.5"
                      >
                        Sign out
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* Authenticated Easy-Mode Studio */
              <div className="flex flex-1 min-h-0 flex-col md:flex-row">
                {/* Navigation Tabs */}
                <nav
                  aria-label="Admin Studio Sections"
                  className="flex md:flex-col gap-1 overflow-x-auto md:overflow-y-auto border-b md:border-b-0 md:border-r border-[#0F1E36]/12 bg-[#F4EFE6]/70 p-2 md:w-52 shrink-0"
                >
                  {tabs.map((t) => {
                    const Icon = t.icon;
                    const active = tab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setTab(t.id);
                          setSearch('');
                          setFormError(null);
                          setEventFormOpen(false);
                          setGalleryFormOpen(false);
                          setNoticeFormOpen(false);
                          setAchFormOpen(false);
                          setTeamFormOpen(false);
                        }}
                        className={`inline-flex md:w-full items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                          active
                            ? 'bg-[#0F1E36] text-[#FBF9F5] shadow-xs'
                            : 'text-[#57534E] hover:bg-white hover:text-[#0F1E36]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-2">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              active ? 'text-[#E2C174]' : 'text-[#8B6B2E]'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{t.label}</span>
                        </span>
                        {t.count !== undefined && (
                          <span
                            className={`font-mono text-[10px] tabular-nums rounded px-1.5 py-0.5 ${
                              active
                                ? 'bg-white/15 text-[#E2C174]'
                                : 'bg-[#0F1E36]/8 text-[#57534E]'
                            }`}
                          >
                            {t.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>

                {/* Main Workspace Area */}
                <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6">
                  {formError && (
                    <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border border-[#991B1B]/25 bg-[#FEF2F2] px-4 py-2.5 text-xs font-medium text-[#7F1D1D]">
                      <span>{formError}</span>
                      <button
                        type="button"
                        onClick={() => setFormError(null)}
                        aria-label="Dismiss error"
                        className="cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  {/* ---- EASY HOME ---- */}
                  {tab === 'home' && (
                    <div className="space-y-6">
                      <div>
                        <h3 className="font-serif text-2xl font-semibold text-[#0F1E36]">
                          Kya update karna hai?
                        </h3>
                        <p className="mt-1 text-sm text-[#57534E]">
                          Pick any big button below — changes save directly to the live website.
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#D4AF60]/55 heritage-navy-plaque p-4 sm:p-5 text-[#FBF9F5] shadow-md">
                        <div className="flex items-start gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D4AF60]/20 text-[#E5C67A] border border-[#D4AF60]/40">
                            <Sparkles className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div>
                            <h4 className="font-serif text-lg sm:text-xl font-semibold text-[#FBF9F5]">
                              AI Admin Assistant
                            </h4>
                            <p className="mt-0.5 text-xs sm:text-sm text-[#FBF9F5]/80">
                              Bas English ya Hinglish me type karo — event, notice, photo, team member ya banner AI khud update kar dega.
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setTab('ai')}
                          className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#D4AF60] px-4 py-2 text-xs sm:text-sm font-semibold text-[#0F1E36] hover:bg-[#E2C174] transition-colors cursor-pointer"
                        >
                          <Sparkles className="h-4 w-4" aria-hidden="true" />
                          <span>Open AI Chat</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                        {[
                          {
                            title: '+ Add New Event',
                            sub: `${events.length} events live`,
                            icon: Calendar,
                            primary: true,
                            onClick: () => {
                              setTab('events');
                              openNewEventForm();
                            },
                          },
                          {
                            title: '+ Upload Gallery Photo',
                            sub: `${gallery.length} photos live`,
                            icon: ImageIcon,
                            onClick: () => {
                              setTab('gallery');
                              openNewGalleryForm();
                            },
                          },
                          {
                            title: '+ Post Notice / Circular',
                            sub: `${notices.length} notices live`,
                            icon: Bell,
                            onClick: () => {
                              setTab('notices');
                              openNewNoticeForm();
                            },
                          },
                          {
                            title: '+ Add Achievement',
                            sub: `${achievements.length} awards live`,
                            icon: Award,
                            onClick: () => {
                              setTab('achievements');
                              openNewAchForm();
                            },
                          },
                          {
                            title: '+ Add / Edit Team Member',
                            sub: `${team.length} profiles live`,
                            icon: Users,
                            onClick: () => {
                              setTab('team');
                              openNewTeamForm();
                            },
                          },
                          {
                            title: 'Edit Top Banner & Theme',
                            sub: siteMeta.announcementEnabled ? 'Banner is ON' : 'Banner is OFF',
                            icon: Megaphone,
                            onClick: () => setTab('site'),
                          },
                        ].map((card) => {
                          const Icon = card.icon;
                          return (
                            <button
                              key={card.title}
                              type="button"
                              onClick={card.onClick}
                              className={`flex flex-col items-start justify-between gap-3 rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5 cursor-pointer ${
                                card.primary
                                  ? 'border-[#D4AF60]/55 bg-[#0F1E36] text-[#FBF9F5] shadow-md'
                                  : 'border-[#0F1E36]/14 bg-white text-[#0F1E36] hover:border-[#8B6B2E]/60'
                              }`}
                            >
                              <span
                                className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                                  card.primary
                                    ? 'bg-[#D4AF60] text-[#0F1E36]'
                                    : 'bg-[#F4EFE6] text-[#8B6B2E]'
                                }`}
                              >
                                <Icon className="h-5 w-5" aria-hidden="true" />
                              </span>
                              <div>
                                <p className="text-sm font-semibold">{card.title}</p>
                                <p
                                  className={`mt-0.5 text-xs ${
                                    card.primary ? 'text-[#FBF9F5]/75' : 'text-[#57534E]'
                                  }`}
                                >
                                  {card.sub}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="rounded-xl border border-[#D4AF60]/35 bg-[#FBF7EC] p-4 text-xs text-[#5C4415] flex flex-wrap items-center justify-between gap-3">
                        <span>
                          <strong>Easy Tip:</strong> Signed in as{' '}
                          <span className="font-mono">{user?.email}</span>. You can also browse the
                          website normally and click <strong>Edit</strong> inside any Event or
                          Notice popup!
                        </span>
                        {siteMeta.hiddenIds.length > 0 && (
                          <button
                            type="button"
                            onClick={handleRestoreAllHidden}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#8B6B2E]/40 bg-white px-3 py-1.5 font-semibold text-[#0F1E36] hover:bg-[#F4EFE6] cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5 text-[#8B6B2E]" />
                            <span>Restore {siteMeta.hiddenIds.length} Hidden</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ---- AI ASSISTANT ---- */}
                  {tab === 'ai' && user && (
                    <AdminAiAssistant
                      user={user}
                      events={events}
                      gallery={gallery}
                      notices={notices}
                      achievements={achievements}
                      team={team}
                      siteMeta={siteMeta}
                      onRefreshAll={onRefreshAll}
                      onNotify={onNotify}
                    />
                  )}

                  {/* ---- EVENTS ---- */}
                  {tab === 'events' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-serif text-2xl font-semibold text-[#0F1E36]">
                            Events Manager
                          </h3>
                          <p className="text-xs text-[#57534E]">
                            Add new events or edit/hide any existing campus event.
                          </p>
                        </div>
                        {!eventFormOpen && (
                          <button
                            type="button"
                            onClick={openNewEventForm}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0F1E36] px-4 py-2 text-xs font-semibold text-[#FBF9F5] hover:bg-[#193053] cursor-pointer"
                          >
                            <Plus className="h-4 w-4 text-[#E2C174]" />
                            <span>Add Event</span>
                          </button>
                        )}
                      </div>

                      {eventFormOpen ? (
                        <form
                          onSubmit={handleSaveEvent}
                          className="space-y-4 rounded-xl border border-[#0F1E36]/14 bg-white p-4 sm:p-5"
                        >
                          <div className="flex items-center justify-between border-b border-[#0F1E36]/10 pb-3">
                            <h4 className="font-serif text-lg font-semibold text-[#0F1E36]">
                              {editingEventId ? 'Edit Event' : 'Add New Event'}
                            </h4>
                            <button
                              type="button"
                              onClick={() => setEventFormOpen(false)}
                              className="text-xs font-medium text-[#57534E] hover:text-[#0F1E36] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div className="sm:col-span-2">
                              <label className={LABEL_CLASS}>Event Title *</label>
                              <input
                                required
                                type="text"
                                value={eventForm.title}
                                onChange={(e) =>
                                  setEventForm({ ...eventForm, title: e.target.value })
                                }
                                placeholder="e.g., Annual Beach Cleanup Drive"
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Academic Year</label>
                              <select
                                value={eventForm.academicYear}
                                onChange={(e) =>
                                  setEventForm({
                                    ...eventForm,
                                    academicYear: e.target.value as '2026–27' | '2025–26',
                                  })
                                }
                                className={INPUT_CLASS}
                              >
                                <option value="2026–27">2026–27</option>
                                <option value="2025–26">2025–26</option>
                              </select>
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Category</label>
                              <select
                                value={eventForm.category}
                                onChange={(e) =>
                                  setEventForm({
                                    ...eventForm,
                                    category: e.target.value as EventCategory,
                                  })
                                }
                                className={INPUT_CLASS}
                              >
                                {EVENT_CATEGORIES.map((c) => (
                                  <option key={c} value={c}>
                                    {c}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Status</label>
                              <select
                                value={eventForm.status}
                                onChange={(e) =>
                                  setEventForm({
                                    ...eventForm,
                                    status: e.target.value as 'Upcoming' | 'Completed',
                                  })
                                }
                                className={INPUT_CLASS}
                              >
                                <option value="Upcoming">Upcoming</option>
                                <option value="Completed">Completed</option>
                              </select>
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Date *</label>
                              <input
                                required
                                type="text"
                                value={eventForm.date}
                                onChange={(e) =>
                                  setEventForm({ ...eventForm, date: e.target.value })
                                }
                                placeholder="e.g., 15 Jan 2027"
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Time</label>
                              <input
                                type="text"
                                value={eventForm.time}
                                onChange={(e) =>
                                  setEventForm({ ...eventForm, time: e.target.value })
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Venue *</label>
                              <input
                                required
                                type="text"
                                value={eventForm.venue}
                                onChange={(e) =>
                                  setEventForm({ ...eventForm, venue: e.target.value })
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Coordinator</label>
                              <input
                                type="text"
                                value={eventForm.coordinator}
                                onChange={(e) =>
                                  setEventForm({ ...eventForm, coordinator: e.target.value })
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Project Code</label>
                              <input
                                type="text"
                                value={eventForm.projectCode}
                                onChange={(e) =>
                                  setEventForm({ ...eventForm, projectCode: e.target.value })
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                              <div>
                                <label className={LABEL_CLASS}>Hours</label>
                                <input
                                  type="number"
                                  min={0}
                                  max={240}
                                  value={eventForm.creditHours}
                                  onChange={(e) =>
                                    setEventForm({
                                      ...eventForm,
                                      creditHours: Number(e.target.value),
                                    })
                                  }
                                  className={INPUT_CLASS}
                                />
                              </div>
                              <div>
                                <label className={LABEL_CLASS}>Seats</label>
                                <input
                                  type="number"
                                  min={1}
                                  max={5000}
                                  value={eventForm.seatsTotal}
                                  onChange={(e) =>
                                    setEventForm({
                                      ...eventForm,
                                      seatsTotal: Number(e.target.value),
                                    })
                                  }
                                  className={INPUT_CLASS}
                                />
                              </div>
                              <div>
                                <label className={LABEL_CLASS}>Joined</label>
                                <input
                                  type="number"
                                  min={0}
                                  max={5000}
                                  value={eventForm.seatsRegistered}
                                  onChange={(e) =>
                                    setEventForm({
                                      ...eventForm,
                                      seatsRegistered: Number(e.target.value),
                                    })
                                  }
                                  className={INPUT_CLASS}
                                />
                              </div>
                            </div>
                          </div>

                          <EasyImagePicker
                            label="Cover Photo"
                            value={eventForm.image}
                            onChange={(image) => setEventForm({ ...eventForm, image })}
                          />

                          <div>
                            <label className={LABEL_CLASS}>Summary / Description *</label>
                            <textarea
                              required
                              rows={3}
                              value={eventForm.summary}
                              onChange={(e) =>
                                setEventForm({ ...eventForm, summary: e.target.value })
                              }
                              placeholder="Write 2–3 sentences describing the event..."
                              className={INPUT_CLASS}
                            />
                          </div>

                          <div>
                            <label className={LABEL_CLASS}>
                              Key Highlights (one bullet per line)
                            </label>
                            <textarea
                              rows={3}
                              value={eventForm.highlightsText}
                              onChange={(e) =>
                                setEventForm({ ...eventForm, highlightsText: e.target.value })
                              }
                              placeholder={'100+ student volunteers\nCertificates distributed'}
                              className={INPUT_CLASS}
                            />
                          </div>

                          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#0F1E36]/10">
                            <button
                              type="button"
                              onClick={() => setEventFormOpen(false)}
                              className="min-h-[40px] rounded-lg border border-[#0F1E36]/15 px-4 text-xs font-semibold text-[#57534E] hover:bg-[#F2EEE6] cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={saving}
                              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F1E36] px-5 text-xs font-semibold text-[#FBF9F5] hover:bg-[#193053] disabled:opacity-60 cursor-pointer"
                            >
                              {saving ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#E2C174]" />
                              ) : (
                                <Check className="h-3.5 w-3.5 text-[#E2C174]" />
                              )}
                              <span>{editingEventId ? 'Save Changes' : 'Publish Event'}</span>
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="relative">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
                            <input
                              type="text"
                              value={search}
                              onChange={(e) => setSearch(e.target.value)}
                              placeholder="Search events by title, venue, or category..."
                              className="w-full rounded-lg border border-[#0F1E36]/15 bg-white pl-9 pr-3 py-2 text-sm text-[#0F1E36] focus:border-[#8B6B2E] focus:outline-none"
                            />
                          </div>
                          <div className="divide-y divide-[#0F1E36]/10 rounded-xl border border-[#0F1E36]/12 bg-white">
                            {filteredEvents.map((ev) => {
                              const isBuiltIn = !ev.id.startsWith('ev-17');
                              return (
                                <div
                                  key={ev.id}
                                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3.5"
                                >
                                  <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-[#0F1E36] truncate">
                                      {ev.title}
                                    </p>
                                    <p className="text-xs text-[#57534E] truncate">
                                      {ev.date} · {ev.status} · {ev.category} · {ev.venue}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => openEditEventForm(ev)}
                                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#0F1E36]/18 bg-[#FBF9F5] px-2.5 text-xs font-semibold text-[#0F1E36] hover:border-[#8B6B2E] cursor-pointer"
                                    >
                                      <Pencil className="h-3.5 w-3.5 text-[#8B6B2E]" />
                                      <span>Edit</span>
                                    </button>
                                    <ConfirmDeleteButton
                                      disabled={saving}
                                      label={isBuiltIn ? 'Hide' : 'Delete'}
                                      onConfirm={() =>
                                        handleHideOrDeleteId(
                                          ev.id,
                                          isBuiltIn,
                                          deleteEventDoc,
                                          isBuiltIn ? 'Event hidden from portal.' : 'Event deleted.'
                                        )
                                      }
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* ---- GALLERY ---- */}
                  {tab === 'gallery' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-serif text-2xl font-semibold text-[#0F1E36]">
                            Photo Gallery
                          </h3>
                          <p className="text-xs text-[#57534E]">
                            Upload new campus photos or edit/hide existing gallery items.
                          </p>
                        </div>
                        {!galleryFormOpen && (
                          <button
                            type="button"
                            onClick={openNewGalleryForm}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0F1E36] px-4 py-2 text-xs font-semibold text-[#FBF9F5] hover:bg-[#193053] cursor-pointer"
                          >
                            <Plus className="h-4 w-4 text-[#E2C174]" />
                            <span>Add Photo</span>
                          </button>
                        )}
                      </div>

                      {galleryFormOpen ? (
                        <form
                          onSubmit={handleSaveGallery}
                          className="space-y-4 rounded-xl border border-[#0F1E36]/14 bg-white p-4 sm:p-5"
                        >
                          <div className="flex items-center justify-between border-b border-[#0F1E36]/10 pb-3">
                            <h4 className="font-serif text-lg font-semibold text-[#0F1E36]">
                              {editingGalleryId ? 'Edit Photo' : 'Upload New Photo'}
                            </h4>
                            <button
                              type="button"
                              onClick={() => setGalleryFormOpen(false)}
                              className="text-xs font-medium text-[#57534E] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>

                          <EasyImagePicker
                            label="Photo"
                            required
                            value={galleryForm.image}
                            onChange={(image) => setGalleryForm({ ...galleryForm, image })}
                          />

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                              <label className={LABEL_CLASS}>Photo Title *</label>
                              <input
                                required
                                type="text"
                                value={galleryForm.title}
                                onChange={(e) =>
                                  setGalleryForm({ ...galleryForm, title: e.target.value })
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Album Name</label>
                              <input
                                type="text"
                                value={galleryForm.albumName}
                                onChange={(e) =>
                                  setGalleryForm({ ...galleryForm, albumName: e.target.value })
                                }
                                placeholder="e.g., Beach Cleanup 2026"
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Category</label>
                              <select
                                value={galleryForm.category}
                                onChange={(e) =>
                                  setGalleryForm({
                                    ...galleryForm,
                                    category: e.target.value as GalleryItem['category'],
                                  })
                                }
                                className={INPUT_CLASS}
                              >
                                {GALLERY_CATEGORIES.map((c) => (
                                  <option key={c} value={c}>
                                    {c}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Date</label>
                              <input
                                type="text"
                                value={galleryForm.date}
                                onChange={(e) =>
                                  setGalleryForm({ ...galleryForm, date: e.target.value })
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Location</label>
                              <input
                                type="text"
                                value={galleryForm.location}
                                onChange={(e) =>
                                  setGalleryForm({ ...galleryForm, location: e.target.value })
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Layout Shape</label>
                              <select
                                value={galleryForm.aspect}
                                onChange={(e) =>
                                  setGalleryForm({
                                    ...galleryForm,
                                    aspect: e.target.value as GalleryItem['aspect'],
                                  })
                                }
                                className={INPUT_CLASS}
                              >
                                <option value="standard">Standard</option>
                                <option value="wide">Wide Banner</option>
                              </select>
                            </div>
                          </div>

                          <div>
                            <label className={LABEL_CLASS}>Caption *</label>
                            <textarea
                              required
                              rows={2}
                              value={galleryForm.caption}
                              onChange={(e) =>
                                setGalleryForm({ ...galleryForm, caption: e.target.value })
                              }
                              className={INPUT_CLASS}
                            />
                          </div>

                          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#0F1E36]/10">
                            <button
                              type="button"
                              onClick={() => setGalleryFormOpen(false)}
                              className="min-h-[40px] rounded-lg border border-[#0F1E36]/15 px-4 text-xs font-semibold text-[#57534E] cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={saving}
                              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F1E36] px-5 text-xs font-semibold text-[#FBF9F5] hover:bg-[#193053] disabled:opacity-60 cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5 text-[#E2C174]" />
                              <span>{editingGalleryId ? 'Save Changes' : 'Add Photo'}</span>
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="relative">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
                            <input
                              type="text"
                              value={search}
                              onChange={(e) => setSearch(e.target.value)}
                              placeholder="Search photos or albums..."
                              className="w-full rounded-lg border border-[#0F1E36]/15 bg-white pl-9 pr-3 py-2 text-sm text-[#0F1E36] focus:border-[#8B6B2E] focus:outline-none"
                            />
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {filteredGallery.map((g) => {
                              const isBuiltIn = !g.id.startsWith('gal-17');
                              return (
                                <div
                                  key={g.id}
                                  className="overflow-hidden rounded-xl border border-[#0F1E36]/12 bg-white flex flex-col"
                                >
                                  <img
                                    src={sanitizeImageUrl(g.image)}
                                    alt={g.title}
                                    className="aspect-[16/10] w-full object-cover bg-[#ECE6DA]"
                                  />
                                  <div className="p-3 flex flex-1 flex-col justify-between gap-2">
                                    <div>
                                      <p className="text-xs font-semibold text-[#0F1E36] line-clamp-1">
                                        {g.title}
                                      </p>
                                      <p className="text-[11px] text-[#57534E] truncate">
                                        {g.albumName || g.category} · {g.date}
                                      </p>
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                      <button
                                        type="button"
                                        onClick={() => openEditGalleryForm(g)}
                                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#0F1E36]/15 px-2.5 text-[11px] font-semibold text-[#0F1E36] hover:border-[#8B6B2E] cursor-pointer"
                                      >
                                        <Pencil className="h-3 w-3 text-[#8B6B2E]" />
                                        <span>Edit</span>
                                      </button>
                                      <ConfirmDeleteButton
                                        disabled={saving}
                                        label={isBuiltIn ? 'Hide' : 'Delete'}
                                        onConfirm={() =>
                                          handleHideOrDeleteId(
                                            g.id,
                                            isBuiltIn,
                                            deleteGalleryDoc,
                                            isBuiltIn ? 'Photo hidden.' : 'Photo deleted.'
                                          )
                                        }
                                      />
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* ---- NOTICES ---- */}
                  {tab === 'notices' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-serif text-2xl font-semibold text-[#0F1E36]">
                            Notices &amp; Circulars
                          </h3>
                          <p className="text-xs text-[#57534E]">
                            Post urgent student announcements, deadlines, or diary updates.
                          </p>
                        </div>
                        {!noticeFormOpen && (
                          <button
                            type="button"
                            onClick={openNewNoticeForm}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0F1E36] px-4 py-2 text-xs font-semibold text-[#FBF9F5] hover:bg-[#193053] cursor-pointer"
                          >
                            <Plus className="h-4 w-4 text-[#E2C174]" />
                            <span>Post Notice</span>
                          </button>
                        )}
                      </div>

                      {noticeFormOpen ? (
                        <form
                          onSubmit={handleSaveNotice}
                          className="space-y-4 rounded-xl border border-[#0F1E36]/14 bg-white p-4 sm:p-5"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div className="sm:col-span-2">
                              <label className={LABEL_CLASS}>Notice Title *</label>
                              <input
                                required
                                type="text"
                                value={noticeForm.title}
                                onChange={(e) =>
                                  setNoticeForm({ ...noticeForm, title: e.target.value })
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Category</label>
                              <select
                                value={noticeForm.category}
                                onChange={(e) =>
                                  setNoticeForm({
                                    ...noticeForm,
                                    category: e.target.value as NoticeCategory,
                                  })
                                }
                                className={INPUT_CLASS}
                              >
                                {NOTICE_CATEGORIES.map((c) => (
                                  <option key={c} value={c}>
                                    {c}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Date</label>
                              <input
                                type="text"
                                value={noticeForm.date}
                                onChange={(e) =>
                                  setNoticeForm({ ...noticeForm, date: e.target.value })
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Ref No.</label>
                              <input
                                type="text"
                                value={noticeForm.referenceNo}
                                onChange={(e) =>
                                  setNoticeForm({ ...noticeForm, referenceNo: e.target.value })
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Deadline (optional)</label>
                              <input
                                type="text"
                                value={noticeForm.actionDeadline}
                                onChange={(e) =>
                                  setNoticeForm({
                                    ...noticeForm,
                                    actionDeadline: e.target.value,
                                  })
                                }
                                placeholder="e.g., 30 Jan 2027"
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className={LABEL_CLASS}>Issued By</label>
                              <input
                                type="text"
                                value={noticeForm.issuedBy}
                                onChange={(e) =>
                                  setNoticeForm({ ...noticeForm, issuedBy: e.target.value })
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                          </div>

                          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0F1E36] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={noticeForm.urgent}
                              onChange={(e) =>
                                setNoticeForm({ ...noticeForm, urgent: e.target.checked })
                              }
                              className="h-4 w-4 accent-[#8B6B2E]"
                            />
                            <span>Mark as Urgent Notice</span>
                          </label>

                          <div>
                            <label className={LABEL_CLASS}>Summary *</label>
                            <textarea
                              required
                              rows={2}
                              value={noticeForm.summary}
                              onChange={(e) =>
                                setNoticeForm({ ...noticeForm, summary: e.target.value })
                              }
                              className={INPUT_CLASS}
                            />
                          </div>
                          <div>
                            <label className={LABEL_CLASS}>
                              Details (one bullet point per line)
                            </label>
                            <textarea
                              rows={3}
                              value={noticeForm.detailsText}
                              onChange={(e) =>
                                setNoticeForm({ ...noticeForm, detailsText: e.target.value })
                              }
                              className={INPUT_CLASS}
                            />
                          </div>
                          <div className="flex justify-end gap-2 pt-2 border-t border-[#0F1E36]/10">
                            <button
                              type="button"
                              onClick={() => setNoticeFormOpen(false)}
                              className="min-h-[40px] rounded-lg border border-[#0F1E36]/15 px-4 text-xs font-semibold text-[#57534E] cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={saving}
                              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F1E36] px-5 text-xs font-semibold text-[#FBF9F5] cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5 text-[#E2C174]" />
                              <span>{editingNoticeId ? 'Save Notice' : 'Publish Notice'}</span>
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="divide-y divide-[#0F1E36]/10 rounded-xl border border-[#0F1E36]/12 bg-white">
                          {filteredNotices.map((n) => {
                            const isBuiltIn = !n.id.startsWith('nt-17');
                            return (
                              <div
                                key={n.id}
                                className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3.5"
                              >
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-semibold text-[#0F1E36] truncate">
                                    {n.title}
                                  </p>
                                  <p className="text-xs text-[#57534E] truncate">
                                    {n.date} · {n.category}
                                    {n.urgent ? ' · Urgent' : ''}
                                  </p>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => openEditNoticeForm(n)}
                                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#0F1E36]/18 px-2.5 text-xs font-semibold text-[#0F1E36] hover:border-[#8B6B2E] cursor-pointer"
                                  >
                                    <Pencil className="h-3.5 w-3.5 text-[#8B6B2E]" />
                                    <span>Edit</span>
                                  </button>
                                  <ConfirmDeleteButton
                                    disabled={saving}
                                    label={isBuiltIn ? 'Hide' : 'Delete'}
                                    onConfirm={() =>
                                      handleHideOrDeleteId(
                                        n.id,
                                        isBuiltIn,
                                        deleteNoticeDoc,
                                        isBuiltIn ? 'Notice hidden.' : 'Notice deleted.'
                                      )
                                    }
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* ---- ACHIEVEMENTS ---- */}
                  {tab === 'achievements' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-serif text-2xl font-semibold text-[#0F1E36]">
                            Achievements &amp; Awards
                          </h3>
                          <p className="text-xs text-[#57534E]">
                            Add university trophies, press honours, and citations.
                          </p>
                        </div>
                        {!achFormOpen && (
                          <button
                            type="button"
                            onClick={openNewAchForm}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0F1E36] px-4 py-2 text-xs font-semibold text-[#FBF9F5] cursor-pointer"
                          >
                            <Plus className="h-4 w-4 text-[#E2C174]" />
                            <span>Add Award</span>
                          </button>
                        )}
                      </div>

                      {achFormOpen ? (
                        <form
                          onSubmit={handleSaveAch}
                          className="space-y-4 rounded-xl border border-[#0F1E36]/14 bg-white p-4 sm:p-5"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                              <label className={LABEL_CLASS}>Award / Prize *</label>
                              <input
                                required
                                type="text"
                                value={achForm.award}
                                onChange={(e) => setAchForm({ ...achForm, award: e.target.value })}
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Academic Year</label>
                              <select
                                value={achForm.year}
                                onChange={(e) =>
                                  setAchForm({
                                    ...achForm,
                                    year: e.target.value as AchievementItem['year'],
                                  })
                                }
                                className={INPUT_CLASS}
                              >
                                {ACHIEVEMENT_YEARS.map((y) => (
                                  <option key={y} value={y}>
                                    {y}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Event / Competition</label>
                              <input
                                type="text"
                                value={achForm.event}
                                onChange={(e) => setAchForm({ ...achForm, event: e.target.value })}
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Recipient</label>
                              <input
                                type="text"
                                value={achForm.recipient}
                                onChange={(e) =>
                                  setAchForm({ ...achForm, recipient: e.target.value })
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                          </div>
                          <div>
                            <label className={LABEL_CLASS}>Citation *</label>
                            <textarea
                              required
                              rows={3}
                              value={achForm.citation}
                              onChange={(e) =>
                                setAchForm({ ...achForm, citation: e.target.value })
                              }
                              className={INPUT_CLASS}
                            />
                          </div>
                          <div className="flex justify-end gap-2 pt-2 border-t border-[#0F1E36]/10">
                            <button
                              type="button"
                              onClick={() => setAchFormOpen(false)}
                              className="min-h-[40px] rounded-lg border border-[#0F1E36]/15 px-4 text-xs font-semibold text-[#57534E] cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={saving}
                              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F1E36] px-5 text-xs font-semibold text-[#FBF9F5] cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5 text-[#E2C174]" />
                              <span>{editingAchId ? 'Save Award' : 'Add Award'}</span>
                            </button>
                          </div>
                        </form>
                      ) : (
                        <div className="divide-y divide-[#0F1E36]/10 rounded-xl border border-[#0F1E36]/12 bg-white">
                          {filteredAch.map((a) => {
                            const isBuiltIn = !a.id.startsWith('ach-17');
                            return (
                              <div
                                key={a.id}
                                className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3.5"
                              >
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-semibold text-[#0F1E36] truncate">
                                    {a.award}
                                  </p>
                                  <p className="text-xs text-[#57534E] truncate">
                                    {a.year} · {a.event} · {a.recipient}
                                  </p>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => openEditAchForm(a)}
                                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#0F1E36]/18 px-2.5 text-xs font-semibold text-[#0F1E36] hover:border-[#8B6B2E] cursor-pointer"
                                  >
                                    <Pencil className="h-3.5 w-3.5 text-[#8B6B2E]" />
                                    <span>Edit</span>
                                  </button>
                                  <ConfirmDeleteButton
                                    disabled={saving}
                                    label={isBuiltIn ? 'Hide' : 'Delete'}
                                    onConfirm={() =>
                                      handleHideOrDeleteId(
                                        a.id,
                                        isBuiltIn,
                                        deleteAchievementDoc,
                                        isBuiltIn ? 'Award hidden.' : 'Award deleted.'
                                      )
                                    }
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* ---- TEAM ---- */}
                  {tab === 'team' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-serif text-2xl font-semibold text-[#0F1E36]">
                            Faculty &amp; Student Team
                          </h3>
                          <p className="text-xs text-[#57534E]">
                            Update anyone&apos;s photo, role, wing, or add new council members.
                          </p>
                        </div>
                        {!teamFormOpen && (
                          <button
                            type="button"
                            onClick={openNewTeamForm}
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0F1E36] px-4 py-2 text-xs font-semibold text-[#FBF9F5] cursor-pointer"
                          >
                            <Plus className="h-4 w-4 text-[#E2C174]" />
                            <span>Add Member</span>
                          </button>
                        )}
                      </div>

                      {teamFormOpen ? (
                        <form
                          onSubmit={handleSaveTeam}
                          className="space-y-4 rounded-xl border border-[#0F1E36]/14 bg-white p-4 sm:p-5"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div>
                              <label className={LABEL_CLASS}>Full Name *</label>
                              <input
                                required
                                type="text"
                                value={teamForm.name}
                                onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })}
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Designation / Role *</label>
                              <input
                                required
                                type="text"
                                value={teamForm.role}
                                onChange={(e) => setTeamForm({ ...teamForm, role: e.target.value })}
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Group</label>
                              <select
                                value={teamForm.group}
                                onChange={(e) =>
                                  setTeamForm({
                                    ...teamForm,
                                    group: e.target.value as TeamGroup,
                                  })
                                }
                                className={INPUT_CLASS}
                              >
                                {TEAM_GROUPS.map((g) => (
                                  <option key={g} value={g}>
                                    {g}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Wing / Department</label>
                              <input
                                type="text"
                                value={teamForm.streamOrDept}
                                onChange={(e) =>
                                  setTeamForm({ ...teamForm, streamOrDept: e.target.value })
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Email</label>
                              <input
                                type="email"
                                value={teamForm.email}
                                onChange={(e) =>
                                  setTeamForm({ ...teamForm, email: e.target.value })
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                            <div>
                              <label className={LABEL_CLASS}>Office Hours</label>
                              <input
                                type="text"
                                value={teamForm.officeHours}
                                onChange={(e) =>
                                  setTeamForm({ ...teamForm, officeHours: e.target.value })
                                }
                                className={INPUT_CLASS}
                              />
                            </div>
                          </div>

                          <EasyImagePicker
                            label="Profile Photo"
                            value={teamForm.photo}
                            onChange={(photo) => setTeamForm({ ...teamForm, photo })}
                          />

                          <div>
                            <label className={LABEL_CLASS}>Portfolio / Short Bio *</label>
                            <textarea
                              required
                              rows={2}
                              value={teamForm.portfolio}
                              onChange={(e) =>
                                setTeamForm({ ...teamForm, portfolio: e.target.value })
                              }
                              className={INPUT_CLASS}
                            />
                          </div>

                          <div className="flex justify-end gap-2 pt-2 border-t border-[#0F1E36]/10">
                            <button
                              type="button"
                              onClick={() => setTeamFormOpen(false)}
                              className="min-h-[40px] rounded-lg border border-[#0F1E36]/15 px-4 text-xs font-semibold text-[#57534E] cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={saving}
                              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F1E36] px-5 text-xs font-semibold text-[#FBF9F5] cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5 text-[#E2C174]" />
                              <span>{editingTeamId ? 'Save Member' : 'Add Member'}</span>
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="relative">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
                            <input
                              type="text"
                              value={search}
                              onChange={(e) => setSearch(e.target.value)}
                              placeholder="Search team by name, role, or wing..."
                              className="w-full rounded-lg border border-[#0F1E36]/15 bg-white pl-9 pr-3 py-2 text-sm text-[#0F1E36] focus:border-[#8B6B2E] focus:outline-none"
                            />
                          </div>
                          <div className="divide-y divide-[#0F1E36]/10 rounded-xl border border-[#0F1E36]/12 bg-white">
                            {filteredTeam.map((m) => {
                              const isBuiltIn = !m.id.startsWith('tm-17');
                              return (
                                <div
                                  key={m.id}
                                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 p-3.5"
                                >
                                  <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-[#0F1E36] truncate">
                                      {m.name}
                                    </p>
                                    <p className="text-xs text-[#57534E] truncate">
                                      {m.role} · {m.streamOrDept}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => openEditTeamForm(m)}
                                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#0F1E36]/18 px-2.5 text-xs font-semibold text-[#0F1E36] hover:border-[#8B6B2E] cursor-pointer"
                                    >
                                      <Pencil className="h-3.5 w-3.5 text-[#8B6B2E]" />
                                      <span>Edit</span>
                                    </button>
                                    <ConfirmDeleteButton
                                      disabled={saving}
                                      label={isBuiltIn ? 'Hide' : 'Delete'}
                                      onConfirm={() =>
                                        handleHideOrDeleteId(
                                          m.id,
                                          isBuiltIn,
                                          deleteTeamMemberDoc,
                                          isBuiltIn ? 'Member hidden.' : 'Member deleted.'
                                        )
                                      }
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* ---- SITE BANNER & THEME ---- */}
                  {tab === 'site' && (
                    <form
                      onSubmit={handleSaveSiteSettings}
                      className="max-w-2xl space-y-5 rounded-xl border border-[#0F1E36]/14 bg-white p-5 sm:p-6"
                    >
                      <div>
                        <h3 className="font-serif text-2xl font-semibold text-[#0F1E36]">
                          Top Banner &amp; Site Theme
                        </h3>
                        <p className="text-xs text-[#57534E]">
                          Show an urgent announcement strip at the very top of the portal.
                        </p>
                      </div>

                      <label className="flex items-center justify-between gap-3 rounded-xl border border-[#0F1E36]/12 bg-[#FBF9F5] p-4 cursor-pointer">
                        <div>
                          <p className="text-sm font-semibold text-[#0F1E36]">
                            Show Top Announcement Banner
                          </p>
                          <p className="text-xs text-[#57534E]">
                            Toggle ON to display your message across the top of the website.
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={siteForm.announcementEnabled}
                          onChange={(e) =>
                            setSiteForm({ ...siteForm, announcementEnabled: e.target.checked })
                          }
                          className="h-5 w-5 accent-[#8B6B2E]"
                        />
                      </label>

                      <div>
                        <label className={LABEL_CLASS}>Banner Message</label>
                        <input
                          type="text"
                          maxLength={200}
                          value={siteForm.announcementText}
                          onChange={(e) =>
                            setSiteForm({ ...siteForm, announcementText: e.target.value })
                          }
                          placeholder="e.g., Registrations open for Beach Cleanup Drive — 25 Jan!"
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className={LABEL_CLASS}>Button Label</label>
                          <input
                            type="text"
                            maxLength={40}
                            value={siteForm.announcementLinkLabel}
                            onChange={(e) =>
                              setSiteForm({ ...siteForm, announcementLinkLabel: e.target.value })
                            }
                            className={INPUT_CLASS}
                          />
                        </div>
                        <div>
                          <label className={LABEL_CLASS}>Button Links To</label>
                          <select
                            value={siteForm.announcementTarget}
                            onChange={(e) =>
                              setSiteForm({
                                ...siteForm,
                                announcementTarget: e.target.value as AnnouncementTarget,
                              })
                            }
                            className={INPUT_CLASS}
                          >
                            {ANNOUNCEMENT_TARGETS.map((t) => (
                              <option key={t.value} value={t.value}>
                                {t.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className={LABEL_CLASS}>Portal Accent Theme</label>
                        <div className="mt-2 grid grid-cols-2 gap-2.5">
                          {(
                            [
                              ['heritage', 'Heritage Navy & Gold'],
                              ['convocation', 'Convocation Edition'],
                            ] as [EventThemeMode, string][]
                          ).map(([mode, title]) => (
                            <button
                              key={mode}
                              type="button"
                              onClick={() => setSiteForm({ ...siteForm, eventThemeMode: mode })}
                              className={`min-h-[42px] rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
                                siteForm.eventThemeMode === mode
                                  ? 'border-[#0F1E36] bg-[#0F1E36] text-[#E2C174]'
                                  : 'border-[#0F1E36]/15 bg-[#FBF9F5] text-[#57534E]'
                              }`}
                            >
                              {title}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#0F1E36]/10">
                        {siteMeta.hiddenIds.length > 0 ? (
                          <button
                            type="button"
                            onClick={handleRestoreAllHidden}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B6B2E] hover:underline cursor-pointer"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Restore {siteMeta.hiddenIds.length} Hidden Items</span>
                          </button>
                        ) : (
                          <span />
                        )}
                        <button
                          type="submit"
                          disabled={saving}
                          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#0F1E36] px-5 text-xs font-semibold text-[#FBF9F5] hover:bg-[#193053] cursor-pointer"
                        >
                          <Check className="h-4 w-4 text-[#E2C174]" />
                          <span>Save Banner &amp; Theme</span>
                        </button>
                      </div>
                    </form>
                  )}

                  {/* ---- ENROLLMENTS INBOX ---- */}
                  {tab === 'enrollments' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <h3 className="font-serif text-2xl font-semibold text-[#0F1E36]">
                            Student Enrollments Inbox
                          </h3>
                          <p className="text-xs text-[#57534E]">
                            Private admin-only list of volunteer applications.
                          </p>
                        </div>
                        {enrollments.length > 0 && (
                          <button
                            type="button"
                            onClick={handleExportCsv}
                            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#0F1E36]/18 bg-white px-3.5 text-xs font-semibold text-[#0F1E36] hover:border-[#8B6B2E] cursor-pointer"
                          >
                            <Download className="h-3.5 w-3.5 text-[#8B6B2E]" />
                            <span>Download CSV</span>
                          </button>
                        )}
                      </div>

                      {!enrollmentsLoaded ? (
                        <div className="flex items-center justify-center py-12">
                          <Loader2 className="h-6 w-6 animate-spin text-[#8B6B2E]" />
                        </div>
                      ) : enrollments.length === 0 ? (
                        <div className="rounded-xl border border-[#0F1E36]/12 bg-white p-8 text-center text-sm text-[#57534E]">
                          No student enrollments received yet.
                        </div>
                      ) : (
                        <div className="divide-y divide-[#0F1E36]/10 rounded-xl border border-[#0F1E36]/12 bg-white">
                          {enrollments.map((row) => (
                            <div
                              key={row.id}
                              className="flex flex-wrap items-center justify-between gap-3 p-4"
                            >
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-semibold text-[#0F1E36]">
                                  {row.fullName}{' '}
                                  <span className="font-mono text-xs font-normal text-[#8B6B2E]">
                                    ({row.stream} · {row.rollNumber})
                                  </span>
                                </p>
                                <p className="text-xs text-[#57534E]">
                                  {row.projectTrack} · {row.email} · {row.phone}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <select
                                  value={row.status}
                                  onChange={async (e) => {
                                    const next = e.target.value as EnrollmentStatus;
                                    try {
                                      await updateEnrollmentStatus(row.id, next);
                                      setEnrollments((prev) =>
                                        prev.map((r) =>
                                          r.id === row.id ? { ...r, status: next } : r
                                        )
                                      );
                                      onNotify(`Marked as ${next}`);
                                    } catch (err) {
                                      setFormError(getFriendlyErrorMessage(err));
                                    }
                                  }}
                                  className="h-9 rounded-lg border border-[#0F1E36]/18 bg-[#FBF9F5] px-2 text-xs font-semibold text-[#0F1E36]"
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Verified">Verified</option>
                                  <option value="Archived">Archived</option>
                                </select>
                                <ConfirmDeleteButton
                                  onConfirm={async () => {
                                    await deleteEnrollmentDoc(row.id);
                                    setEnrollments((prev) => prev.filter((r) => r.id !== row.id));
                                    onNotify('Enrollment deleted.');
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* ---- CO-ADMINS (Bootstrap Admin Only) ---- */}
                  {tab === 'admins' && isBootstrapAdmin && (
                    <div className="max-w-2xl space-y-5">
                      <div>
                        <h3 className="font-serif text-2xl font-semibold text-[#0F1E36]">
                          Co-Admins Access
                        </h3>
                        <p className="text-xs text-[#57534E]">
                          Primary admin ({BOOTSTRAP_ADMIN_EMAIL}) always has access. Add teammates
                          below so they can edit events &amp; photos too.
                        </p>
                      </div>

                      <form
                        onSubmit={handleAddAdmin}
                        className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-[#0F1E36]/14 bg-white p-4"
                      >
                        <input
                          required
                          type="text"
                          value={newAdmin.uid}
                          onChange={(e) => setNewAdmin({ ...newAdmin, uid: e.target.value })}
                          placeholder="Firebase Auth UID"
                          className={INPUT_CLASS}
                        />
                        <input
                          required
                          type="email"
                          value={newAdmin.email}
                          onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                          placeholder="Google Email"
                          className={INPUT_CLASS}
                        />
                        <input
                          required
                          type="text"
                          value={newAdmin.label}
                          onChange={(e) => setNewAdmin({ ...newAdmin, label: e.target.value })}
                          placeholder="Name / Role (e.g., SM)"
                          className={INPUT_CLASS}
                        />
                        <button
                          type="submit"
                          disabled={saving}
                          className="sm:col-span-3 inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[#0F1E36] text-xs font-semibold text-[#FBF9F5] cursor-pointer"
                        >
                          <UserPlus className="h-4 w-4 text-[#E2C174]" />
                          <span>Grant Admin Access</span>
                        </button>
                      </form>

                      {!adminsLoaded ? (
                        <Loader2 className="h-5 w-5 animate-spin text-[#8B6B2E]" />
                      ) : (
                        <div className="divide-y divide-[#0F1E36]/10 rounded-xl border border-[#0F1E36]/12 bg-white">
                          {admins.length === 0 ? (
                            <p className="p-4 text-xs text-[#57534E]">
                              No co-admins added yet.
                            </p>
                          ) : (
                            admins.map((a) => (
                              <div
                                key={a.uid}
                                className="flex items-center justify-between gap-3 p-3.5"
                              >
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-[#0F1E36]">
                                    {a.label} ({a.email})
                                  </p>
                                  <p className="font-mono text-[11px] text-[#57534E] truncate">
                                    {a.uid}
                                  </p>
                                </div>
                                <ConfirmDeleteButton
                                  label="Remove"
                                  onConfirm={async () => {
                                    await deleteAdminMemberDoc(a.uid);
                                    setAdmins((prev) => prev.filter((x) => x.uid !== a.uid));
                                    onNotify('Co-admin removed.');
                                  }}
                                />
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
