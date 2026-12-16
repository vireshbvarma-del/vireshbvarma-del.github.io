import { useEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';

/* ------------------------------------------------------------------
 * Singleton global Privacy Shield listener (one set of listeners
 * shared across all rendered individual portraits).
 * ------------------------------------------------------------------ */
type ShieldListener = (active: boolean) => void;
const shieldListeners = new Set<ShieldListener>();
let globalShieldActive = false;
let shieldResetTimer: number | null = null;
let listenersAttached = false;

function broadcastShield(active: boolean) {
  globalShieldActive = active;
  shieldListeners.forEach((cb) => cb(active));
}

function triggerTimedShield(durationMs = 3800) {
  broadcastShield(true);
  if (shieldResetTimer !== null) {
    window.clearTimeout(shieldResetTimer);
  }
  shieldResetTimer = window.setTimeout(() => {
    shieldResetTimer = null;
    if (!document.hidden && document.hasFocus()) {
      broadcastShield(false);
    }
  }, durationMs);
}

function attachGlobalShieldListeners() {
  if (listenersAttached || typeof window === 'undefined') return;
  listenersAttached = true;

  const syncVisibilityOrBlur = () => {
    if (document.hidden || !document.hasFocus()) {
      broadcastShield(true);
    } else if (shieldResetTimer === null) {
      broadcastShield(false);
    }
  };

  const handleKeyGuard = (e: KeyboardEvent) => {
    const key = e.key?.toLowerCase() ?? '';
    const isPrintScreen = e.key === 'PrintScreen' || e.code === 'PrintScreen';
    const isMacScreenshot =
      (e.metaKey || e.ctrlKey) && e.shiftKey && ['3', '4', '5', '6', 's'].includes(key);
    const isSaveOrPrint =
      (e.ctrlKey || e.metaKey) && ['p', 's', 'u'].includes(key);

    if (isPrintScreen || isMacScreenshot || isSaveOrPrint) {
      if (isSaveOrPrint) {
        e.preventDefault();
      }
      triggerTimedShield(4200);
      if (isPrintScreen && navigator.clipboard?.writeText) {
        navigator.clipboard
          .writeText('Protected institutional portrait — DLLE K.P.B. Hinduja College.')
          .catch(() => {});
      }
    }
  };

  document.addEventListener('visibilitychange', syncVisibilityOrBlur);
  window.addEventListener('blur', syncVisibilityOrBlur);
  window.addEventListener('focus', syncVisibilityOrBlur);
  window.addEventListener('keydown', handleKeyGuard, { capture: true });
  window.addEventListener('keyup', handleKeyGuard, { capture: true });
}

function usePortraitPrivacyShield(): boolean {
  const [shielded, setShielded] = useState<boolean>(globalShieldActive);

  useEffect(() => {
    attachGlobalShieldListeners();
    shieldListeners.add(setShielded);
    setShielded(globalShieldActive);
    return () => {
      shieldListeners.delete(setShielded);
    };
  }, []);

  return shielded;
}

interface ProtectedPortraitProps {
  src: string;
  alt: string;
  tone?: 'light' | 'navy';
  lazy?: boolean;
  className?: string;
  onError?: () => void;
}

/**
 * Renders an individual team/faculty portrait inside a canvas with:
 * 1. Baked-in subtle institutional anti-morphing watermark across pixels
 * 2. High-frequency anti-camera moiré interference mesh
 * 3. Disabled right-click, long-press save, drag, and print-to-PDF
 * 4. Automatic Privacy Blur Shield on tab/window switch or screenshot keys
 */
export function ProtectedPortrait({
  src,
  alt,
  tone = 'light',
  lazy = true,
  className = '',
  onError,
}: ProtectedPortraitProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImgRef = useRef<HTMLImageElement | null>(null);

  const [inView, setInView] = useState(!lazy);
  const [imgReady, setImgReady] = useState(false);
  const [canvasBlockedByCors, setCanvasBlockedByCors] = useState(false);
  const shielded = usePortraitPrivacyShield();

  // Lazy-observe so off-screen portrait canvases defer decoding until scrolled near
  useEffect(() => {
    if (!lazy) {
      setInView(true);
      return;
    }
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '280px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [lazy, src]);

  // Load portrait bitmap
  useEffect(() => {
    if (!inView || !src) return;
    let cancelled = false;
    setImgReady(false);
    setCanvasBlockedByCors(false);
    loadedImgRef.current = null;

    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    if (src.startsWith('https://')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      if (cancelled) return;
      loadedImgRef.current = img;
      setImgReady(true);
    };
    img.onerror = () => {
      if (cancelled) return;
      onError?.();
    };
    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [inView, src, onError]);

  // Paint portrait + baked anti-morphing watermark & anti-camera moiré mesh onto canvas
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const img = loadedImgRef.current;
    if (!container || !canvas || !imgReady || !img || canvasBlockedByCors) return;

    const paintCanvas = () => {
      const rect = container.getBoundingClientRect();
      const cssW = Math.max(120, Math.round(rect.width));
      const cssH = Math.max(120, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      // Compute object-contain fit so full portrait stays 100% uncropped
      const scale = Math.min(cssW / img.naturalWidth, cssH / img.naturalHeight);
      const drawW = img.naturalWidth * scale;
      const drawH = img.naturalHeight * scale;
      const dx = (cssW - drawW) / 2;
      const dy = (cssH - drawH) / 2;

      try {
        ctx.drawImage(img, dx, dy, drawW, drawH);

        // Clip protection overlays strictly to the portrait region
        ctx.save();
        ctx.beginPath();
        ctx.rect(dx, dy, drawW, drawH);
        ctx.clip();

        // 1. High-frequency anti-camera moiré interference lattice
        // Barely perceptible at normal screen viewing distance, yet triggers strong
        // digital sensor aliasing/moire banding if photographed by another phone camera.
        ctx.lineWidth = 0.7;
        for (let y = dy; y < dy + drawH; y += 3) {
          ctx.strokeStyle =
            Math.floor(y / 3) % 2 === 0
              ? 'rgba(255, 255, 255, 0.055)'
              : 'rgba(10, 20, 38, 0.055)';
          ctx.beginPath();
          ctx.moveTo(dx, y);
          ctx.lineTo(dx + drawW, y);
          ctx.stroke();
        }
        for (let x = dx - drawH; x < dx + drawW + drawH; x += 6) {
          ctx.strokeStyle = 'rgba(212, 175, 96, 0.045)';
          ctx.beginPath();
          ctx.moveTo(x, dy);
          ctx.lineTo(x + drawH * 0.65, dy + drawH);
          ctx.stroke();
        }

        // 2. Repeating diagonal anti-morphing watermark baked directly into pixels
        ctx.translate(dx + drawW / 2, dy + drawH / 2);
        ctx.rotate(-0.46);
        const fontSize = Math.max(10, Math.min(14, Math.round(drawW * 0.046)));
        ctx.font = `600 ${fontSize}px "IBM Plex Mono", ui-monospace, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const stepX = Math.max(150, drawW * 0.68);
        const stepY = Math.max(46, drawH * 0.2);
        const span = Math.hypot(drawW, drawH);

        for (let wy = -span; wy <= span; wy += stepY) {
          const rowShift = Math.round(wy / stepY) % 2 === 0 ? 0 : stepX * 0.5;
          for (let wx = -span; wx <= span; wx += stepX) {
            ctx.fillStyle = 'rgba(15, 30, 54, 0.14)';
            ctx.fillText('DLLE HINDUJA · PROTECTED', wx + rowShift + 1, wy + 1);
            ctx.fillStyle = 'rgba(251, 249, 245, 0.22)';
            ctx.fillText('DLLE HINDUJA · PROTECTED', wx + rowShift, wy);
          }
        }
        ctx.restore();
      } catch {
        setCanvasBlockedByCors(true);
      }
    };

    paintCanvas();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(paintCanvas);
    ro.observe(container);
    return () => ro.disconnect();
  }, [imgReady, canvasBlockedByCors]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label={`${alt} (protected portrait)`}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
      className={`protected-portrait-surface relative h-full w-full select-none overflow-hidden ${className}`}
    >
      {!imgReady && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 animate-pulse motion-reduce:animate-none ${
            tone === 'navy' ? 'bg-[#10203A]' : 'bg-[#EAE3D5]'
          }`}
        />
      )}

      {/* Primary protected canvas (no raw downloadable <img> node) */}
      {!canvasBlockedByCors ? (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`pointer-events-none block h-full w-full transition-all duration-200 ease-out group-hover:scale-[1.03] ${
            imgReady ? 'opacity-100' : 'opacity-0'
          } ${shielded ? 'blur-2xl scale-105 opacity-20' : ''}`}
        />
      ) : (
        /* Graceful fallback if an external HTTPS URL blocks canvas readback */
        <div className="relative h-full w-full">
          <img
            src={src}
            alt=""
            draggable={false}
            referrerPolicy="no-referrer"
            className={`pointer-events-none h-full w-full object-contain transition-all duration-200 ${
              shielded ? 'blur-2xl scale-105 opacity-20' : ''
            }`}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-35"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(255,255,255,0.12) 0px, rgba(255,255,255,0.12) 1px, transparent 1px, transparent 3px), repeating-linear-gradient(-28deg, rgba(15,30,54,0.16) 0px, rgba(15,30,54,0.16) 1px, transparent 1px, transparent 22px)',
            }}
          />
        </div>
      )}

      {/* Transparent capture/interaction guard preventing long-press save or drag */}
      <div
        aria-hidden="true"
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
        className="absolute inset-0 z-10 bg-transparent"
      />

      {/* Quiet corner privacy badge */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2 bottom-2 z-20 inline-flex items-center gap-1 rounded-sm border border-[#D4AF60]/35 bg-[#0A1426]/70 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-[#E2C174]/95 backdrop-blur-[2px]"
      >
        <ShieldCheck className="h-2.5 w-2.5" />
        <span>Protected</span>
      </span>

      {/* Active Blur Veil when window loses focus / hidden / screenshot key triggered */}
      {shielded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#091324]/82 px-4 text-center backdrop-blur-md"
        >
          <ShieldCheck className="h-7 w-7 text-[#E2C174]" />
          <p className="mt-2 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#FBF9F5]">
            Privacy Shield Active
          </p>
          <p className="mt-1 text-[11px] text-[#FBF9F5]/75">
            Individual portrait protected against capture
          </p>
        </div>
      )}
    </div>
  );
}
