import { useLayoutEffect, useRef, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { sanitizeImageUrl } from '../lib/imageUtils';

interface EditorialImageProps {
  src?: string;
  alt: string;
  title?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}

export function EditorialImage({
  src,
  alt,
  title,
  className = '',
  imgClassName = '',
  priority = false,
}: EditorialImageProps) {
  const safeSrc = sanitizeImageUrl(src);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [failed, setFailed] = useState(!safeSrc);
  const [loaded, setLoaded] = useState(false);

  // Immediately mark cached images as loaded to eliminate flicker when switching filters or tabs
  useLayoutEffect(() => {
    setFailed(!safeSrc);
    const el = imgRef.current;
    if (safeSrc && el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [safeSrc]);

  if (failed || !safeSrc) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#EFEAE0] via-[#E7DFD2] to-[#DDD3C1] text-[#0F1E36] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#0F1E36]/15 bg-[#FBF9F5]/80">
          <BookOpen className="h-5 w-5 text-[#0F1E36]/75" aria-hidden="true" />
        </div>
        <p className="font-serif text-base font-medium text-[#0F1E36] max-w-[24ch]">
          {title || alt}
        </p>
        <p className="mt-1 font-mono text-[11px] text-[#57534E]">
          DLLE · K.P.B. Hinduja College
        </p>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#ECE6DA] ${className}`}>
      {!loaded && (
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#EFEAE0] via-[#E7DFD2] to-[#EFEAE0] animate-pulse motion-reduce:animate-none"
          aria-hidden="true"
        />
      )}
      <img
        ref={imgRef}
        src={safeSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding={priority ? 'sync' : 'async'}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover will-change-[opacity,filter,transform] transition-[opacity,filter,transform] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          loaded
            ? 'opacity-100 blur-0 scale-100'
            : 'opacity-0 blur-[6px] scale-[1.025] motion-reduce:blur-none motion-reduce:scale-100'
        } ${imgClassName}`}
      />
    </div>
  );
}
