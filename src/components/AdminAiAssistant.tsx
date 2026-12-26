import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertCircle,
  Bot,
  Check,
  ImagePlus,
  Loader2,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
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
  AnnouncementTarget,
  deleteAchievementDoc,
  deleteEventDoc,
  deleteGalleryDoc,
  deleteNoticeDoc,
  deleteTeamMemberDoc,
  EventThemeMode,
  saveAchievementDoc,
  saveEventDoc,
  saveGalleryDoc,
  saveHiddenIds,
  saveNoticeDoc,
  saveSiteAnnouncement,
  saveTeamMemberDoc,
  SiteMetaData,
} from '../lib/dlleStore';
import { compressImageFile, sanitizeImageUrl } from '../lib/imageUtils';

export interface AiActionPayload {
  type:
    | 'create_event'
    | 'update_event'
    | 'delete_event'
    | 'create_notice'
    | 'update_notice'
    | 'delete_notice'
    | 'create_gallery'
    | 'update_gallery'
    | 'delete_gallery'
    | 'create_achievement'
    | 'update_achievement'
    | 'delete_achievement'
    | 'create_team_member'
    | 'update_team_member'
    | 'delete_team_member'
    | 'update_site_meta'
    | 'restore_hidden';
  summary: string;
  targetId?: string;
  data: Record<string, unknown>;
}

type ActionExecStatus = 'pending' | 'applying' | 'applied' | 'skipped' | 'error';

interface TrackedAction extends AiActionPayload {
  key: string;
  status: ActionExecStatus;
  attachedImage?: string;
  errorMsg?: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  imagePreview?: string;
  actions?: TrackedAction[];
}

interface AdminAiAssistantProps {
  user: User;
  events: EventItem[];
  gallery: GalleryItem[];
  notices: NoticeItem[];
  achievements: AchievementItem[];
  team: TeamMember[];
  siteMeta: SiteMetaData;
  onRefreshAll: () => void;
  onNotify: (msg: string) => void;
}

const VALID_EVENT_CATS: EventCategory[] = [
  'Community',
  'Workshop',
  'Sustainability',
  'Entrepreneurship',
  'Udaan Festival',
];
const VALID_GALLERY_CATS: GalleryItem['category'][] = [
  'Campus',
  'Outreach',
  'Sustainability',
  'Entrepreneurship',
  'Awards',
];
const VALID_NOTICE_CATS: NoticeCategory[] = ['Circulars', 'Deadlines', 'Diary'];
const VALID_ACH_YEARS: AchievementItem['year'][] = ['2026–27', '2025–26', '2024–25', '2023–24'];
const VALID_TEAM_GROUPS: TeamGroup[] = [
  'Leadership & Faculty',
  'Student Managers',
  'Deputy Student Managers',
  'Student Executives',
];
const VALID_TARGETS: AnnouncementTarget[] = [
  'none',
  'notices',
  'events',
  'gallery',
  'tracks',
  'enroll',
];

const QUICK_PROMPTS = [
  'Naya event add karo: Blood Donation Camp, 28 Jan 2027, College Auditorium, 4 hours',
  'Top banner ON karo: Admissions open for DLLE 2026–27 batch!',
  'Notice post karo: Project diary submission last date 15 Feb 2027',
  'Portal par abhi kitne events, notices aur team members live hain?',
];

function asString(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v.trim() : fallback;
}

function asNumber(v: unknown, fallback: number): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function asStringArray(v: unknown, fallback: string[] = []): string[] {
  if (!Array.isArray(v)) return fallback;
  return v.map((x) => (typeof x === 'string' ? x.trim() : '')).filter(Boolean);
}

