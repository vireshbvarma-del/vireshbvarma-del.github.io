import {
  PointerEvent as ReactPointerEvent,
  WheelEvent as ReactWheelEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { useReducedMotion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Expand,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Sparkles,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { GalleryItem } from '../data/dlleData';
import { sanitizeImageUrl } from '../lib/imageUtils';
import { HeritageCrest } from './HeritageDecor';

type VaultMode = 'sphere' | 'helix' | 'wall' | 'vortex';
type VaultCategory = 'All' | GalleryItem['category'];
type SpeedPreset = 'slow' | 'normal' | 'turbo';

const VAULT_CATEGORIES: VaultCategory[] = [
  'All',
  'Campus',
  'Outreach',
  'Sustainability',
  'Entrepreneurship',
  'Awards',
];

const VAULT_MODES: { id: VaultMode; label: string; subtitle: string }[] = [
  { id: 'sphere', label: 'Sphere', subtitle: 'Fibonacci Globe' },
  { id: 'helix', label: 'Helix', subtitle: 'Double Spiral' },
  { id: 'vortex', label: 'Vortex', subtitle: 'Saturn Ring' },
  { id: 'wall', label: 'Wall', subtitle: 'IMAX Arc' },
];

const SPEED_MULTIPLIER: Record<SpeedPreset, number> = {
  slow: 0.45,
  normal: 1,
  turbo: 2.35,
};

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface StarParticle {
  x: number;
  y: number;
  r: number;
  alpha: number;
  speed: number;
  phase: number;
  gold: boolean;
}

function computeTargetPosition(
  index: number,
  total: number,
  mode: VaultMode,
  radius: number
): Vec3 {
  if (total <= 0) return { x: 0, y: 0, z: 0 };

  if (mode === 'sphere') {
    const phi = Math.acos(1 - (2 * (index + 0.5)) / total);
    const theta = Math.PI * (1 + Math.sqrt(5)) * index;
    return {
      x: radius * Math.sin(phi) * Math.cos(theta),
      y: radius * 0.78 * Math.cos(phi),
      z: radius * Math.sin(phi) * Math.sin(theta),
    };
  }

  if (mode === 'helix') {
    const angle = index * 0.68;
    const heightSpan = Math.min(radius * 1.5, 380);
    const y = ((index / Math.max(1, total - 1)) - 0.5) * heightSpan;
    const ringR = radius * 0.98 + (index % 2 === 0 ? 12 : -12);
    return {
      x: ringR * Math.cos(angle),
      y,
      z: ringR * Math.sin(angle),
    };
  }

  if (mode === 'vortex') {
    // Double tilted Saturn rings spinning dramatically around the golden crest
    const outerCount = Math.ceil(total * 0.62);
    const isOuter = index < outerCount;
    const localIdx = isOuter ? index : index - outerCount;
    const localTotal = isOuter ? outerCount : Math.max(1, total - outerCount);
    const angle = (localIdx / localTotal) * Math.PI * 2;
    const r = isOuter ? radius * 1.24 : radius * 0.76;
    const tilt = isOuter ? 0.24 : -0.45;
    const x = r * Math.cos(angle);
    const zBase = r * Math.sin(angle);
    const y = zBase * Math.sin(tilt);
    const z = zBase * Math.cos(tilt);
    return { x, y, z };
  }

  // Curved IMAX panoramic wall
  const cols = total >= 16 ? 8 : Math.max(4, Math.ceil(total / 2));
  const rows = Math.ceil(total / cols);
  const col = index % cols;
  const row = Math.floor(index / cols);
  const angleStep = (Math.PI * 2) / cols;
  const angle = col * angleStep + (row % 2 === 1 ? angleStep * 0.28 : 0);
  const rowSpacing = Math.min(radius * 0.48, 146);
  const y = (row - (rows - 1) / 2) * rowSpacing;
  const wallR = radius * 1.14;
  return {
    x: wallR * Math.sin(angle),
    y,
    z: wallR * Math.cos(angle),
  };
}

function seededShuffle<T>(arr: T[], seed: number): T[] {
  if (seed === 0) return arr;
  const copy = [...arr];
  let s = seed * 9301 + 49297;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function createStarfield(count: number): StarParticle[] {
  const out: StarParticle[] = [];
  let s = 4219;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = 0; i < count; i++) {
    out.push({
      x: rand(),
      y: rand(),
      r: 0.7 + rand() * 1.9,
      alpha: 0.16 + rand() * 0.52,
      speed: 0.008 + rand() * 0.022,
      phase: rand() * Math.PI * 2,
      gold: rand() > 0.32,
    });
  }
  return out;
}

interface MemoryOrbitVaultProps {
  items: GalleryItem[];
  onInspectPhoto: (items: GalleryItem[], index: number) => void;
}

export function MemoryOrbitVault({ items, onInspectPhoto }: MemoryOrbitVaultProps) {
  const prefersReducedMotion = useReducedMotion();
  const [mode, setMode] = useState<VaultMode>('sphere');
  const [category, setCategory] = useState<VaultCategory>('All');
  const [isPlaying, setIsPlaying] = useState(true);
  const [speedPreset, setSpeedPreset] = useState<SpeedPreset>('normal');
  const [zoom, setZoom] = useState(1);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [hoveredItem, setHoveredItem] = useState<GalleryItem | null>(null);
  const [spotlightActive, setSpotlightActive] = useState(false);
  const [spotlightIdx, setSpotlightIdx] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [stageSize, setStageSize] = useState({ width: 960, height: 540 });

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const centerCoreRef = useRef<HTMLDivElement | null>(null);
  const ringOuterRef = useRef<HTMLDivElement | null>(null);
  const ringInnerRef = useRef<HTMLDivElement | null>(null);
  const starsRef = useRef<StarParticle[]>(createStarfield(68));

  // Physics refs for silky-smooth 60fps updates
  const rotRef = useRef({ yaw: 0.35, pitch: -0.15 });
  const targetRotRef = useRef<{ yaw: number; pitch: number } | null>(null);
  const velRef = useRef({ yaw: 0, pitch: 0 });
  const burstRef = useRef(0);
  const pointerParallaxRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const dragRef = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    moved: 0,
    pointerId: -1,
  });
  const currentPosRef = useRef<Vec3[]>([]);
  const hoveredRef = useRef(false);
  const playingRef = useRef(isPlaying);
  const speedRef = useRef<SpeedPreset>(speedPreset);
  const zoomRef = useRef(zoom);
  const modeRef = useRef<VaultMode>(mode);
  const spotlightRef = useRef({ active: false, idx: 0 });

  playingRef.current = isPlaying;
  speedRef.current = speedPreset;
  zoomRef.current = zoom;
  modeRef.current = mode;
  spotlightRef.current = { active: spotlightActive, idx: spotlightIdx };

  const vaultItems = useMemo(() => {
    const valid = items.filter((g) => Boolean(sanitizeImageUrl(g.image)));
    const filtered = category === 'All' ? valid : valid.filter((g) => g.category === category);
    return seededShuffle(filtered, shuffleSeed).slice(0, 24);
  }, [items, category, shuffleSeed]);

  const radius = useMemo(() => {
    const minDim = Math.min(stageSize.width, stageSize.height);
    if (stageSize.width < 520) return Math.max(152, Math.min(198, stageSize.width * 0.43));
    if (stageSize.width < 920) return Math.max(220, Math.min(285, minDim * 0.56));
    return Math.max(275, Math.min(isFullscreen ? 390 : 350, minDim * 0.62));
  }, [stageSize, isFullscreen]);

  const cardDims = useMemo(() => {
    if (stageSize.width < 520) return { w: 112, h: 76 };
    if (stageSize.width < 920) return { w: 150, h: 102 };
    return isFullscreen ? { w: 196, h: 132 } : { w: 180, h: 120 };
  }, [stageSize.width, isFullscreen]);

  const targetPositions = useMemo(
    () =>
      vaultItems.map((_, idx) =>
        computeTargetPosition(idx, vaultItems.length, mode, radius)
      ),
    [vaultItems, mode, radius]
  );

  // Trigger dramatic radial expansion burst when switching mode or shuffling
  const triggerMorphBurst = useCallback((strength = 0.42) => {
    burstRef.current = strength;
  }, []);

  const handleModeChange = (nextMode: VaultMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    setSpotlightActive(false);
    targetRotRef.current = null;
    triggerMorphBurst(0.45);
  };

  const handleShuffle = () => {
    setShuffleSeed((s) => s + 1);
    triggerMorphBurst(0.55);
  };

  // Focus camera directly onto a specific memory index
  const focusMemory = useCallback(
    (idx: number) => {
      const len = targetPositions.length;
      if (len === 0) return;
      const bounded = ((idx % len) + len) % len;
      const pos = targetPositions[bounded];
      if (!pos) return;
      setSpotlightIdx(bounded);
      setSpotlightActive(true);
      const targetYaw = -Math.atan2(pos.x, pos.z);
      const horiz = Math.hypot(pos.x, pos.z);
      const targetPitch = Math.max(-0.55, Math.min(0.55, Math.atan2(pos.y, horiz) * 0.85));
      targetRotRef.current = { yaw: targetYaw, pitch: targetPitch };
    },
    [targetPositions]
  );

  // Lock body scroll & Escape handler in Fullscreen Museum Mode
  useEffect(() => {
    if (!isFullscreen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
      } else if (e.key === 'ArrowRight' && vaultItems.length > 0) {
        focusMemory(spotlightIdx + 1);
      } else if (e.key === 'ArrowLeft' && vaultItems.length > 0) {
        focusMemory(spotlightIdx - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [isFullscreen, vaultItems.length, spotlightIdx, focusMemory]);

  // Measure stage responsively
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isFullscreen]);

  // Auto-advance spotlight tour when active
  useEffect(() => {
    if (!spotlightActive || vaultItems.length <= 1 || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      if (!dragRef.current.active && !hoveredRef.current) {
        setSpotlightIdx((prev) => {
          const next = (prev + 1) % vaultItems.length;
          const pos = targetPositions[next];
          if (pos) {
            const targetYaw = -Math.atan2(pos.x, pos.z);
            const horiz = Math.hypot(pos.x, pos.z);
            const targetPitch = Math.max(-0.55, Math.min(0.55, Math.atan2(pos.y, horiz) * 0.85));
            targetRotRef.current = { yaw: targetYaw, pitch: targetPitch };
          }
          return next;
        });
      }
    }, 3600);
    return () => window.clearInterval(timer);
  }, [spotlightActive, vaultItems.length, targetPositions, prefersReducedMotion]);

  // Sync current positions length
  useEffect(() => {
    while (currentPosRef.current.length < targetPositions.length) {
      currentPosRef.current.push({ x: 0, y: 0, z: 0 });
    }
    currentPosRef.current.length = targetPositions.length;
  }, [targetPositions.length]);

  // 60fps 3D projection + starfield constellation canvas loop
  useEffect(() => {
    if (prefersReducedMotion || vaultItems.length === 0) return;

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      // Decay radial burst impulse
      burstRef.current *= Math.pow(0.04, dt);
      if (burstRef.current < 0.004) burstRef.current = 0;
      const burstScale = 1 + burstRef.current;

      // Smooth pointer parallax easing
      const ppx = pointerParallaxRef.current;
      ppx.x += (ppx.tx - ppx.x) * Math.min(1, dt * 4);
      ppx.y += (ppx.ty - ppx.y) * Math.min(1, dt * 4);

      if (!dragRef.current.active) {
        if (targetRotRef.current) {
          // Shortest-angle glide to spotlight memory
          let dyaw = targetRotRef.current.yaw - rotRef.current.yaw;
          while (dyaw > Math.PI) dyaw -= Math.PI * 2;
          while (dyaw < -Math.PI) dyaw += Math.PI * 2;
          const dpitch = targetRotRef.current.pitch - rotRef.current.pitch;
          rotRef.current.yaw += dyaw * Math.min(1, dt * 4.5);
          rotRef.current.pitch += dpitch * Math.min(1, dt * 4.5);
        } else {
          rotRef.current.yaw += velRef.current.yaw;
          rotRef.current.pitch += velRef.current.pitch;
          velRef.current.yaw *= Math.pow(0.05, dt);
          velRef.current.pitch *= Math.pow(0.05, dt);
          if (Math.abs(velRef.current.yaw) < 0.0001) velRef.current.yaw = 0;
          if (Math.abs(velRef.current.pitch) < 0.0001) velRef.current.pitch = 0;

          if (playingRef.current) {
            const mult = SPEED_MULTIPLIER[speedRef.current];
            const hoverDamp = hoveredRef.current ? 0.22 : 1;
            rotRef.current.yaw += 0.24 * mult * hoverDamp * dt;
            if (modeRef.current === 'wall') {
              rotRef.current.pitch += (-0.06 - rotRef.current.pitch) * Math.min(1, dt * 3);
            } else if (modeRef.current === 'vortex') {
              rotRef.current.pitch += (-0.18 - rotRef.current.pitch) * Math.min(1, dt * 3);
            }
          }
        }
      }

      const maxPitch = modeRef.current === 'wall' ? 0.36 : 0.78;
      rotRef.current.pitch = Math.max(-maxPitch, Math.min(maxPitch, rotRef.current.pitch));

      const cosY = Math.cos(rotRef.current.yaw);
      const sinY = Math.sin(rotRef.current.yaw);
      const cosX = Math.cos(rotRef.current.pitch);
      const sinX = Math.sin(rotRef.current.pitch);
      const activeZoom = zoomRef.current;
      const perspective = radius * 2.9;
      const lerpAlpha = Math.min(1, dt * 5.6);

      // Opposite parallax motion on center golden crest & tilted rings
      const cxOff = -ppx.x * 16;
      const cyOff = -ppx.y * 12;
      if (centerCoreRef.current) {
        const pulse = 1 + Math.sin(now * 0.0022) * 0.05 + burstRef.current * 0.28;
        centerCoreRef.current.style.transform = `translate(calc(-50% + ${cxOff.toFixed(1)}px), calc(-50% + ${cyOff.toFixed(1)}px)) scale(${pulse.toFixed(3)})`;
      }
      if (ringOuterRef.current) {
        const ringTiltX = 68 + ppx.y * 8;
        const ringSpin = (now * 0.012) % 360;
        ringOuterRef.current.style.transform = `translate(-50%, -50%) rotateX(${ringTiltX.toFixed(1)}deg) rotateZ(${ringSpin.toFixed(1)}deg)`;
      }
      if (ringInnerRef.current) {
        const ringTiltX = 72 - ppx.y * 6;
        const ringSpin = (-now * 0.02) % 360;
        ringInnerRef.current.style.transform = `translate(-50%, -50%) rotateX(${ringTiltX.toFixed(1)}deg) rotateZ(${ringSpin.toFixed(1)}deg)`;
      }

      // Compute projected 2D/3D positions for cards + constellation lines
      const projectedFront: { x: number; y: number; z: number }[] = [];
      const spot = spotlightRef.current;

      for (let i = 0; i < targetPositions.length; i++) {
        const el = cardRefs.current[i];
        const target = targetPositions[i];
        const cur = currentPosRef.current[i];
        if (!el || !target || !cur) continue;

        cur.x += (target.x * burstScale * activeZoom - cur.x) * lerpAlpha;
        cur.y += (target.y * burstScale * activeZoom - cur.y) * lerpAlpha;
        cur.z += (target.z * burstScale * activeZoom - cur.z) * lerpAlpha;

        const x1 = cur.x * cosY - cur.z * sinY;
        const z1 = cur.x * sinY + cur.z * cosY;
        const y2 = cur.y * cosX - z1 * sinX;
        const z2 = cur.y * sinX + z1 * cosX;

        const isSpot = spot.active && spot.idx === i;
        const depthScale = Math.max(0.4, perspective / Math.max(radius * 0.9, perspective - z2));
        const finalScale = isSpot ? depthScale * 1.18 : depthScale;
        const px = x1 * depthScale + ppx.x * (z2 / radius) * 14;
        const py = y2 * depthScale + ppx.y * (z2 / radius) * 10;

        const normZ = (z2 + radius * 1.15 * activeZoom) / (radius * 2.3 * activeZoom);
        const clampedZ = Math.max(0, Math.min(1, normZ));

        // Real 3D card perspective facing tilt
        const faceYaw = Math.max(-28, Math.min(28, (x1 / (radius * activeZoom)) * -24));
        const facePitch = Math.max(-18, Math.min(18, (y2 / (radius * activeZoom)) * 14));

        const opacity = isSpot
          ? 1
          : spot.active
            ? 0.16 + clampedZ * 0.42
            : 0.24 + clampedZ * 0.76;
        const zIndex = isSpot ? 220 : Math.round(clampedZ * 100) + 10;

        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) perspective(900px) rotateY(${isSpot ? 0 : faceYaw.toFixed(1)}deg) rotateX(${isSpot ? 0 : facePitch.toFixed(1)}deg) scale(${finalScale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(zIndex);
        el.style.filter = isSpot
          ? 'brightness(1.08) drop-shadow(0 0 24px rgba(229,198,122,0.65))'
          : clampedZ < 0.34
            ? `brightness(${(0.48 + clampedZ * 0.95).toFixed(2)}) saturate(0.72) blur(${((0.34 - clampedZ) * 2.4).toFixed(1)}px)`
            : 'none';

        if (clampedZ > 0.48) {
          projectedFront.push({ x: px, y: py, z: clampedZ });
        }
      }

      // Draw shimmering starfield & golden constellation links onto background canvas
      const canvas = canvasRef.current;
      if (canvas) {
        const w = stageSize.width;
        const h = stageSize.height;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, w, h);

          // Twinkling gold & ivory stars
          const stars = starsRef.current;
          for (let i = 0; i < stars.length; i++) {
            const st = stars[i];
            st.y -= st.speed * dt;
            if (st.y < -0.02) st.y = 1.02;
            const twinkle = 0.6 + 0.4 * Math.sin(now * 0.002 + st.phase);
            const sx = st.x * w + ppx.x * 12;
            const sy = st.y * h + ppx.y * 8;
            ctx.beginPath();
            ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
            ctx.fillStyle = st.gold
              ? `rgba(229, 198, 122, ${(st.alpha * twinkle).toFixed(3)})`
              : `rgba(251, 249, 245, ${(st.alpha * twinkle * 0.7).toFixed(3)})`;
            ctx.fill();
          }

          // Constellation lines connecting front memories to center crest & neighbors
          const cx = w / 2;
          const cy = h / 2;
          ctx.lineWidth = 0.8;
          for (let i = 0; i < projectedFront.length; i++) {
            const a = projectedFront[i];
            const coreAlpha = (a.z - 0.45) * 0.22;
            if (coreAlpha > 0.01) {
              ctx.strokeStyle = `rgba(212, 175, 96, ${coreAlpha.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(cx + cxOff, cy + cyOff);
              ctx.lineTo(cx + a.x, cy + a.y);
              ctx.stroke();
            }
            for (let j = i + 1; j < projectedFront.length; j++) {
              const b = projectedFront[j];
              const dist = Math.hypot(a.x - b.x, a.y - b.y);
              if (dist < radius * 0.92) {
                const lineAlpha = (1 - dist / (radius * 0.92)) * 0.22;
                ctx.strokeStyle = `rgba(240, 213, 143, ${lineAlpha.toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(cx + a.x, cy + a.y);
                ctx.lineTo(cx + b.x, cy + b.y);
                ctx.stroke();
              }
            }
          }
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [prefersReducedMotion, targetPositions, radius, vaultItems.length, stageSize]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    dragRef.current = {
      active: true,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: 0,
      pointerId: e.pointerId,
    };
    velRef.current = { yaw: 0, pitch: 0 };
    targetRotRef.current = null;
    if (spotlightActive) setSpotlightActive(false);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (rect && rect.width > 0 && rect.height > 0) {
      pointerParallaxRef.current.tx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerParallaxRef.current.ty = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    }

    if (!dragRef.current.active || dragRef.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    dragRef.current.moved += Math.abs(dx) + Math.abs(dy);

    const sens = 0.0066;
    rotRef.current.yaw += dx * sens;
    rotRef.current.pitch += dy * sens;
    velRef.current.yaw = dx * sens * 0.72;
    velRef.current.pitch = dy * sens * 0.72;
  };

  const handleWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !isFullscreen) return;
    e.preventDefault();
    setZoom((z) => Math.max(0.74, Math.min(1.38, Number((z - e.deltaY * 0.0008).toFixed(2)))));
  };

  const endDrag = () => {
    dragRef.current.active = false;
  };

  const handleResetView = () => {
    rotRef.current = { yaw: 0.35, pitch: -0.15 };
    targetRotRef.current = null;
    velRef.current = { yaw: 0, pitch: 0 };
    setSpotlightActive(false);
    setMode('sphere');
    setCategory('All');
    setSpeedPreset('normal');
    setZoom(1);
    setShuffleSeed(0);
    setIsPlaying(true);
    triggerMorphBurst(0.45);
  };

  const cycleSpeed = () => {
    setSpeedPreset((prev) =>
      prev === 'slow' ? 'normal' : prev === 'normal' ? 'turbo' : 'slow'
    );
  };

  if (items.length === 0) return null;

  const activeCaptionItem =
    spotlightActive && vaultItems[spotlightIdx]
      ? vaultItems[spotlightIdx]
      : hoveredItem;

  const stageElement = (
    <div
      ref={stageRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onWheel={handleWheel}
      onPointerLeave={() => {
        endDrag();
        hoveredRef.current = false;
        setHoveredItem(null);
        pointerParallaxRef.current.tx = 0;
        pointerParallaxRef.current.ty = 0;
      }}
      onPointerEnter={() => {
        hoveredRef.current = true;
      }}
      className={`relative w-full overflow-hidden select-none touch-none cursor-grab active:cursor-grabbing ${
        isFullscreen
          ? 'h-full rounded-none border-0 bg-[#040914]'
          : 'mt-6 h-[430px] sm:h-[520px] lg:h-[600px] rounded-3xl border border-[#D4AF60]/35 bg-gradient-to-b from-[#071124]/92 via-[#0A172D]/78 to-[#040A16]/95 shadow-[inset_0_0_110px_rgba(0,0,0,0.75),0_32px_80px_-24px_rgba(0,0,0,0.85)]'
      }`}
    >
      {/* Dynamic Starfield & Golden Constellation Lines Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Tilted 3D Gyroscope Orbital Rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ perspective: '900px' }}
      >
        <div
          ref={ringOuterRef}
          className="absolute left-1/2 top-1/2 rounded-full border border-[#D4AF60]/28 shadow-[0_0_40px_rgba(212,175,96,0.12)]"
          style={{ width: radius * 2.15, height: radius * 2.15 }}
        />
        <div
          ref={ringInnerRef}
          className="absolute left-1/2 top-1/2 rounded-full border border-dashed border-[#E8C97E]/30"
          style={{ width: radius * 1.48, height: radius * 1.48 }}
        />
      </div>

      {/* Floating Center Golden DLLE Crest Core */}
      <div
        ref={centerCoreRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 z-[2] flex flex-col items-center justify-center rounded-full border border-[#D4AF60]/45 bg-[#071226]/78 p-4 sm:p-5 shadow-[0_0_85px_rgba(212,175,96,0.34),inset_0_0_24px_rgba(212,175,96,0.16)] backdrop-blur-sm"
      >
        <HeritageCrest variant="watermark" className="h-14 w-14 sm:h-20 sm:w-20 opacity-90" />
        <span className="mt-1 font-mono text-[8.5px] sm:text-[9.5px] uppercase tracking-[0.26em] text-[#F2D68A]">
          DLLE
        </span>
      </div>

      {/* Top Overlay Toolbar inside Fullscreen Mode */}
      {isFullscreen && (
        <div className="pointer-events-auto absolute inset-x-4 top-4 z-[260] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#D4AF60]/35 bg-[#060E1D]/88 p-1 backdrop-blur-md">
            {VAULT_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleModeChange(m.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                  mode === m.id
                    ? 'bg-[#D4AF60] text-[#081326]'
                    : 'text-[#FBF9F5]/80 hover:text-[#FBF9F5]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF60]/45 bg-[#060E1D]/90 px-3.5 py-2 text-xs font-semibold text-[#F5DC93] hover:bg-[#132645] transition-colors cursor-pointer backdrop-blur-md"
          >
            <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Exit Fullscreen</span>
          </button>
        </div>
      )}

      {/* 3D Orbiting Photo Frames */}
      <div className="pointer-events-none absolute left-1/2 top-1/2">
        {vaultItems.map((item, idx) => {
          const safeSrc = sanitizeImageUrl(item.image);
          const isSpot = spotlightActive && spotlightIdx === idx;
          return (
            <button
              key={item.id}
              ref={(node) => {
                cardRefs.current[idx] = node;
              }}
              type="button"
              aria-label={`Inspect ${item.title}`}
              onMouseEnter={() => {
                hoveredRef.current = true;
                setHoveredItem(item);
              }}
              onMouseLeave={() => {
                setHoveredItem((cur) => (cur?.id === item.id ? null : cur));
              }}
              onFocus={() => setHoveredItem(item)}
              onClick={() => {
                if (dragRef.current.moved < 8) {
                  onInspectPhoto(vaultItems, idx);
                }
              }}
              style={{
                width: cardDims.w,
                height: cardDims.h,
                willChange: 'transform, opacity, filter',
              }}
              className={`pointer-events-auto group absolute left-0 top-0 overflow-hidden rounded-xl border p-0.5 transition-[border-color,box-shadow] duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C67A] ${
                isSpot
                  ? 'border-[#FFE69A] bg-[#162B4E] shadow-[0_0_38px_rgba(229,198,122,0.72)]'
                  : 'border-[#D4AF60]/45 bg-[#0A172D] shadow-[0_18px_42px_-10px_rgba(0,0,0,0.88)] hover:border-[#F5DC93] hover:shadow-[0_0_32px_rgba(212,175,96,0.58)]'
              }`}
            >
              <div className="relative h-full w-full overflow-hidden rounded-[9px] bg-[#0B172C]">
                <img
                  src={safeSrc}
                  alt={item.title}
                  draggable={false}
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-108"
                />
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050C18]/92 via-[#050C18]/45 to-transparent px-2 py-1.5 transition-opacity duration-200 flex items-center justify-between gap-1 ${
                    isSpot ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  }`}
                >
                  <span className="truncate font-serif text-[10px] sm:text-[11px] font-medium text-[#FBF9F5]">
                    {item.title}
                  </span>
                  <Expand className="h-3 w-3 shrink-0 text-[#E5C67A]" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Cinematic Bottom HUD Bar */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 sm:inset-x-5 sm:bottom-4 z-[240] flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[#D4AF60]/40 bg-[#060E1D]/88 px-3 py-1.5 text-[11px] text-[#FBF9F5]/88 backdrop-blur-md max-w-full">
          <Compass className="h-3.5 w-3.5 text-[#E5C67A] shrink-0" aria-hidden="true" />
          <span className="truncate max-w-[200px] sm:max-w-[360px]">
            {activeCaptionItem ? (
              <>
                <strong className="font-semibold text-[#F5DC93]">{activeCaptionItem.title}</strong>
                <span className="text-white/45 mx-1.5">·</span>
                <span className="text-white/75">{activeCaptionItem.date}</span>
              </>
            ) : (
              'Drag to spin · Morph shapes · Tap any frame'
            )}
          </span>
          {spotlightActive && vaultItems[spotlightIdx] && (
            <button
              type="button"
              onClick={() => onInspectPhoto(vaultItems, spotlightIdx)}
              className="ml-1 inline-flex items-center gap-1 rounded-full bg-[#D4AF60] px-2 py-0.5 text-[10px] font-semibold text-[#081326] hover:bg-[#F0D58F] cursor-pointer shrink-0"
            >
              <span>Open</span>
            </button>
          )}
        </div>

        <div className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#060E1D]/88 px-2 py-1 backdrop-blur-md">
          <button
            type="button"
            onClick={() => focusMemory(spotlightIdx - 1)}
            aria-label="Spotlight previous memory"
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#FBF9F5]/80 hover:bg-white/10 hover:text-[#E5C67A] cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (spotlightActive) {
                setSpotlightActive(false);
                targetRotRef.current = null;
              } else {
                focusMemory(spotlightIdx);
              }
            }}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-semibold transition-colors cursor-pointer ${
              spotlightActive
                ? 'bg-[#D4AF60] text-[#081326]'
                : 'text-[#F5DC93] hover:bg-white/10'
            }`}
          >
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            <span>{spotlightActive ? 'Stop Tour' : 'Auto Tour'}</span>
          </button>
          <button
            type="button"
            onClick={() => focusMemory(spotlightIdx + 1)}
            aria-label="Spotlight next memory"
            className="flex h-7 w-7 items-center justify-center rounded-full text-[#FBF9F5]/80 hover:bg-white/10 hover:text-[#E5C67A] cursor-pointer"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <section
      id="memory-vault"
      aria-label="Interactive 3D DLLE Memory Vault"
      className="relative scroll-mt-16 overflow-hidden border-y border-[#D4AF60]/35 bg-[#050C1A] text-[#FBF9F5]"
    >
      {/* Atmospheric Radial Spotlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 65% 50% at 50% 52%, rgba(212,175,96,0.18) 0%, rgba(15,30,54,0.34) 48%, transparent 78%), radial-gradient(circle at 10% 16%, rgba(212,175,96,0.1), transparent 36%), radial-gradient(circle at 90% 84%, rgba(47,96,168,0.22), transparent 42%)',
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        {/* Masthead & Mode Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E5C67A]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>3D Constellation Archive · Live Portal Photos</span>
            </p>
            <h2 className="mt-2 font-serif text-3xl sm:text-4xl lg:text-[44px] font-semibold tracking-[-0.015em] text-[#FBF9F5] leading-tight text-balance">
              DLLE 3D Hall of Memories
            </h2>
            <p className="mt-2.5 text-sm sm:text-[15px] text-[#FBF9F5]/75 leading-relaxed">
              Morph our campus archive across Sphere, Spiral Helix, Saturn Vortex, and IMAX Wall.
              Launch Auto Tour, tweak orbit speed &amp; zoom, or expand into Fullscreen Museum Mode.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="3D formation layout"
              className="inline-flex rounded-xl border border-[#D4AF60]/35 bg-[#0A172D]/90 p-1 backdrop-blur-md"
            >
              {VAULT_MODES.map((m) => {
                const active = mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleModeChange(m.id)}
                    aria-pressed={active}
                    title={m.subtitle}
                    className={`rounded-lg px-2.5 sm:px-3 py-2 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#D4AF60] text-[#081326] shadow-xs'
                        : 'text-[#FBF9F5]/78 hover:text-[#FBF9F5]'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            {!prefersReducedMotion && (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? 'Pause orbit' : 'Resume orbit'}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-[#E5C67A] hover:border-[#D4AF60]/60 hover:bg-white/[0.12] transition-colors cursor-pointer"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={cycleSpeed}
                  title={`Orbit speed: ${speedPreset}`}
                  aria-label={`Change orbit speed (currently ${speedPreset})`}
                  className="inline-flex h-10 items-center gap-1 rounded-xl border border-white/15 bg-white/[0.06] px-2.5 font-mono text-[10.5px] uppercase text-[#FBF9F5] hover:border-[#D4AF60]/60 hover:text-[#E5C67A] transition-colors cursor-pointer"
                >
                  <Zap className="h-3.5 w-3.5 text-[#E5C67A]" aria-hidden="true" />
                  <span>{speedPreset}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.14).toFixed(2))))}
                  aria-label="Zoom out"
                  title="Zoom out"
                  className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-[#FBF9F5] hover:border-[#D4AF60]/60 hover:text-[#E5C67A] transition-colors cursor-pointer"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.32, Number((z + 0.14).toFixed(2))))}
                  aria-label="Zoom in"
                  title="Zoom in"
                  className="hidden sm:flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-[#FBF9F5] hover:border-[#D4AF60]/60 hover:text-[#E5C67A] transition-colors cursor-pointer"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleShuffle}
                  aria-label="Shuffle orbiting photos"
                  title="Shuffle burst"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-[#FBF9F5] hover:border-[#D4AF60]/60 hover:text-[#E5C67A] transition-colors cursor-pointer"
                >
                  <Shuffle className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleResetView}
                  aria-label="Reset 3D view"
                  title="Reset"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-[#FBF9F5] hover:border-[#D4AF60]/60 hover:text-[#E5C67A] transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullscreen(true)}
                  aria-label="Open fullscreen 3D museum mode"
                  title="Fullscreen Mode"
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#D4AF60]/50 bg-[#D4AF60]/16 px-3 text-xs font-semibold text-[#F5DC93] hover:bg-[#D4AF60]/26 transition-colors cursor-pointer"
                >
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden md:inline">Fullscreen</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Category Filter Strip */}
        <div className="mt-6 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {VAULT_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setSpotlightActive(false);
                  triggerMorphBurst(0.35);
                }}
                className={`min-h-[34px] rounded-full border px-3.5 py-1 text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'border-[#D4AF60] bg-[#D4AF60]/20 text-[#F2D68A]'
                    : 'border-white/12 bg-white/[0.04] text-[#FBF9F5]/68 hover:border-white/30 hover:text-[#FBF9F5]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Main 3D Stage (or calm reduced-motion grid) */}
        {prefersReducedMotion ? (
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {vaultItems.slice(0, 12).map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onInspectPhoto(vaultItems, idx)}
                className="group relative aspect-[3/2] overflow-hidden rounded-xl border border-[#D4AF60]/35 bg-[#0A172D] cursor-pointer"
              >
                <img
                  src={sanitizeImageUrl(item.image)}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        ) : isFullscreen && typeof document !== 'undefined' ? (
          createPortal(
            <div
              className="fixed inset-0 z-50 bg-[#040914]"
              role="dialog"
              aria-modal="true"
              aria-label="Fullscreen 3D Hall of Memories"
            >
              {stageElement}
            </div>,
            document.body
          )
        ) : (
          stageElement
        )}
      </div>
    </section>
  );
}
