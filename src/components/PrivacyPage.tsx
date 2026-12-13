import { ArrowLeft, Check, Copy, Mail, MapPin, Printer, ShieldCheck } from 'lucide-react';
import { OFFICIAL_DLLE_EMAIL } from '../data/dlleData';
import { HeritageCrest, InstitutionalLogos } from './HeritageDecor';
import { WORLI_CAMPUS } from './PortalEnhancements';

interface PrivacyPageProps {
  onBack: () => void;
  onCopyEmail: (id: string, email: string) => void;
  copiedEmail: boolean;
}

const POLICY_SECTIONS = [
  {
    id: 'overview',
    number: '01',
    title: 'Scope & Public Showcase Nature',
    paragraphs: [
      'This Privacy Policy explains how the Department of Lifelong Learning & Extension (DLLE) at K.P.B. Hinduja College of Commerce (Autonomous), Worli, Mumbai — affiliated with the University of Mumbai — handles information when you visit this public institutional web portal.',
      'This website operates strictly as an open, read-only public showcase of DLLE campus programmes, notices, field outreach drives, exhibition archives, student achievements, and faculty/student council directories.',
    ],
  },
  {
    id: 'no-personal-collection',
    number: '02',
    title: 'Information We Do Not Collect',
    paragraphs: [
      'We do not require visitor sign-in, student logins, passwords, or account creation to browse this portal. No registration forms, payment gateways, advertising pixels, cross-site behavioural tracking cookies, or third-party data brokers are embedded on this website.',
      'Any extension project enrolments, 120-hour attendance logs, or University of Mumbai grace-mark records are administered offline and through official college channels at the DLLE Desk — never stored via this public web showcase.',
    ],
  },
  {
    id: 'live-content-pwa',
    number: '03',
    title: 'Live Portal Updates & Local Browser Caching',
    paragraphs: [
      'Public notices, event calendars, press honours, and photo album metadata are delivered in read-only mode via Google Cloud Firestore so campus announcements remain current without manual page reloads. Standard network connection metadata (such as IP address and browser user-agent) is processed transiently by hosting and CDN infrastructure solely to serve pages securely over HTTPS.',
      'If you install this portal as a Progressive Web App (PWA) or browse on mobile, a browser Service Worker may cache static assets (stylesheets, images, and Google Fonts) locally on your device for faster loading and offline readability. You can clear this local cache at any time through your browser site settings.',
    ],
  },
  {
    id: 'student-media',
    number: '04',
    title: 'Event Photography, Student Profiles & Attribution',
    paragraphs: [
      'Photographs, student council portraits, press clippings, and volunteer reflections published on this portal document official DLLE college activities, community outreach drives, and University of Mumbai inter-collegiate events.',
      'Students, alumni, faculty members, or parents who wish to request a name correction, attribution update, or removal of a specific photograph from the public exhibition archive may write to the DLLE Unit at the official email below, and requests are reviewed promptly by the Teacher In-Charge / Convener.',
    ],
  },
  {
    id: 'external-links',
    number: '05',
    title: 'External Links & Device Actions',
    paragraphs: [
      'Certain controls on this portal open external services — such as Google Maps for Worli campus directions, your device mail client for contacting the DLLE desk, or your browser’s native Share sheet. Once you leave this portal, those external services are governed by their own privacy policies.',
    ],
  },
  {
    id: 'updates-contact',
    number: '06',
    title: 'Policy Updates & Institutional Contact',
    paragraphs: [
      'This Privacy Policy may be updated periodically to reflect changes in college guidelines, University of Mumbai DLLE circulars, or portal technical architecture. The effective academic cycle is noted at the top of this document.',
      'For any privacy questions, photo-removal requests, or official institutional inquiries, please reach out directly to the DLLE Unit at K.P.B. Hinduja College of Commerce.',
    ],
  },
];