function makeInitials(name: string): string {
  return (
    name
      .replace(/^(Dr\.|Prof\.|Mr\.|Ms\.|Mrs\.)\s*/i, '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || 'DL'
  );
}

function isDestructiveAction(type: AiActionPayload['type']): boolean {
  return type.startsWith('delete_');
}

export function AdminAiAssistant({
  user,
  events,
  gallery,
  notices,
  achievements,
  team,
  siteMeta,
  onRefreshAll,
  onNotify,
}: AdminAiAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Namaste! Main aapka DLLE Admin AI hoon. Simple English ya Hinglish me bolo — naya event add karna ho, notice post karna ho, kisi ki photo/role update karni ho, ya top banner change karna ho, main seedha website par kar dunga.',
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [autoApply, setAutoApply] = useState(true);
  const [attachedImage, setAttachedImage] = useState<string>('');
  const [compressing, setCompressing] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const fileRef = useRef<HTMLInputElement | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, sending]);

  const buildSnapshot = () => ({
    siteMeta: {
      announcementEnabled: siteMeta.announcementEnabled,
      announcementText: siteMeta.announcementText,
      announcementLinkLabel: siteMeta.announcementLinkLabel,
      announcementTarget: siteMeta.announcementTarget,
      eventThemeMode: siteMeta.eventThemeMode,
      hiddenCount: siteMeta.hiddenIds.length,
    },
    events: events.slice(0, 80).map((e) => ({
      id: e.id,
      title: e.title,
      academicYear: e.academicYear ?? '2026–27',
      category: e.category,
      status: e.status,
      date: e.date,
      venue: e.venue,
      creditHours: e.creditHours,
    })),
    notices: notices.slice(0, 40).map((n) => ({
      id: n.id,
      referenceNo: n.referenceNo,
      title: n.title,
      category: n.category,
      date: n.date,
      urgent: Boolean(n.urgent),
    })),
    gallery: gallery.slice(0, 60).map((g) => ({
      id: g.id,
      title: g.title,
      albumName: g.albumName ?? '',
      category: g.category,
      date: g.date,
    })),
    achievements: achievements.slice(0, 40).map((a) => ({
      id: a.id,
      year: a.year,
      award: a.award,
      event: a.event,
      recipient: a.recipient,
    })),
    team: team.slice(0, 80).map((m) => ({
      id: m.id,
      name: m.name,
      role: m.role,
      group: m.group,
      streamOrDept: m.streamOrDept,
      email: m.email,
    })),
  });

  const executeSingleAction = async (action: TrackedAction): Promise<void> => {
    const d = action.data ?? {};
    const imageFromPayload = action.attachedImage && d.useAttachedImage ? action.attachedImage : '';
    const safeUrlOrAttached = (rawUrl: unknown): string => {
      if (imageFromPayload) return imageFromPayload;
      if (typeof rawUrl === 'string' && rawUrl.trim()) {
        return sanitizeImageUrl(rawUrl.trim()) || '';
      }
      return '';
    };

    switch (action.type) {
      case 'create_event': {
        const title = asString(d.title);
        if (!title) throw new Error('Event title is missing.');
        const category = VALID_EVENT_CATS.includes(d.category as EventCategory)
          ? (d.category as EventCategory)
          : 'Community';
        const status = d.status === 'Completed' ? 'Completed' : 'Upcoming';
        const academicYear = d.academicYear === '2025–26' ? '2025–26' : '2026–27';
        const img = safeUrlOrAttached(d.imageUrl ?? d.image);
        await saveEventDoc({
          title,
          academicYear,
          category,
          status,
          date:
            asString(d.date) ||
            new Date().toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            }),
          time: asString(d.time, '10:00 AM – 01:00 PM'),
          venue: asString(d.venue, 'K.P.B. Hinduja College, Worli'),
          creditHours: Math.max(1, Math.min(120, Math.round(asNumber(d.creditHours, 4)))),
          seatsTotal: Math.max(1, Math.min(5000, Math.round(asNumber(d.seatsTotal, 80)))),
          seatsRegistered: Math.max(0, Math.round(asNumber(d.seatsRegistered, 0))),
          projectCode: asString(
            d.projectCode,
            `DLLE-${academicYear === '2025–26' ? '2526' : '2627'}-${String(events.length + 1).padStart(2, '0')}`
          ),
          coordinator: asString(d.coordinator, 'DLLE Faculty & Council'),
          ...(img ? { image: img } : {}),
          summary: asString(d.summary, `${title} organized by DLLE Unit, K.P.B. Hinduja College.`),
          highlights: asStringArray(d.highlights, ['Organized by DLLE Unit, Hinduja College']),
        });
        return;
      }

      case 'update_event': {
        const existing = events.find((e) => e.id === action.targetId);
        if (!existing) throw new Error('Event not found.');
        const newImg = safeUrlOrAttached(d.imageUrl ?? d.image);
        await saveEventDoc(
          {
            title: asString(d.title, existing.title),
            academicYear:
              d.academicYear === '2025–26' || d.academicYear === '2026–27'
                ? d.academicYear
                : existing.academicYear ?? '2026–27',
            category: VALID_EVENT_CATS.includes(d.category as EventCategory)
              ? (d.category as EventCategory)
              : existing.category,
            status:
              d.status === 'Completed' || d.status === 'Upcoming' ? d.status : existing.status,
            date: asString(d.date, existing.date),
            time: asString(d.time, existing.time),
            venue: asString(d.venue, existing.venue),
            creditHours: Math.max(
              1,
              Math.min(120, Math.round(asNumber(d.creditHours, existing.creditHours)))
            ),
            seatsTotal: Math.max(
              1,
              Math.min(5000, Math.round(asNumber(d.seatsTotal, existing.seatsTotal)))
            ),
            seatsRegistered: Math.max(
              0,
              Math.round(asNumber(d.seatsRegistered, existing.seatsRegistered))
            ),
            projectCode: asString(d.projectCode, existing.projectCode),
            coordinator: asString(d.coordinator, existing.coordinator),
            image: newImg || existing.image,
            galleryImages: existing.galleryImages,
            figureLabel: existing.figureLabel,
            summary: asString(d.summary, existing.summary),
            highlights:
              Array.isArray(d.highlights) && d.highlights.length > 0
                ? asStringArray(d.highlights, existing.highlights)
                : existing.highlights,
          },
          existing.id
        );
        return;
      }

      case 'delete_event': {
        if (!action.targetId) throw new Error('Missing event ID.');
        if (!action.targetId.startsWith('ev-17')) {
          await saveHiddenIds(
            Array.from(new Set([...siteMeta.hiddenIds, action.targetId])),
            siteMeta.seeded
          );
        } else {
          await deleteEventDoc(action.targetId);
        }
        return;
      }

      case 'create_notice': {
        const title = asString(d.title);
        if (!title) throw new Error('Notice title is missing.');
        await saveNoticeDoc({
          referenceNo: asString(
            d.referenceNo,
            `DLLE/2026-27/${String(notices.length + 1).padStart(2, '0')}`
          ),
          title,
          category: VALID_NOTICE_CATS.includes(d.category as NoticeCategory)
            ? (d.category as NoticeCategory)
            : 'Circulars',
          date:
            asString(d.date) ||
            new Date().toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            }),
          summary: asString(d.summary, title),
          details: asStringArray(d.details, [asString(d.summary, title)]),
          issuedBy: asString(d.issuedBy, 'DLLE Unit, K.P.B. Hinduja College'),
          actionDeadline: asString(d.actionDeadline),
          urgent: Boolean(d.urgent),
        });
        return;
      }

      case 'update_notice': {
        const existing = notices.find((n) => n.id === action.targetId);
        if (!existing) throw new Error('Notice not found.');
        await saveNoticeDoc(
          {
            referenceNo: asString(d.referenceNo, existing.referenceNo),
            title: asString(d.title, existing.title),
            category: VALID_NOTICE_CATS.includes(d.category as NoticeCategory)
              ? (d.category as NoticeCategory)
              : existing.category,
            date: asString(d.date, existing.date),
            summary: asString(d.summary, existing.summary),
            details:
              Array.isArray(d.details) && d.details.length > 0
                ? asStringArray(d.details, existing.details)
                : existing.details,
            issuedBy: asString(d.issuedBy, existing.issuedBy),
            actionDeadline: asString(d.actionDeadline, existing.actionDeadline ?? ''),
            urgent: typeof d.urgent === 'boolean' ? d.urgent : Boolean(existing.urgent),
          },
          existing.id
        );
        return;
      }

      case 'delete_notice': {
        if (!action.targetId) throw new Error('Missing notice ID.');
        if (!action.targetId.startsWith('nt-17')) {
          await saveHiddenIds(
            Array.from(new Set([...siteMeta.hiddenIds, action.targetId])),
            siteMeta.seeded
          );
        } else {
          await deleteNoticeDoc(action.targetId);
        }
        return;
      }

      case 'create_gallery': {
        const img = safeUrlOrAttached(d.imageUrl ?? d.image);
        if (!img) {
          throw new Error('Attach a photo (or provide an HTTPS image link) to upload to Gallery.');
        }
        await saveGalleryDoc({
          figureNo: asString(d.figureNo, `Fig. ${gallery.length + 1}`),
          title: asString(d.title, 'DLLE Campus Moment'),
          albumName: asString(d.albumName, 'Campus Archive 2026–27'),
          category: VALID_GALLERY_CATS.includes(d.category as GalleryItem['category'])
            ? (d.category as GalleryItem['category'])
            : 'Campus',
          date:
            asString(d.date) ||
            new Date().toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            }),
          location: asString(d.location, 'Worli Campus, Mumbai'),
          caption: asString(d.caption, asString(d.title, 'DLLE Unit, K.P.B. Hinduja College')),
          image: img,
          aspect: d.aspect === 'wide' ? 'wide' : 'standard',
        });
        return;
      }

      case 'update_gallery': {
        const existing = gallery.find((g) => g.id === action.targetId);
        if (!existing) throw new Error('Gallery photo not found.');
        const newImg = safeUrlOrAttached(d.imageUrl ?? d.image);
        await saveGalleryDoc(
          {
            figureNo: asString(d.figureNo, existing.figureNo),
            title: asString(d.title, existing.title),
            albumName: asString(d.albumName, existing.albumName ?? ''),
            category: VALID_GALLERY_CATS.includes(d.category as GalleryItem['category'])
              ? (d.category as GalleryItem['category'])
              : existing.category,
            date: asString(d.date, existing.date),
            location: asString(d.location, existing.location),
            caption: asString(d.caption, existing.caption),
            image: newImg || existing.image,
            aspect:
              d.aspect === 'wide' || d.aspect === 'standard' ? d.aspect : existing.aspect,
          },
          existing.id
        );
        return;
      }

      case 'delete_gallery': {
        if (!action.targetId) throw new Error('Missing photo ID.');
        if (!action.targetId.startsWith('gal-17')) {
          await saveHiddenIds(
            Array.from(new Set([...siteMeta.hiddenIds, action.targetId])),
            siteMeta.seeded
          );
        } else {
          await deleteGalleryDoc(action.targetId);
        }
        return;
      }

      case 'create_achievement': {
        const award = asString(d.award);
        if (!award) throw new Error('Achievement title is missing.');
        await saveAchievementDoc({
          year: VALID_ACH_YEARS.includes(d.year as AchievementItem['year'])
            ? (d.year as AchievementItem['year'])
            : '2026–27',
          award,
          event: asString(d.event, 'University of Mumbai DLLE'),
          recipient: asString(d.recipient, 'K.P.B. Hinduja College DLLE Unit'),
          category: asString(d.category, 'University Honour'),
          citation: asString(d.citation, award),
        });
        return;
      }

      case 'update_achievement': {
        const existing = achievements.find((a) => a.id === action.targetId);
        if (!existing) throw new Error('Achievement not found.');
        await saveAchievementDoc(
          {
            year: VALID_ACH_YEARS.includes(d.year as AchievementItem['year'])
              ? (d.year as AchievementItem['year'])
              : existing.year,
            award: asString(d.award, existing.award),
            event: asString(d.event, existing.event),
            recipient: asString(d.recipient, existing.recipient),
            category: asString(d.category, existing.category),
            citation: asString(d.citation, existing.citation),
          },
          existing.id
        );
        return;
      }

      case 'delete_achievement': {
        if (!action.targetId) throw new Error('Missing achievement ID.');
        if (!action.targetId.startsWith('ach-17')) {
          await saveHiddenIds(
            Array.from(new Set([...siteMeta.hiddenIds, action.targetId])),
            siteMeta.seeded
          );
        } else {
          await deleteAchievementDoc(action.targetId);
        }
        return;
      }

      case 'create_team_member': {
        const name = asString(d.name);
        if (!name) throw new Error('Member name is missing.');
        const img = safeUrlOrAttached(d.photoUrl ?? d.photo);
        await saveTeamMemberDoc({
          name,
          initials: asString(d.initials, makeInitials(name)).slice(0, 4).toUpperCase(),
          role: asString(d.role, 'Student Executive'),
          group: VALID_TEAM_GROUPS.includes(d.group as TeamGroup)
            ? (d.group as TeamGroup)
            : 'Student Executives',
          streamOrDept: asString(d.streamOrDept, 'Documents & Tech Wing'),
          portfolio: asString(d.portfolio, 'DLLE Unit Council Member'),
          officeHours: asString(d.officeHours, 'DLLE Student Desk · Mon – Sat'),
          email: asString(d.email, OFFICIAL_DLLE_EMAIL),
          photo: img,
          photoPosition: 'object-top',
        });
        return;
      }

      case 'update_team_member': {
        const existing = team.find((m) => m.id === action.targetId);
        if (!existing) throw new Error('Team member not found.');
        const newPhoto = safeUrlOrAttached(d.photoUrl ?? d.photo);
        await saveTeamMemberDoc(
          {
            name: asString(d.name, existing.name),
            initials: asString(d.initials, existing.initials).slice(0, 4).toUpperCase(),
            role: asString(d.role, existing.role),
            group: VALID_TEAM_GROUPS.includes(d.group as TeamGroup)
              ? (d.group as TeamGroup)
              : existing.group,
            streamOrDept: asString(d.streamOrDept, existing.streamOrDept),
            portfolio: asString(d.portfolio, existing.portfolio),
            officeHours: asString(d.officeHours, existing.officeHours),
            email: asString(d.email, existing.email),
            photo: newPhoto || existing.photo,
            photoPosition: existing.photoPosition ?? 'object-top',
          },
          existing.id
        );
        return;
      }

      case 'delete_team_member': {
        if (!action.targetId) throw new Error('Missing member ID.');
        if (!action.targetId.startsWith('tm-17')) {
          await saveHiddenIds(
            Array.from(new Set([...siteMeta.hiddenIds, action.targetId])),
            siteMeta.seeded
          );
        } else {
          await deleteTeamMemberDoc(action.targetId);
        }
        return;
      }

      case 'update_site_meta': {
        const nextMode: EventThemeMode =
          d.eventThemeMode === 'convocation' || d.eventThemeMode === 'heritage'
            ? d.eventThemeMode
            : siteMeta.eventThemeMode;
        const nextTarget: AnnouncementTarget = VALID_TARGETS.includes(
          d.announcementTarget as AnnouncementTarget
        )
          ? (d.announcementTarget as AnnouncementTarget)
          : siteMeta.announcementTarget;
        await saveSiteAnnouncement(
          {
            announcementEnabled:
              typeof d.announcementEnabled === 'boolean'
                ? d.announcementEnabled
                : siteMeta.announcementEnabled,
            announcementText: asString(d.announcementText, siteMeta.announcementText),
            announcementLinkLabel: asString(
              d.announcementLinkLabel,
              siteMeta.announcementLinkLabel || 'View Details'
            ),
            announcementTarget: nextTarget,
            eventThemeMode: nextMode,
          },
          siteMeta.seeded
        );
        return;
      }

      case 'restore_hidden': {
        await saveHiddenIds([], siteMeta.seeded);
        return;
      }
    }
  };

  const updateActionStatus = (
    msgId: string,
    actionKey: string,
    patch: Partial<TrackedAction>
  ) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id !== msgId
          ? m
          : {
              ...m,
              actions: m.actions?.map((a) => (a.key === actionKey ? { ...a, ...patch } : a)),
            }
      )
    );
  };

  const applyActionWithUi = async (msgId: string, action: TrackedAction) => {
    updateActionStatus(msgId, action.key, { status: 'applying', errorMsg: undefined });
    try {
      await executeSingleAction(action);
      updateActionStatus(msgId, action.key, { status: 'applied' });
      onRefreshAll();
      onNotify(`AI applied: ${action.summary}`);
    } catch (err) {
      const errMsg =
        err instanceof Error ? err.message : 'Could not apply this change.';
      updateActionStatus(msgId, action.key, { status: 'error', errorMsg: errMsg });
    }
  };

  const handleAttachPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorBanner(null);
    setCompressing(true);
    try {
      const { dataUrl } = await compressImageFile(file);
      setAttachedImage(dataUrl);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not read that image.');
    } finally {
      setCompressing(false);
    }
  };

  const handleSend = async (promptOverride?: string) => {
    const text = (promptOverride ?? input).trim();
    if (!text || sending) return;

    setErrorBanner(null);
    const currentImage = attachedImage;
    const userMsgId = `u-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      role: 'user',
      text,
      ...(currentImage ? { imagePreview: currentImage } : {}),
    };

    const nextHistory = [...messages, userMsg].slice(-6).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setAttachedImage('');
    setSending(true);

    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/admin-ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          message: text,
          history: nextHistory,
          snapshot: buildSnapshot(),
          hasAttachedImage: Boolean(currentImage),
        }),
      });

      const payload = (await res.json()) as {
        reply?: string;
        actions?: AiActionPayload[];
        error?: string;
      };

      if (!res.ok) {
        throw new Error(payload.error || 'AI request failed. Please try again.');
      }

      const msgId = `a-${Date.now()}`;
      const trackedActions: TrackedAction[] = (payload.actions ?? []).map((act, idx) => ({
        ...act,
        key: `${msgId}-${idx}`,
        status: 'pending',
        ...(currentImage ? { attachedImage: currentImage } : {}),
      }));

      setMessages((prev) => [
        ...prev,
        {
          id: msgId,
          role: 'assistant',
          text: payload.reply || 'Done.',
          actions: trackedActions,
        },
      ]);

      // Automatically apply safe (non-delete) actions when Auto-Apply is ON
      if (autoApply && trackedActions.length > 0) {
        for (const act of trackedActions) {
          if (!isDestructiveAction(act.type)) {
            await applyActionWithUi(msgId, act);
          }
        }
      }
    } catch (err) {
      const errMsg =
        err instanceof Error ? err.message : 'Something went wrong talking to Admin AI.';
      setErrorBanner(errMsg);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: errMsg,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void handleSend();
  };

  return (
    <div className="flex h-full min-h-[460px] flex-col gap-3">
      {/* Header strip with Auto-Apply toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D4AF60]/40 bg-[#FCF6E6]/80 px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0F1E36] text-[#E2C174]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="font-serif text-base sm:text-lg font-semibold text-[#0F1E36] leading-tight">
              AI Admin Assistant
            </h3>
            <p className="text-[11px] sm:text-xs text-[#57534E]">
              Type in English or Hinglish — AI adds &amp; updates everything on the live portal.
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 rounded-lg border border-[#0F1E36]/15 bg-white px-3 py-1.5 text-xs font-medium text-[#0F1E36] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={autoApply}
            onChange={(e) => setAutoApply(e.target.checked)}
            className="h-3.5 w-3.5 accent-[#0F1E36]"
          />
          <span>Auto-apply safe edits</span>
        </label>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-1.5">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={sending}
            onClick={() => void handleSend(q)}
            className="rounded-lg border border-[#0F1E36]/14 bg-white px-2.5 py-1.5 text-[11px] font-medium text-[#0F1E36] hover:border-[#8B6B2E]/60 hover:bg-[#FCF9F2] transition-colors cursor-pointer text-left disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Transcript */}
      <div className="flex-1 min-h-[260px] max-h-[50dvh] overflow-y-auto rounded-xl border border-[#0F1E36]/12 bg-[#FAF8F4] p-3 sm:p-4 space-y-3">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {m.role === 'assistant' && (
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0F1E36] text-[#E2C174] mt-0.5">
                <Bot className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            )}
            <div
              className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-[#0F1E36] text-[#FBF9F5]'
                  : 'border border-[#0F1E36]/12 bg-white text-[#1A1A1A]'
              }`}
            >
              {m.imagePreview && (
                <img
                  src={m.imagePreview}
                  alt="Attached upload"
                  className="mb-2 max-h-32 w-auto rounded-lg border border-white/20 object-cover"
                />
              )}
              <p className="whitespace-pre-wrap">{m.text}</p>

              {/* Action Execution Cards */}
              {m.actions && m.actions.length > 0 && (
                <div className="mt-2.5 space-y-2 border-t border-[#0F1E36]/10 pt-2.5">
                  {m.actions.map((act) => {
                    const destructive = isDestructiveAction(act.type);
                    return (
                      <div
                        key={act.key}
                        className={`rounded-xl border p-2.5 text-xs ${
                          act.status === 'applied'
                            ? 'border-[#15803D]/30 bg-[#F0FDF4] text-[#14532D]'
                            : act.status === 'error'
                              ? 'border-[#991B1B]/30 bg-[#FEF2F2] text-[#7F1D1D]'
                              : act.status === 'skipped'
                                ? 'border-[#0F1E36]/10 bg-[#F5F2EC] text-[#57534E]'
                                : destructive
                                  ? 'border-[#B45309]/35 bg-[#FFFBEB] text-[#78350F]'
                                  : 'border-[#8B6B2E]/35 bg-[#FCF9F2] text-[#0F1E36]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold flex items-center gap-1.5">
                            {act.status === 'applied' && (
                              <Check className="h-3.5 w-3.5 text-[#15803D] shrink-0" />
                            )}
                            {act.status === 'applying' && (
                              <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                            )}
                            {act.status === 'error' && (
                              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            )}
                            {act.status === 'pending' && destructive && (
                              <Trash2 className="h-3.5 w-3.5 shrink-0" />
                            )}
                            <span>{act.summary}</span>
                          </span>

                          {act.status === 'applied' && (
                            <span className="font-mono text-[10px] uppercase tracking-wider font-semibold">
                              Applied
                            </span>
                          )}
                          {act.status === 'skipped' && (
                            <span className="font-mono text-[10px] uppercase tracking-wider">
                              Skipped
                            </span>
                          )}
                          {act.status === 'pending' && (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => void applyActionWithUi(m.id, act)}
                                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                                  destructive
                                    ? 'bg-[#991B1B] text-white hover:bg-[#7F1D1D]'
                                    : 'bg-[#0F1E36] text-[#FBF9F5] hover:bg-[#1A3154]'
                                }`}
                              >
                                {destructive ? 'Confirm Remove' : 'Apply'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateActionStatus(m.id, act.key, { status: 'skipped' })
                                }
                                className="rounded-md border border-[#0F1E36]/20 bg-white px-2 py-1 text-[11px] font-medium text-[#57534E] hover:text-[#0F1E36] cursor-pointer"
                              >
                                Skip
                              </button>
                            </div>
                          )}
                        </div>
                        {act.errorMsg && (
                          <p className="mt-1 text-[11px] text-[#991B1B]">{act.errorMsg}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ))}

        {sending && (
          <div className="flex items-center gap-2 text-xs text-[#57534E]">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0F1E36] text-[#E2C174]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            </span>
            <span>Working on it…</span>
          </div>
        )}
        <div ref={scrollEndRef} />
      </div>

      {errorBanner && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-[#991B1B]/25 bg-[#FEF2F2] px-3 py-2 text-xs text-[#7F1D1D]">
          <span>{errorBanner}</span>
          <button
            type="button"
            onClick={() => setErrorBanner(null)}
            aria-label="Dismiss error"
            className="cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[#0F1E36]/18 bg-white p-2 shadow-xs"
      >
        {attachedImage && (
          <div className="mb-2 flex items-center gap-2 rounded-lg bg-[#F4EFE6] p-1.5">
            <img
              src={attachedImage}
              alt="Ready to send"
              className="h-12 w-12 rounded-md object-cover border border-[#0F1E36]/15"
            />
            <span className="text-xs text-[#0F1E36] flex-1 truncate">
              Photo attached — tell AI where to put it!
            </span>
            <button
              type="button"
              onClick={() => setAttachedImage('')}
              aria-label="Remove attached photo"
              className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-white text-[#57534E] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="flex items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => void handleAttachPhoto(e)}
            className="hidden"
          />
          <button
            type="button"
            disabled={compressing || sending}
            onClick={() => fileRef.current?.click()}
            title="Attach a photo"
            aria-label="Attach a photo"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#0F1E36]/15 bg-[#FBF9F5] text-[#0F1E36] hover:border-[#8B6B2E] transition-colors cursor-pointer disabled:opacity-50"
          >
            {compressing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Bolo kya update karna hai… (e.g. Naya event add karo)"
            className="flex-1 min-w-0 bg-transparent px-2 py-2 text-sm text-[#0F1E36] placeholder:text-[#78716C] focus:outline-none"
          />

          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[#0F1E36] px-4 text-xs sm:text-sm font-semibold text-[#FBF9F5] hover:bg-[#1A3154] disabled:opacity-45 transition-colors cursor-pointer"
          >
            <Send className="h-3.5 w-3.5 text-[#E2C174]" aria-hidden="true" />
            <span>Send</span>
          </button>
        </div>
      </form>
    </div>
  );
}
