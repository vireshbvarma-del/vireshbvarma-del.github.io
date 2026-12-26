import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import {
  Bell,
  Calendar,
  Home,
  Image as ImageIcon,
  Menu,
  ShieldCheck,
  Users,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { InstitutionalLogos } from './HeritageDecor';

export type SectionId =
  | 'overview'
  | 'events'
  | 'gallery'
  | 'achievements'
  | 'notices'
  | 'tracks'
  | 'team'
  | 'faq';

interface NavbarProps {
  activeSection: SectionId;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
  onNavigate: (id: SectionId) => void;
  isAdmin?: boolean;
  onOpenAdmin?: () => void;
}

const DESKTOP_LINKS: { id: SectionId; label: string }[] = [
  { id: 'events', label: 'Events' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'notices', label: 'Notices' },
  { id: 'team', label: 'Team' },
];

const MOBILE_TABS: { id: SectionId; label: string; icon: typeof Home }[] = [
  { id: 'overview', label: 'Home', icon: Home },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'notices', label: 'Notices', icon: Bell },
  { id: 'team', label: 'Team', icon: Users },
];

export function Navbar({
  activeSection,
  mobileMenuOpen,
  setMobileMenuOpen,
  onNavigate,
  isAdmin = false,
  onOpenAdmin,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 36,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen, setMobileMenuOpen]);

  const handleLinkClick = (id: SectionId) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ease-out border-b ${
          scrolled
            ? 'border-[#D4AF60]/30 bg-[#FBF9F5]/88 backdrop-blur-md shadow-[0_12px_32px_-18px_rgba(15,30,54,0.24)]'
            : 'border-[#0F1E36]/12 bg-[#FBF9F5]/95 backdrop-blur-sm'
        }`}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-[#D4AF60]/55 to-transparent transition-opacity duration-300 ${
            scrolled ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <motion.div
          aria-hidden="true"
          style={{ scaleX: smoothProgress }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-gradient-to-r from-[#0F1E36] via-[#D4AF60] to-[#8B6B2E]"
        />
        <div className="mx-auto flex h-14 md:h-16 max-w-7xl items-center justify-between gap-2 sm:gap-4 md:gap-8 px-3 sm:px-6 lg:px-8">
          {/* Zone 1: Official K.P.B. Hinduja College + DLLE University of Mumbai emblems + wordmark */}
          <a
            href="#overview"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('overview');
            }}
            className="inline-flex min-w-0 items-center gap-2 sm:gap-3 font-serif text-[15px] sm:text-lg md:text-[21px] font-semibold tracking-tight text-[#0F1E36] whitespace-nowrap shrink-0"
          >
            <InstitutionalLogos variant="light" size="sm" />
            <span>
              DLLE <span className="text-[#8B6B2E] font-medium">Hinduja</span>
            </span>
          </a>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]"
          >
            {DESKTOP_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(link.id);
                  }}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isActive
                      ? 'text-[#0F1E36] font-semibold'
                      : 'hover:text-[#0F1E36]'
                  }`}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="navbar-active-underline"
                      transition={{ type: 'spring', stiffness: 440, damping: 36 }}
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-gradient-to-r from-[#8B6B2E] via-[#D4AF60] to-[#8B6B2E]"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single public primary CTA + mobile drawer toggle */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => handleLinkClick('events')}
              className="min-h-[40px] rounded-md bg-[#0F1E36] px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-[#FBF9F5] hover:bg-[#1A3154] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="sm:hidden">Events</span>
              <span className="hidden sm:inline">What&apos;s Happening</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden flex h-11 w-11 items-center justify-center rounded-md text-[#0F1E36] hover:bg-[#0F1E36]/5 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Navigation Sheet */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-[#0F1E36]/45"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col bg-[#FBF9F5] shadow-xl border-l border-[#0F1E36]/12 will-change-transform"
            >
              <div className="flex h-15 items-center justify-between border-b border-[#0F1E36]/10 px-5">
                <span className="inline-flex items-center gap-2.5 font-serif text-base font-semibold text-[#0F1E36]">
                  <InstitutionalLogos variant="light" size="sm" />
                  <span>
                    DLLE <span className="text-[#8B6B2E] font-medium">Hinduja</span>
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="flex h-11 w-11 items-center justify-center rounded-md text-[#1A1A1A] hover:bg-[#0F1E36]/5 cursor-pointer"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-6">
                <p className="text-xs font-semibold text-[#8B6B2E] mb-3">
                  Explore DLLE Portal
                </p>
                <nav className="flex flex-col divide-y divide-[#0F1E36]/8">
                  {[
                    { id: 'overview' as SectionId, label: 'Overview & Impact' },
                    { id: 'events' as SectionId, label: "What's Happening & Events" },
                    { id: 'gallery' as SectionId, label: 'Event Albums & Gallery' },
                    { id: 'achievements' as SectionId, label: 'Achievements & Press' },
                    { id: 'notices' as SectionId, label: 'Notices & Circulars' },
                    { id: 'tracks' as SectionId, label: '10 Extension Projects' },
                    { id: 'team' as SectionId, label: 'Faculty & Student Council' },
                    { id: 'faq' as SectionId, label: 'Voices & FAQs' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleLinkClick(item.id)}
                      className={`flex min-h-[48px] w-full items-center justify-between text-left text-[15px] transition-colors cursor-pointer ${
                        activeSection === item.id
                          ? 'font-semibold text-[#0F1E36]'
                          : 'text-[#1A1A1A] hover:text-[#8B6B2E]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="h-4 w-4 text-[#8B6B2E]" aria-hidden="true" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      document
                        .getElementById('experience')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="flex min-h-[48px] w-full items-center justify-between text-left text-[15px] text-[#1A1A1A] hover:text-[#8B6B2E] transition-colors cursor-pointer"
                  >
                    <span>Mumbai Impact Atlas</span>
                    <ArrowUpRight className="h-4 w-4 text-[#8B6B2E]" aria-hidden="true" />
                  </button>
                </nav>

                <div className="mt-8 border-t border-[#0F1E36]/10 pt-6">
                  <p className="text-xs font-semibold text-[#8B6B2E]">DLLE Desk · Worli Campus</p>
                  <p className="mt-1 text-sm text-[#1A1A1A]">
                    Sadhana House, 570, Pandurang Budhkar Marg, Behind Mahindra Towers, Worli, Mumbai 400018
                  </p>
                  <p className="mt-1 text-xs text-[#57534E]">
                    Mon – Sat · 10:00 AM – 04:00 PM
                  </p>
                </div>
              </div>

              <div className="border-t border-[#0F1E36]/10 bg-[#F2EEE6]/70 p-4 pb-safe space-y-2">
                <button
                  type="button"
                  onClick={() => handleLinkClick('events')}
                  className="flex h-11 w-full items-center justify-center rounded-md bg-[#0F1E36] text-sm font-semibold text-[#FBF9F5] hover:bg-[#1A3154] transition-colors cursor-pointer"
                >
                  Explore Events &amp; Highlights
                </button>
                <PWAInstallButton variant="drawer" />
                {onOpenAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAdmin();
                    }}
                    className={`flex h-10 w-full items-center justify-center gap-2 rounded-md border text-xs font-semibold transition-colors cursor-pointer ${
                      isAdmin
                        ? 'border-[#8B6B2E] bg-[#FCF6E6] text-[#6F521D] hover:bg-[#F5E9CB]'
                        : 'border-[#0F1E36]/15 bg-white text-[#57534E] hover:text-[#0F1E36] hover:border-[#0F1E36]/30'
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isAdmin ? 'Admin Studio (Active)' : 'Admin Mode'}</span>
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Fixed Thumb-Zone Bottom Navigation Bar */}
      <nav
        aria-label="Mobile section navigation"
        className="fixed bottom-0 inset-x-0 z-30 md:hidden border-t border-[#D4AF60]/25 bg-[#FBF9F5]/92 backdrop-blur-md shadow-[0_-8px_24px_-16px_rgba(15,30,54,0.22)] pb-safe"
      >
        <div className="grid h-14 grid-cols-5 items-center">
          {MOBILE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              activeSection === tab.id ||
              (tab.id === 'events' && (activeSection === 'achievements' || activeSection === 'tracks'));
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleLinkClick(tab.id)}
                className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 transition-all duration-150 active:scale-[0.93] cursor-pointer ${
                  isActive ? 'text-[#0F1E36]' : 'text-[#57534E]'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-tab-indicator"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    aria-hidden="true"
                    className="absolute top-0 h-[2.5px] w-10 rounded-full bg-gradient-to-r from-[#8B6B2E] via-[#D4AF60] to-[#8B6B2E]"
                  />
                )}
                <Icon
                  className={`h-5 w-5 transition-transform duration-150 ${isActive ? 'stroke-[2.2] text-[#0F1E36] -translate-y-[1px]' : 'stroke-[1.75]'}`}
                  aria-hidden="true"
                />
                <span className={`text-[11px] leading-none whitespace-nowrap ${isActive ? 'font-semibold' : 'font-medium'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
