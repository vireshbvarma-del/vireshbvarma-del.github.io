import { useState } from 'react';
import { Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'light' | 'dark' | 'drawer';
}

export function PWAInstallButton({ variant = 'light' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const buttonClasses =
    variant === 'dark'
      ? 'inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-xs font-medium text-[#FBF9F5] hover:bg-white/18 transition-colors cursor-pointer whitespace-nowrap'
      : variant === 'drawer'
      ? 'flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#1A1A1A]/15 bg-[#F2EEE6]/70 text-xs font-medium text-[#0F1E36] hover:bg-[#F2EEE6] cursor-pointer'
      : 'inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#1A1A1A]/15 bg-white px-3.5 py-2 text-xs font-medium text-[#0F1E36] hover:bg-[#F2EEE6] transition-colors cursor-pointer whitespace-nowrap';

  const label = isInstallable
    ? 'Install App'
    : isIOS
    ? 'Add to Home Screen'
    : 'Install Mobile App';

  return (
    <>
      <button type="button" onClick={handleClick} className={buttonClasses}>
        {isIOS && !isInstallable ? (
          <Smartphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        )}
        <span>{label}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F1E36]/50 backdrop-blur-xs sm:p-4 text-[#1A1A1A]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#FBF9F5] border border-[#1A1A1A]/12 p-6 shadow-2xl pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-[#8B6B2E]">
                  Install DLLE Hinduja App
                </p>
                <h3
                  id="pwa-guide-title"
                  className="mt-1 font-serif text-xl font-semibold text-[#0F1E36]"
                >
                  Add to Your Home Screen
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#57534E] hover:bg-[#1A1A1A]/5 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="mt-4 space-y-3 text-sm text-[#1A1A1A] leading-relaxed">
                <li className="flex gap-2.5">
                  <span className="font-mono text-xs text-[#8B6B2E] pt-0.5">01.</span>
                  <span>
                    Tap the <strong className="inline-flex items-center gap-1">Share <Share className="inline h-3.5 w-3.5" /></strong> icon in Safari&apos;s toolbar.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="font-mono text-xs text-[#8B6B2E] pt-0.5">02.</span>
                  <span>
                    Scroll down and select <strong>Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="font-mono text-xs text-[#8B6B2E] pt-0.5">03.</span>
                  <span>
                    Tap <strong>Add</strong> to launch DLLE Hinduja like a native app.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="mt-4 space-y-3 text-sm text-[#1A1A1A] leading-relaxed">
                <li className="flex gap-2.5">
                  <span className="font-mono text-xs text-[#8B6B2E] pt-0.5">01.</span>
                  <span>Open your browser menu (three dots in Chrome or Edge).</span>
                </li>
                <li className="flex gap-2.5">
                  <span className="font-mono text-xs text-[#8B6B2E] pt-0.5">02.</span>
                  <span>
                    Select <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <span className="font-mono text-xs text-[#8B6B2E] pt-0.5">03.</span>
                  <span>Confirm to pin the DLLE Hinduja portal for quick offline-ready access.</span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 flex h-11 w-full items-center justify-center rounded-lg bg-[#0F1E36] text-sm font-medium text-[#FBF9F5] hover:bg-[#1A3154] cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function OfflineBanner() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-[4.75rem] md:bottom-5 left-4 right-4 md:left-auto md:right-5 z-40 flex items-center gap-2.5 rounded-xl border border-[#8B6B2E]/35 bg-[#0F1E36] px-4 py-2.5 text-xs font-medium text-[#FBF9F5] shadow-lg"
    >
      <WifiOff className="h-4 w-4 text-[#E8DEC8] shrink-0" aria-hidden="true" />
      <span>Offline Mode — Showing cached DLLE portal information.</span>
    </div>
  );
}