export function PrivacyPage({ onBack, onCopyEmail, copiedEmail }: PrivacyPageProps) {
  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#1A1A1A] selection:bg-[#0F1E36] selection:text-[#FBF9F5]">
      {/* Top Institutional Header */}
      <header className="sticky top-0 z-40 border-b border-[#1A1A1A]/10 bg-[#FBF9F5]/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#0F1E36]/20 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#0F1E36] hover:border-[#0F1E36] hover:bg-[#0F1E36] hover:text-[#FBF9F5] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Back to DLLE Portal</span>
          </button>

          <div className="hidden md:flex items-center gap-2.5 text-xs text-[#57534E]">
            <span className="font-mono uppercase tracking-[0.14em] text-[#8B6B2E]">
              Institutional Policy
            </span>
            <span aria-hidden="true">·</span>
            <span>K.P.B. Hinduja College of Commerce</span>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#1A1A1A]/12 bg-white px-3.5 py-2 text-xs font-medium text-[#1A1A1A] hover:border-[#0F1E36]/40 hover:bg-[#F5F1E8] transition-colors cursor-pointer whitespace-nowrap shrink-0 print:hidden"
          >
            <Printer className="h-3.5 w-3.5 text-[#8B6B2E] shrink-0" aria-hidden="true" />
            <span>Print Policy</span>
          </button>
        </div>
      </header>

      {/* Navy Institutional Banner */}
      <section className="relative overflow-hidden heritage-navy-plaque text-[#FBF9F5] border-b border-[#D4AF60]/40">
        <div
          aria-hidden="true"
          className="future-grid-overlay pointer-events-none absolute inset-0 opacity-40"
        />
        <div aria-hidden="true" className="heritage-gold-rule absolute inset-x-0 bottom-0 h-[2.5px]" />
        <HeritageCrest
          variant="watermark"
          className="pointer-events-none absolute -right-12 -bottom-12 h-64 w-64 opacity-[0.05]"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex flex-wrap items-center gap-3.5 mb-6">
            <InstitutionalLogos variant="dark" size="sm" />
            <div className="text-xs text-[#E5C67A]/90 font-mono uppercase tracking-[0.16em]">
              University of Mumbai Extension Unit · Worli, Mumbai
            </div>
          </div>

          <p className="font-mono text-xs uppercase tracking-[0.18em] text-[#D4AF60]">
            Academic Cycle 2026–27 · Public Portal Notice
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#FBF9F5] max-w-3xl">
            Privacy Policy &amp; Institutional Data Transparency
          </h1>
          <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-[#FBF9F5]/80">
            How the Department of Lifelong Learning &amp; Extension (DLLE) at K.P.B. Hinduja College
            of Commerce (Autonomous) safeguards visitor privacy, manages public campus archives, and
            handles student media attribution requests.
          </p>
        </div>
      </section>

      {/* Main 12-Column Editorial Policy Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Sticky Left Contents Rail */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="rounded-xl border border-[#1A1A1A]/10 bg-white p-5 sm:p-6">
              <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.14em] text-[#8B6B2E]">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Policy Summary</span>
              </div>
              <dl className="mt-4 space-y-3 text-xs sm:text-sm divide-y divide-[#1A1A1A]/8">
                <div className="pt-1 flex justify-between gap-3">
                  <dt className="text-[#57534E]">Portal Type</dt>
                  <dd className="font-medium text-[#0F1E36] text-right">Read-Only Showcase</dd>
                </div>
                <div className="pt-3 flex justify-between gap-3">
                  <dt className="text-[#57534E]">Accounts &amp; Logins</dt>
                  <dd className="font-medium text-[#0F1E36] text-right">None Required</dd>
                </div>
                <div className="pt-3 flex justify-between gap-3">
                  <dt className="text-[#57534E]">Ad / Tracking Cookies</dt>
                  <dd className="font-medium text-[#0F1E36] text-right">Zero Used</dd>
                </div>
                <div className="pt-3 flex justify-between gap-3">
                  <dt className="text-[#57534E]">Offline PWA Cache</dt>
                  <dd className="font-medium text-[#0F1E36] text-right">Local Device Only</dd>
                </div>
              </dl>
            </div>

            <nav
              aria-label="Privacy policy sections"
              className="hidden lg:block rounded-xl border border-[#1A1A1A]/10 bg-white p-5"
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#8B6B2E]">
                Contents
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                {POLICY_SECTIONS.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#privacy-${section.id}`}
                      className="flex items-baseline gap-2.5 text-[#57534E] hover:text-[#0F1E36] transition-colors py-1"
                    >
                      <span className="font-mono text-xs text-[#8B6B2E] tabular-nums">
                        {section.number}
                      </span>
                      <span>{section.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          {/* Right Editorial Document Column */}
          <article className="lg:col-span-8 space-y-8">
            <div className="rounded-2xl border border-[#1A1A1A]/10 bg-white divide-y divide-[#1A1A1A]/10">
              {POLICY_SECTIONS.map((section) => (
                <section
                  key={section.id}
                  id={`privacy-${section.id}`}
                  className="scroll-mt-24 p-6 sm:p-8"
                >
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#8B6B2E] tabular-nums">
                    Section {section.number}
                  </p>
                  <h2 className="mt-1.5 font-serif text-xl sm:text-2xl font-semibold text-[#0F1E36]">
                    {section.title}
                  </h2>
                  <div className="mt-3.5 space-y-3.5 text-sm sm:text-[15.5px] leading-[1.75] text-[#44403C]">
                    {section.paragraphs.map((text, idx) => (
                      <p key={idx}>{text}</p>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            {/* Official Privacy & Media Contact Card */}
            <div className="rounded-2xl border border-[#D4AF60]/45 bg-[#F5F1E8]/70 p-6 sm:p-8">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#8B6B2E]">
                Official Privacy &amp; Media Desk
              </p>
              <h2 className="mt-1.5 font-serif text-xl sm:text-2xl font-semibold text-[#0F1E36]">
                Contact the DLLE Unit
              </h2>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm text-[#44403C]">
                <div className="flex items-start gap-3">
                  <Mail className="h-4 w-4 text-[#8B6B2E] shrink-0 mt-1" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#57534E]">Official Email</p>
                    <a
                      href={`mailto:${OFFICIAL_DLLE_EMAIL}?subject=DLLE%20Portal%20Privacy%20Inquiry`}
                      className="mt-0.5 block font-medium text-[#0F1E36] underline underline-offset-4 hover:text-[#8B6B2E] break-all"
                    >
                      {OFFICIAL_DLLE_EMAIL}
                    </a>
                    <button
                      type="button"
                      onClick={() => onCopyEmail('privacy-desk', OFFICIAL_DLLE_EMAIL)}
                      className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-[#0F1E36]/20 bg-white px-2.5 py-1 text-xs font-medium text-[#0F1E36] hover:border-[#0F1E36] transition-colors cursor-pointer"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                          <span>Email Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5 text-[#8B6B2E]" aria-hidden="true" />
                          <span>Copy Email</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-[#8B6B2E] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-medium text-[#57534E]">Campus Office</p>
                    <p className="mt-0.5 leading-relaxed text-[#0F1E36]">
                      {WORLI_CAMPUS.fullAddress}
                    </p>
                    <p className="mt-1 text-xs text-[#57534E]">{WORLI_CAMPUS.deskHours}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#1A1A1A]/10">
              <p className="text-xs text-[#57534E]">
                © {new Date().getFullYear()} DLLE Unit, K.P.B. Hinduja College of Commerce
                (Autonomous), Mumbai.
              </p>
              <button
                type="button"
                onClick={onBack}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#0F1E36] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#FBF9F5] hover:bg-[#193053] transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4 text-[#E5C67A]" aria-hidden="true" />
                <span>Return to Main Portal</span>
              </button>
            </div>
          </article>
        </div>
      </main>
    </div>
  );
}
