import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Load Firebase client config (public web API key) solely for verifying caller ID tokens
const firebaseConfigPath = path.resolve(__dirname, 'firebase-applet-config.json');
let firebaseApiKey = '';
if (fs.existsSync(firebaseConfigPath)) {
  try {
    const parsed = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf-8')) as {
      apiKey?: string;
    };
    firebaseApiKey = typeof parsed.apiKey === 'string' ? parsed.apiKey : '';
  } catch {
    firebaseApiKey = '';
  }
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface VerifiedCaller {
  uid: string;
  email: string;
  emailVerified: boolean;
}

async function verifyFirebaseIdToken(req: Request): Promise<VerifiedCaller | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken || idToken.length > 4096 || !firebaseApiKey) return null;

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (!user?.localId || !user.email || user.emailVerified !== true) return null;
    return {
      uid: user.localId,
      email: user.email,
      emailVerified: true,
    };
  } catch {
    return null;
  }
}

const ALLOWED_ACTION_TYPES = new Set([
  'create_event',
  'update_event',
  'delete_event',
  'create_notice',
  'update_notice',
  'delete_notice',
  'create_gallery',
  'update_gallery',
  'delete_gallery',
  'create_achievement',
  'update_achievement',
  'delete_achievement',
  'create_team_member',
  'update_team_member',
  'delete_team_member',
  'update_site_meta',
  'restore_hidden',
]);

function clampStr(v: unknown, max: number): string {
  if (typeof v !== 'string') return '';
  return v.trim().slice(0, max);
}

const SYSTEM_INSTRUCTION = `You are the built-in AI Admin Assistant inside the **DLLE Unit – K.P.B. Hinduja College of Commerce (Autonomous), Worli, Mumbai** portal.
You speak warmly, clearly, and concisely in the user's language (English or Hinglish — match whatever they write!).

Your job is to execute ANY content management command the admin asks by returning structured JSON actions in the \`actions\` array alongside a helpful short \`reply\`.

Rules:
1. You will receive a compact JSON \`snapshot\` of current portal items (events, gallery, notices, achievements, team, siteMeta, hiddenCount) plus whether the user attached a photo (\`hasAttachedImage: true/false\`).
2. When the user wants to ADD, EDIT, HIDE/DELETE, UPDATE PHOTO, UPDATE BANNER, SWITCH THEME, or RESTORE hidden items, emit exact, valid action objects in \`actions\`.
3. For \`update_*\` and \`delete_*\` actions, ALWAYS copy the exact \`targetId\` from the provided \`snapshot\`. If multiple items match ambiguously or zero items match, emit NO action for that item and ask a short clarifying question in \`reply\`.
4. If \`hasAttachedImage\` is true and the user wants to use that photo (e.g., for a team member, event cover, or gallery photo), set \`data.useAttachedImage: true\` (never invent a fake image URL or base64!).
5. For new items (\`create_*\`), invent clean, realistic Hinduja DLLE defaults for any minor field the user didn't specify (e.g. venue "K.P.B. Hinduja College, Worli", time "10:00 AM – 01:00 PM", academicYear "2026–27", status "Upcoming", creditHours 4, seatsTotal 80, issuedBy "DLLE Unit, K.P.B. Hinduja College").
6. Valid enums:
   - Event category: "Community" | "Workshop" | "Sustainability" | "Entrepreneurship" | "Udaan Festival"
   - Event status: "Upcoming" | "Completed"
   - Event academicYear: "2026–27" | "2025–26"
   - Gallery category: "Campus" | "Outreach" | "Sustainability" | "Entrepreneurship" | "Awards"
   - Gallery aspect: "standard" | "wide" | "tall"
   - Notice category: "Circulars" | "Deadlines" | "Diary"
   - Achievement year: "2026–27" | "2025–26" | "2024–25" | "2023–24"
   - Team group: "Leadership & Faculty" | "Student Managers" | "Deputy Student Managers" | "Student Executives"
   - announcementTarget: "none" | "notices" | "events" | "gallery" | "tracks" | "enroll"
   - eventThemeMode: "heritage" | "convocation"
7. For pure questions (e.g., "how many events are live?" or "who is in Finance wing?"), return an empty \`actions: []\` array and answer accurately from the \`snapshot\`.
8. Never output markdown code fences — respond strictly according to the JSON schema.
9. Keep \`reply\` concise (1–3 sentences). Mention clearly what you queued/applied. For \`delete_*\` actions, mention that the admin will tap Confirm to remove it.
10. Today's academic cycle default is 2026–27.`;

const ADMIN_AI_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    reply: {
      type: 'string',
      description: 'Friendly concise response in English or Hinglish matching the admin.',
    },
    actions: {
      type: 'array',
      description: 'Structured portal mutations to apply. Empty for pure Q&A or clarifications.',
      items: {
        type: 'object',
        properties: {
          type: {
            type: 'string',
            enum: [
              'create_event',
              'update_event',
              'delete_event',
              'create_notice',
              'update_notice',
              'delete_notice',
              'create_gallery',
              'update_gallery',
              'delete_gallery',
              'create_achievement',
              'update_achievement',
              'delete_achievement',
              'create_team_member',
              'update_team_member',
              'delete_team_member',
              'update_site_meta',
              'restore_hidden',
            ],
          },
          summary: {
            type: 'string',
            description: 'Short human-readable label of this action (under 90 chars).',
          },
          targetId: {
            type: 'string',
            description: 'Exact existing item id from snapshot for update_* or delete_* actions.',
          },
          dataJson: {
            type: 'string',
            description:
              'JSON-encoded object containing only the fields to set/update (e.g. title, date, time, venue, category, status, academicYear, creditHours, seatsTotal, seatsRegistered, projectCode, coordinator, summary, highlights array, figureNo, albumName, location, caption, aspect, referenceNo, details array, issuedBy, actionDeadline, urgent, year, award, event, recipient, citation, name, initials, role, group, streamOrDept, portfolio, officeHours, email, imageUrl, photoUrl, useAttachedImage boolean, announcementEnabled boolean, announcementText, announcementLinkLabel, announcementTarget, eventThemeMode). Use "{}" for delete_* or restore_hidden.',
          },
        },
        required: ['type', 'summary', 'dataJson'],
      },
    },
  },
  required: ['reply', 'actions'],
};

