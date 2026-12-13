import { useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Clock,
  Copy,
  Download,
  FileText,
  MapPin,
  Navigation,
  TrainFront,
} from 'lucide-react';
import { PROJECT_TRACK_DETAILS } from '../data/dlleData';
import { HeritageCrest } from './HeritageDecor';

export const WORLI_CAMPUS = {
  shortLine: 'Sadhana House, 570, Pandurang Budhkar Marg, Worli, Mumbai 400018',
  fullAddress:
    'K.P.B. Hinduja College of Commerce (Autonomous), Sadhana House, 570, Pandurang Budhkar Marg, Behind Mahindra Towers, Worli, Mumbai – 400018',
  deskHours: 'Mon – Sat · 10:00 AM – 04:00 PM',
  directionsUrl:
    'https://www.google.com/maps/search/?api=1&query=K.P.B.+Hinduja+College+of+Commerce+Sadhana+House+570+Pandurang+Budhkar+Marg+Worli+Mumbai+400018',
};

/* ==================== PUBLIC BROCHURES & WORLI CAMPUS DESK ==================== */
function triggerTextDownload(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function buildProjectsReferenceText(): string {
  const lines = [
    '====================================================================',
    'DLLE — K.P.B. HINDUJA COLLEGE OF COMMERCE (AUTONOMOUS), WORLI, MUMBAI',
    '10 OFFICIAL UNIVERSITY OF MUMBAI EXTENSION WORK PROJECTS',
    '====================================================================',
    '',
    ...PROJECT_TRACK_DETAILS.flatMap((p, idx) => [
      `${String(idx + 1).padStart(2, '0')}. [${p.code}] ${p.name} (${p.categoryGroup})`,
      `    Focus: ${p.focus}`,
      `    Ideal for: ${p.idealFor}`,
      `    Activities Showcase:`,
      ...p.activities.map((a) => `      - ${a}`),
      '',
    ]),
    'DLLE Campus Desk:',
    WORLI_CAMPUS.fullAddress,
    `Desk Hours: ${WORLI_CAMPUS.deskHours}`,
  ];
  return lines.join('\r\n');
}

export function DownloadsAndCampusSection() {
  const [copiedAddress, setCopiedAddress] = useState(false);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(WORLI_CAMPUS.fullAddress);
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 2200);
    } catch {
      setCopiedAddress(false);
    }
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
                DLLE Showcase Deck &amp; Project Overview
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#57534E] leading-relaxed">
              Browse or download our official Hinduja College DLLE overview deck and the list of
              University of Mumbai extension projects.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Card 1: Official Presentation PDF */}
            <article className="flex flex-col justify-between rounded-lg border border-[#D4AF60]/35 heritage-navy-plaque text-[#FBF9F5] p-6 sm:p-7">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#E2C174]">
                    Official Deck · PDF
                  </span>
                  <FileText className="h-4 w-4 text-[#E2C174]" aria-hidden="true" />
                </div>
                <h3 className="mt-3 font-serif text-xl sm:text-2xl font-semibold text-[#FBF9F5] leading-snug">
                  DLLE Hinduja Orientation Presentation
                </h3>
                <p className="mt-2 text-sm text-[#FBF9F5]/80 leading-relaxed">
                  Complete public overview of K.P.B. Hinduja College DLLE — our University of Mumbai
                  mission, past community drives, campus highlights, and project tracks.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-white/12 flex flex-wrap items-center gap-2.5">
                <a
                  href="/assets/aistudio/Dlle_Presentation_acd89c39.pdf"
                  download="DLLE_Hinduja_College_Orientation.pdf"
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-md bg-[#D4AF60] px-4 py-2 text-xs font-semibold text-[#0F1E36] hover:bg-[#C89F4C] transition-colors"
                >
                  <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Download PDF</span>
                </a>
                <a
                  href="/assets/aistudio/Dlle_Presentation_acd89c39.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md border border-white/20 bg-white/[0.06] px-4 py-2 text-xs font-semibold text-[#FBF9F5] hover:border-[#E2C174] transition-colors"
                >
                  <span>Open</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>

            {/* Card 2: 10 Official Extension Projects Quick Guide */}
            <article className="heritage-card-paper flex flex-col justify-between rounded-lg border border-[#0F1E36]/12 p-6 sm:p-7 hover:border-[#8B6B2E]/55">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8B6B2E]">
                    Public Brochure · 10 Projects
                  </span>
                  <BookOpen className="h-4 w-4 text-[#8B6B2E]" aria-hidden="true" />
                </div>
                <h3 className="mt-3 font-serif text-xl sm:text-2xl font-semibold text-[#0F1E36] leading-snug">
                  10 Extension Projects Quick Reference
                </h3>
                <p className="mt-2 text-sm text-[#57534E] leading-relaxed">
                  Clean offline reference summarizing all 10 University of Mumbai DLLE tracks (CP,
                  IOP, APY, PEC, SR, EFA, EEP, CEP, CGP, SDP) and their student-led activities.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#0F1E36]/10">
                <button
                  type="button"
                  onClick={() =>
                    triggerTextDownload(
                      'DLLE_Hinduja_10_Projects_Reference.txt',
                      buildProjectsReferenceText()
                    )
                  }
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-md border border-[#0F1E36]/18 bg-[#FBF9F5] px-4 py-2 text-xs font-semibold text-[#0F1E36] hover:border-[#8B6B2E]/60 hover:bg-[#EFEAE0]/60 transition-colors cursor-pointer"
                >
                  <Download className="h-4 w-4 text-[#8B6B2E] shrink-0" aria-hidden="true" />
                  <span>Download Project Overview (.txt)</span>
                </button>
              </div>
            </article>
          </div>
        </div>

        {/* Part B: Worli Campus Location & Transit Directions Card */}
        <div className="overflow-hidden rounded-lg border border-[#0F1E36]/15 bg-white shadow-xs">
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
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#0F1E36] px-5 py-2.5 text-sm font-semibold text-[#FBF9F5] hover:bg-[#1A3154] transition-colors"
                  >
                    <Navigation className="h-4 w-4 text-[#E2C174] shrink-0" aria-hidden="true" />
                    <span>Open Directions in Google Maps</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 opacity-80" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-[#0F1E36]/18 bg-[#FBF9F5] px-5 py-2.5 text-sm font-semibold text-[#0F1E36] hover:border-[#8B6B2E]/60 hover:bg-[#EFEAE0]/70 transition-colors cursor-pointer"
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
    </section>
  );
}
