import { MouseEvent, ReactNode, useRef, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';

interface CinemaPhotoCardProps {
  children: ReactNode;
  index?: number;
  className?: string;
  onClick?: () => void;
  as?: 'article' | 'figure' | 'div';
  tiltStrength?: number;
}

/**
 * Interactive 3D perspective card with:
 * - Scroll-triggered shutter clip-path reveal (even for cached images!)
 * - Smooth spring-damped mouse-tilt (rotateX / rotateY) on desktop pointers
 * - Cursor-tracking warm gold glass specular highlight
 */
export function CinemaPhotoCard({
  children,
  index = 0,
  className = '',
  onClick,
  as = 'article',
  tiltStrength = 6.5,
}: CinemaPhotoCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 24, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 24, mass: 0.6 });

  const rotateX = useTransform(smoothY, [0, 1], [tiltStrength, -tiltStrength]);
  const rotateY = useTransform(smoothX, [0, 1], [-tiltStrength, tiltStrength]);

  const glareX = useTransform(smoothX, [0, 1], ['0%', '100%']);
  const glareY = useTransform(smoothY, [0, 1], ['0%', '100%']);
  const glareBackground = useMotionTemplate`radial-gradient(360px circle at ${glareX} ${glareY}, rgba(246, 223, 156, 0.24), rgba(255, 255, 255, 0.08) 38%, transparent 72%)`;

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handleMouseEnter = () => {
    if (!prefersReducedMotion) setHovered(true);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const MotionTag =
    as === 'figure' ? motion.figure : as === 'div' ? motion.div : motion.article;

  return (
    <motion.div
      initial={
        prefersReducedMotion
          ? { opacity: 0 }
          : { opacity: 0, y: 34, scale: 0.94, clipPath: 'inset(10% 0% 0% 0% round 16px)' }
      }
      whileInView={
        prefersReducedMotion
          ? { opacity: 1 }
          : { opacity: 1, y: 0, scale: 1, clipPath: 'inset(0% 0% 0% 0% round 16px)' }
      }
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.62,
        delay: Math.min((index % 3) * 0.09, 0.24),
        ease: [0.16, 1, 0.3, 1],
      }}
      className={`[perspective:1100px] ${className}`}
    >
      <MotionTag
        ref={cardRef as never}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={
          prefersReducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
        }
        whileTap={prefersReducedMotion ? undefined : { scale: 0.975 }}
        className="relative h-full w-full will-change-transform rounded-2xl"
      >
        {children}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            style={{ background: glareBackground }}
            animate={{ opacity: hovered ? 1 : 0 }}
            transition={{ duration: 0.22 }}
            className="pointer-events-none absolute inset-0 z-30 rounded-2xl mix-blend-screen"
          />
        )}
      </MotionTag>
    </motion.div>
  );
}
