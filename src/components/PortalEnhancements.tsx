import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Clock,
  Copy,
  Download,
  Eye,
  FileText,
  MapPin,
  Navigation,
  Printer,
  TrainFront,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECT_TRACK_DETAILS } from '../data/dlleData';
import { HeritageCrest, InstitutionalLogos } from './HeritageDecor';

export const WORLI_CAMPUS = {
  shortLine: 'Sadhana House, 570, Pandurang Budhkar Marg, Worli, Mumbai 400018',
  fullAddress:
    'K.P.B. Hinduja College of Commerce (Autonomous), Sadhana House, 570, Pandurang Budhkar Marg, Behind Mahindra Towers, Worli, Mumbai – 400018',
  deskHours: 'Mon – Sat · 10:00 AM – 04:00 PM',
  directionsUrl:
    'https://www.google.com/maps/search/?api=1&query=K.P.B.+Hinduja+College+of+Commerce+Sadhana+House+570+Pandurang+Budhkar+Marg+Worli+Mumbai+400018',
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildBrandedBrochureHtml(): string {
  const cards = PROJECT_TRACK_DETAILS.map(
    (p, idx) => `
      <article class="card">
        <div class="card-head">
          <span class="index">${String(idx + 1).padStart(2, '0')} · ${escapeHtml(p.code)}</span>
          <span class="group">${escapeHtml(p.categoryGroup)}</span>
        </div>
        <h3>${escapeHtml(p.name)}</h3>
        <p class="focus">${escapeHtml(p.focus)}</p>
        <p class="meta"><strong>Ideal for:</strong> ${escapeHtml(p.idealFor)}</p>
        <ul>
          ${p.activities.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}
        </ul>
      </article>`
  ).join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>DLLE Hinduja College — 10 Extension Projects Brochure</title>
  <style>
    :root { --navy:#0F1E36; --brass:#8B6B2E; --gold:#D4AF60; --paper:#FBF9F5; --ink:#1A1A1A; --muted:#57534E; }
    * { box-sizing:border-box; }
    body { margin:0; background:var(--paper); color:var(--ink); font-family:Georgia, "Times New Roman", serif; line-height:1.5; }
    .wrap { max-width:960px; margin:0 auto; padding:28px 24px 44px; }
    .hero { background:linear-gradient(180deg,#122442 0%,#0B172B 100%); color:#FBF9F5; border:1px solid rgba(212,175,96,.45); border-radius:12px; padding:28px 32px; display:flex; justify-content:space-between; gap:20px; align-items:flex-end; }
    .eyebrow { font-family:ui-monospace,monospace; font-size:11px; letter-spacing:.14em; text-transform:uppercase; color:#E2C174; margin:0 0 8px; }
    h1 { margin:0; font-size:28px; line-height:1.15; }
    .sub { margin:8px 0 0; font-family:system-ui,-apple-system,sans-serif; font-size:13px; color:rgba(251,249,245,.82); max-width:560px; }
    .print-btn { background:#D4AF60; color:#0F1E36; border:0; border-radius:6px; padding:10px 16px; font-family:system-ui,sans-serif; font-size:12px; font-weight:700; cursor:pointer; white-space:nowrap; }
    .grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px; margin-top:22px; }
    .card { background:#fff; border:1px solid rgba(15,30,54,.14); border-top:2.5px solid var(--gold); border-radius:10px; padding:16px 18px; break-inside:avoid; }
    .card-head { display:flex; justify-content:space-between; gap:8px; font-family:ui-monospace,monospace; font-size:10px; text-transform:uppercase; letter-spacing:.1em; color:var(--brass); }
    .group { color:var(--muted); }
    h3 { margin:6px 0; font-size:17px; color:var(--navy); }
    .focus { margin:0 0 8px; font-family:system-ui,sans-serif; font-size:12.5px; color:var(--ink); }
    .meta { margin:0 0 6px; font-family:system-ui,sans-serif; font-size:11.5px; color:var(--muted); }
    ul { margin:0; padding-left:16px; font-family:system-ui,sans-serif; font-size:11.5px; color:var(--muted); }
    li { margin-bottom:2px; }
    footer { margin-top:24px; border-top:1px solid rgba(15,30,54,.14); padding-top:14px; font-family:system-ui,sans-serif; font-size:11.5px; color:var(--muted); display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; }
    @media (max-width:720px) { .grid { grid-template-columns:1fr; } .hero { flex-direction:column; align-items:flex-start; } }
    @media print { body { background:#fff; } .print-btn { display:none; } .wrap { padding:0; } }
  </style>
</head>
<body>
  <div class="wrap">
    <header class="hero">
      <div>
        <p class="eyebrow">University of Mumbai · Department of Lifelong Learning &amp; Extension</p>
        <h1>10 Official Extension Work Projects</h1>
        <p class="sub">K.P.B. Hinduja College of Commerce (Autonomous), Worli, Mumbai — Official quick-reference brochure outlining project tracks, student profiles, and field activities.</p>
      </div>
      <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
    </header>
    <main class="grid">${cards}</main>
    <footer>
      <span>${escapeHtml(WORLI_CAMPUS.fullAddress)}</span>
      <span>DLLE Desk: ${escapeHtml(WORLI_CAMPUS.deskHours)}</span>
    </footer>
  </div>
</body>
</html>`;
}

function triggerHtmlBrochureDownload() {
  const blob = new Blob([buildBrandedBrochureHtml()], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'DLLE_Hinduja_10_Projects_Brochure.html';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function DownloadsAndCampusSection() {
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [brochureOpen, setBrochureOpen] = useState(false);
  const [printBlocked, setPrintBlocked] = useState(false);
  const printCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!brochureOpen) {
      setPrintBlocked(false);
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBrochureOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      printCleanupRef.current?.();
      printCleanupRef.current = null;
      document.body.classList.remove('printing-brochure');
    };
  }, [brochureOpen]);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(WORLI_CAMPUS.fullAddress);
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 2200);
    } catch {
      setCopiedAddress(false);
    }
  };

  const handlePrintBrochure = () => {
    setPrintBlocked(false);
    printCleanupRef.current?.();

    let beforePrintFired = false;
    let cleaned = false;

    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      window.clearTimeout(blockedTimer);
      window.clearTimeout(safetyTimer);
      window.removeEventListener('beforeprint', onBeforePrint);
      window.removeEventListener('afterprint', onAfterPrint);
      document.body.classList.remove('printing-brochure');
      if (printCleanupRef.current === cleanup) {
        printCleanupRef.current = null;
      }
    };

    const onBeforePrint = () => {
      beforePrintFired = true;
      window.clearTimeout(blockedTimer);
    };

    const onAfterPrint = () => {
      cleanup();
    };

    const blockedTimer = window.setTimeout(() => {
      if (!beforePrintFired) {
        setPrintBlocked(true);
        cleanup();
      }
    }, 800);

    const safetyTimer = window.setTimeout(cleanup, 60000);

    printCleanupRef.current = cleanup;
    window.addEventListener('beforeprint', onBeforePrint);
    window.addEventListener('afterprint', onAfterPrint);
    document.body.classList.add('printing-brochure');

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        try {
          window.print();
        } catch {
          setPrintBlocked(true);
          cleanup();
        }
      });
    });
  };

  return (
    <section
      id="resources"
      className="scroll-mt-16 border-t border-[#0F1E36]/10 heritage-linen-surface"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-22 space-y-14 sm:space-y-16">
        {/* Part A: Official Public Brochures & Overview */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#8B6B2E]">
                Official Brochures &amp; Campus Info
              </p>
              <h2 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold tracking-[-0.015em] text-[#0F1E36]">
                DLLE Showcase Deck &amp; Project Brochure
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#57534E] leading-relaxed">
              Browse or download our official Hinduja College DLLE overview deck and the formatted
              University of Mumbai 10-project brochure.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* Card 1: Official Presentation PDF with Miniature Cover Preview */}
            <article className="group relative overflow-hidden flex flex-col justify-between rounded-xl border border-[#D4AF60]/40 heritage-navy-plaque text-[#FBF9F5] p-6 sm:p-7 shadow-[0_14px_34px_-18px_rgba(10,20,38,0.65)] transition-all duration-300 hover:-translate-y-1 hover:border-[#E8C97E]/75">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#D4AF60]/25 via-[#F4DE9D] to-[#D4AF60]/25"
              />
              <div className="flex items-start justify-between gap-5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[#E2C174] shrink-0" aria-hidden="true" />
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#E2C174]">
                      Official Deck · PDF
                    </span>
                  </div>
                  <h3 className="mt-3 font-serif text-xl sm:text-2xl font-semibold text-[#FBF9F5] leading-snug">
                    DLLE Hinduja Orientation Presentation
                  </h3>
                  <p className="mt-2 text-sm text-[#FBF9F5]/80 leading-relaxed">
                    Complete public overview of K.P.B. Hinduja College DLLE — our University of
                    Mumbai mission, past community drives, campus highlights, and project tracks.
                  </p>
                </div>

                {/* Stylized Miniature Deck Cover Preview */}
                <div
                  aria-hidden="true"
                  className="hidden sm:flex w-24 shrink-0 flex-col justify-between rounded-lg border border-[#D4AF60]/50 bg-[#FBF9F5] p-2.5 text-[#0F1E36] shadow-[0_14px_26px_-12px_rgba(0,0,0,0.65)] rotate-[2deg] transition-transform duration-300 ease-out group-hover:rotate-0 group-hover:scale-[1.03] aspect-[3/4]"
                >
                  <div className="flex items-center justify-between border-b border-[#0F1E36]/12 pb-1.5">
                    <span className="font-mono text-[7px] font-bold tracking-[0.12em] text-[#8B6B2E]">
                      DLLE
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF60]" />
                  </div>
                  <div>
                    <p className="font-serif text-[10px] font-semibold leading-tight text-[#0F1E36]">
                      Orientation Deck
                    </p>
                    <p className="mt-0.5 font-mono text-[6.5px] uppercase tracking-[0.1em] text-[#57534E]">
                      Hinduja College
                    </p>
                  </div>
                  <div className="space-y-1">
                    <span className="block h-[2px] w-full rounded-full bg-[#0F1E36]/18" />
                    <span className="block h-[2px] w-2/3 rounded-full bg-[#D4AF60]/75" />
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/12 flex flex-wrap items-center gap-2.5">
                <a
                  href="/assets/aistudio/Dlle_Presentation_acd89c39.pdf"
                  download="DLLE_Hinduja_College_Orientation.pdf"
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-md bg-[#D4AF60] px-4 py-2 text-xs font-semibold text-[#0F1E36] hover:bg-[#C89F4C] active:scale-[0.98] transition-all"
                >
                  <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Download PDF</span>
                </a>
                <a
                  href="/assets/aistudio/Dlle_Presentation_acd89c39.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md border border-white/20 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-[#FBF9F5] hover:border-[#E2C174] active:scale-[0.98] transition-all"
                >
                  <span>Open</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>

            {/* Card 2: Branded 10 Official Extension Projects Brochure */}
            <article className="group heritage-card-paper relative overflow-hidden flex flex-col justify-between rounded-xl border border-[#0F1E36]/14 p-6 sm:p-7 hover:border-[#8B6B2E]/60 hover:-translate-y-1">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-[#0F1E36]/75 via-[#D4AF60] to-[#0F1E36]/75"
              />
              <div className="flex items-start justify-between gap-5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-[#8B6B2E] shrink-0" aria-hidden="true" />
                    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8B6B2E]">
                      Branded Brochure · 10 Projects
                    </span>
                  </div>
                  <h3 className="mt-3 font-serif text-xl sm:text-2xl font-semibold text-[#0F1E36] leading-snug">
                    10 Extension Projects Quick Brochure
                  </h3>
                  <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
                    Clean print-ready institutional guide covering all 10 University of Mumbai DLLE
                    tracks (CP, IOP, APY, PEC, SR, EFA, EEP, CEP, CGP, SDP) with activity highlights.
                  </p>
                </div>

                {/* Stylized Miniature Brochure Preview */}
                <div
                  aria-hidden="true"
                  className="hidden sm:flex w-24 shrink-0 flex-col justify-between rounded-lg border border-[#0F1E36]/18 bg-gradient-to-b from-[#0F1E36] to-[#172C4D] p-2.5 text-[#FBF9F5] shadow-[0_12px_22px_-12px_rgba(15,30,54,0.42)] -rotate-[2deg] transition-transform duration-300 ease-out group-hover:rotate-0 group-hover:scale-[1.03] aspect-[3/4]"
                >
                  <p className="font-mono text-[7px] uppercase tracking-[0.1em] text-[#E2C174]">
                    MU · 10 Tracks
                  </p>
                  <div>
                    <p className="font-serif text-[10px] font-semibold leading-tight text-[#FBF9F5]">
                      Project Guide
                    </p>
                    <p className="mt-0.5 font-mono text-[6.5px] uppercase tracking-[0.1em] text-[#FBF9F5]/65">
                      Print / PDF
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    <span className="block h-1.5 rounded-[2px] bg-[#D4AF60]/75" />
                    <span className="block h-1.5 rounded-[2px] bg-white/25" />
                    <span className="block h-1.5 rounded-[2px] bg-white/25" />
                    <span className="block h-1.5 rounded-[2px] bg-white/25" />
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#0F1E36]/10 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setBrochureOpen(true)}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-md bg-[#0F1E36] px-4 py-2 text-xs font-semibold text-[#FBF9F5] hover:bg-[#1A3154] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Eye className="h-4 w-4 text-[#E2C174] shrink-0" aria-hidden="true" />
                  <span>Preview &amp; Print Brochure</span>
                </button>
                <button
                  type="button"
                  onClick={triggerHtmlBrochureDownload}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md border border-[#0F1E36]/18 bg-[#FBF9F5] px-4 py-2 text-xs font-semibold text-[#0F1E36] hover:border-[#8B6B2E]/60 hover:bg-[#EFEAE0]/60 active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-[#8B6B2E] shrink-0" aria-hidden="true" />
                  <span>Save HTML</span>
                </button>
              </div>
            </article>
          </div>
        </div>

        {/* Part B: Worli Campus Location & Transit Directions Card */}
        <div className="overflow-hidden rounded-xl border border-[#0F1E36]/15 bg-white shadow-[0_10px_30px_-20px_rgba(15,30,54,0.22)]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 p-6 sm:p-8 lg:p-9 bg-white">
              <div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#8B6B2E] shrink-0" aria-hidden="true" />
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#8B6B2E]">
                    Campus Location · Worli, Mumbai
                  </p>
                </div>
                <h3 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#0F1E36] leading-tight">
                  K.P.B. Hinduja College of Commerce — Worli Campus
                </h3>
                <p className="mt-3 text-sm sm:text-[15px] text-[#1A1A1A] leading-relaxed">
                  {WORLI_CAMPUS.fullAddress}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-[#57534E]">
                  <span className="inline-flex items-center gap-2">
                    <Clock className="h-4 w-4 text-[#8B6B2E] shrink-0" aria-hidden="true" />
                    <span>DLLE Desk: {WORLI_CAMPUS.deskHours}</span>
                  </span>
                  <span className="font-mono text-xs text-[#8B6B2E]">PIN · 400018</span>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                  <a
                    href={WORLI_CAMPUS.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#0F1E36] px-5 py-2.5 text-sm font-semibold text-[#FBF9F5] hover:bg-[#1A3154] active:scale-[0.98] transition-all"
                  >
                    <Navigation className="h-4 w-4 text-[#E2C174] shrink-0" aria-hidden="true" />
                    <span>Open Directions in Google Maps</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#0F1E36]/18 bg-[#FBF9F5] px-5 py-2.5 text-sm font-semibold text-[#0F1E36] hover:border-[#8B6B2E]/60 hover:bg-[#EFEAE0]/70 active:scale-[0.98] transition-all cursor-pointer"
                  >
                    {copiedAddress ? (
                      <>
                        <Check className="h-4 w-4 text-[#8B6B2E]" aria-hidden="true" />
                        <span>Address Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4 text-[#8B6B2E]" aria-hidden="true" />
                        <span>Copy Worli Address</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="relative overflow-hidden lg:col-span-5 heritage-navy-plaque text-[#FBF9F5] p-6 sm:p-8 lg:p-9 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-[#D4AF60]/25">
              <HeritageCrest
                variant="watermark"
                className="pointer-events-none absolute -right-8 -bottom-8 h-44 w-44 opacity-[0.045]"
              />
              <div>
                <div className="flex items-center gap-2">
                  <TrainFront className="h-4 w-4 text-[#E2C174]" aria-hidden="true" />
                  <p className="font-mono text-xs font-medium uppercase tracking-[0.14em] text-[#E2C174]">
                    Nearest Transit &amp; Landmarks
                  </p>
                </div>

                <dl className="mt-5 divide-y divide-white/12 text-sm">
                  <div className="pb-3.5">
                    <dt className="font-semibold text-[#FBF9F5]">Western Railway</dt>
                    <dd className="mt-0.5 text-xs sm:text-sm text-[#FBF9F5]/78">
                      Lower Parel &amp; Prabhadevi Stations (approx. 10–12 mins via Pandurang
                      Budhkar Marg)
                    </dd>
                  </div>
                  <div className="py-3.5">
                    <dt className="font-semibold text-[#FBF9F5]">Mumbai Metro (Aqua Line 3)</dt>
                    <dd className="mt-0.5 text-xs sm:text-sm text-[#FBF9F5]/78">
                      Worli / Acharya Atre Chowk Metro Station (short walk / BEST shuttle)
                    </dd>
                  </div>
                  <div className="pt-3.5">
                    <dt className="font-semibold text-[#FBF9F5]">Key Campus Landmark</dt>
                    <dd className="mt-0.5 text-xs sm:text-sm text-[#FBF9F5]/78">
                      Sadhana House, directly behind Mahindra Towers, Worli Naka corridor
                    </dd>
                  </div>
                </dl>
              </div>

              <p className="mt-6 pt-4 border-t border-white/12 font-mono text-[11px] text-[#E2C174]">
                Visit the DLLE Desk at Worli Campus during office hours for student enquiries.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Branded Printable 10 Extension Projects Brochure Modal (Portaled to body for clean printing) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {brochureOpen && (
              <motion.div
                data-brochure-modal="true"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                role="dialog"
                aria-modal="true"
                aria-label="10 Extension Work Projects Brochure"
                className="fixed inset-0 z-50 flex items-center justify-center bg-[#081224]/75 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
                onClick={(e) => {
                  if (e.target === e.currentTarget) setBrochureOpen(false);
                }}
              >
                <motion.div
                  data-brochure-panel="true"
                  initial={{ opacity: 0, y: 16, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.98 }}
                  transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                  className="relative my-auto w-full max-w-4xl max-h-[90dvh] overflow-y-auto rounded-2xl border border-[#D4AF60]/45 bg-[#FBF9F5] shadow-[0_32px_80px_-20px_rgba(4,10,22,0.85)]"
                >
                  {/* Modal Controls Header (hidden in print) */}
                  <div
                    data-brochure-toolbar="true"
                    className="print:hidden sticky top-0 z-10 border-b border-[#0F1E36]/12 bg-[#FBF9F5]/95 backdrop-blur-md"
                  >
                    <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3">
                      <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#8B6B2E] truncate">
                        Official Brochure Preview
                      </p>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={handlePrintBrochure}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#0F1E36] px-3.5 py-1.5 text-xs font-semibold text-[#FBF9F5] hover:bg-[#1A3154] transition-colors cursor-pointer"
                        >
                          <Printer className="h-3.5 w-3.5 text-[#E2C174]" aria-hidden="true" />
                          <span>Print / PDF</span>
                        </button>
                        <button
                          type="button"
                          onClick={triggerHtmlBrochureDownload}
                          className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#0F1E36]/18 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F1E36] hover:border-[#8B6B2E]/60 transition-colors cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5 text-[#8B6B2E]" aria-hidden="true" />
                          <span>Save HTML</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setBrochureOpen(false)}
                          aria-label="Close brochure preview"
                          className="flex h-9 w-9 items-center justify-center rounded-md border border-[#0F1E36]/15 bg-white text-[#0F1E36] hover:bg-[#F2EEE6] cursor-pointer"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {printBlocked && (
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D4AF60]/35 bg-[#FFF8E6] px-4 sm:px-6 py-2.5 text-xs text-[#5C4415]">
                        <span>
                          Print dialog is blocked in this embedded preview. Download the brochure
                          file to open, print, or save as PDF.
                        </span>
                        <button
                          type="button"
                          onClick={triggerHtmlBrochureDownload}
                          className="inline-flex items-center gap-1.5 rounded-md bg-[#0F1E36] px-3 py-1.5 text-xs font-semibold text-[#FBF9F5] hover:bg-[#1A3154] transition-colors cursor-pointer shrink-0"
                        >
                          <Download className="h-3.5 w-3.5 text-[#E2C174]" aria-hidden="true" />
                          <span>Download Brochure</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Printable Brochure Content */}
                  <div data-brochure-body="true" className="p-5 sm:p-8">
                    <div className="heritage-navy-plaque rounded-xl border border-[#D4AF60]/45 p-6 sm:p-7 text-[#FBF9F5]">
                      <div className="flex flex-wrap items-center gap-3.5">
                        <InstitutionalLogos variant="dark" size="md" />
                        <div>
                          <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#E2C174]">
                            University of Mumbai · DLLE Unit
                          </p>
                          <h3 className="mt-0.5 font-serif text-2xl sm:text-3xl font-semibold text-[#FBF9F5]">
                            10 Official Extension Work Projects
                          </h3>
                        </div>
                      </div>
                      <p className="mt-3 max-w-2xl text-xs sm:text-sm text-[#FBF9F5]/82 leading-relaxed">
                        K.P.B. Hinduja College of Commerce (Autonomous), Worli, Mumbai — Structured
                        overview of all University of Mumbai extension tracks for students and
                        faculty.
                      </p>
                    </div>

                    <div
                      data-brochure-grid="true"
                      className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4"
                    >
                      {PROJECT_TRACK_DETAILS.map((project, idx) => (
                        <article
                          key={project.code}
                          data-brochure-card="true"
                          className="rounded-xl border border-[#0F1E36]/12 border-t-[2.5px] border-t-[#D4AF60] bg-white p-4 sm:p-5 break-inside-avoid"
                        >
                          <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em]">
                            <span className="font-semibold text-[#8B6B2E] tabular-nums">
                              {String(idx + 1).padStart(2, '0')} · {project.code}
                            </span>
                            <span className="text-[#57534E] truncate">{project.categoryGroup}</span>
                          </div>
                          <h4 className="mt-1.5 font-serif text-lg font-semibold text-[#0F1E36] leading-snug">
                            {project.name}
                          </h4>
                          <p className="mt-1.5 text-xs sm:text-[13px] text-[#1A1A1A] leading-relaxed">
                            {project.focus}
                          </p>
                          <p className="mt-2 text-xs text-[#57534E]">
                            <strong className="text-[#0F1E36]">Ideal for:</strong>{' '}
                            {project.idealFor}
                          </p>
                          <ul className="mt-2 list-disc pl-4 space-y-0.5 text-xs text-[#57534E]">
                            {project.activities.map((activity) => (
                              <li key={activity}>{activity}</li>
                            ))}
                          </ul>
                        </article>
                      ))}
                    </div>

                    <div className="mt-6 border-t border-[#0F1E36]/12 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#57534E]">
                      <span>{WORLI_CAMPUS.shortLine}</span>
                      <span className="font-mono text-[#8B6B2E]">{WORLI_CAMPUS.deskHours}</span>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