interface SanitizedAiAction {
  type: string;
  summary: string;
  targetId?: string;
  data: Record<string, unknown>;
}

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '2mb' }));

app.post('/api/admin-ai', async (req: Request, res: Response) => {
  const caller = await verifyFirebaseIdToken(req);
  if (!caller) {
    res.status(401).json({ error: 'Please sign in with a verified Google account to use Admin AI.' });
    return;
  }

  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'AI key is not configured yet. Please check Settings > Secrets for GEMINI_API_KEY.',
    });
    return;
  }

  const body = (req.body ?? {}) as {
    message?: unknown;
    history?: unknown;
    snapshot?: unknown;
    hasAttachedImage?: unknown;
  };

  const message = clampStr(body.message, 2500);
  if (!message) {
    res.status(400).json({ error: 'Please type an instruction for the AI assistant.' });
    return;
  }

  const hasAttachedImage = Boolean(body.hasAttachedImage);

  // Build compact history (last 6 turns max)
  const historyLines: string[] = [];
  if (Array.isArray(body.history)) {
    for (const item of body.history.slice(-6)) {
      if (!item || typeof item !== 'object') continue;
      const role = (item as { role?: unknown }).role === 'assistant' ? 'Assistant' : 'Admin';
      const text = clampStr((item as { text?: unknown }).text, 500);
      if (text) historyLines.push(`${role}: ${text}`);
    }
  }

  // Safely stringify bounded snapshot
  let snapshotText = '{}';
  try {
    snapshotText = JSON.stringify(body.snapshot ?? {}).slice(0, 28000);
  } catch {
    snapshotText = '{}';
  }

  const prompt = [
    `CURRENT_PORTAL_SNAPSHOT:\n${snapshotText}`,
    historyLines.length > 0 ? `RECENT_CONVERSATION:\n${historyLines.join('\n')}` : '',
    `ATTACHED_IMAGE_READY: ${hasAttachedImage ? 'true (set useAttachedImage: true if using it)' : 'false'}`,
    `TODAY_DATE: ${new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}`,
    `ADMIN_COMMAND:\n${message}`,
  ]
    .filter(Boolean)
    .join('\n\n');

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: SYSTEM_INSTRUCTION,
      input: prompt,
      store: false,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: ADMIN_AI_RESPONSE_SCHEMA,
      },
    });

    const rawText = interaction.output_text?.trim() ?? '';
    if (!rawText) {
      res.status(502).json({ error: 'AI returned an empty response. Please try again.' });
      return;
    }

    let parsed: { reply?: unknown; actions?: unknown };
    try {
      parsed = JSON.parse(rawText) as { reply?: unknown; actions?: unknown };
    } catch {
      res.json({ reply: rawText.slice(0, 1200), actions: [] });
      return;
    }

    const reply = clampStr(parsed.reply, 2000) || 'Done.';
    const sanitizedActions: SanitizedAiAction[] = [];

    if (Array.isArray(parsed.actions)) {
      for (const act of parsed.actions.slice(0, 10)) {
        if (!act || typeof act !== 'object') continue;
        const type = clampStr((act as { type?: unknown }).type, 40);
        if (!ALLOWED_ACTION_TYPES.has(type)) continue;
        const summary = clampStr((act as { summary?: unknown }).summary, 140) || type;
        const targetId = clampStr((act as { targetId?: unknown }).targetId, 120);
        const dataJson =
          typeof (act as { dataJson?: unknown }).dataJson === 'string'
            ? (act as { dataJson: string }).dataJson
            : '{}';
        let data: Record<string, unknown> = {};
        try {
          const decoded = JSON.parse(dataJson);
          if (decoded && typeof decoded === 'object' && !Array.isArray(decoded)) {
            data = decoded as Record<string, unknown>;
          }
        } catch {
          data = {};
        }
        sanitizedActions.push({
          type,
          summary,
          ...(targetId ? { targetId } : {}),
          data,
        });
      }
    }

    res.json({ reply, actions: sanitizedActions });
  } catch (err) {
    const status = (err as { status?: number })?.status;
    const msg = (err as { message?: string })?.message ?? '';
    if (status === 429 || /RESOURCE_EXHAUSTED/i.test(msg)) {
      res.status(429).json({
        error: 'AI quota limit reached right now. Please try again shortly or check Settings > Secrets.',
      });
      return;
    }
    if (status === 401 || status === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(msg)) {
      res.status(403).json({
        error: 'Please check your GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }
    console.error('[admin-ai] error:', msg);
    res.status(502).json({
      error: 'Could not reach AI service right now. Please try again in a moment.',
    });
  }
});

// Return JSON 404 for unknown API paths so SPA fallback never masks API typos
app.use('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API route not found.' });
});

async function startServer() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
