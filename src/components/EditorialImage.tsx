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
          className="absolute inset-0 bg-[#ECE6DA]"
          aria-hidden="true"
        />
      )}
      <img
        ref={imgRef}
        src={safeSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover transition-opacity duration-250 ease-out ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${imgClassName}`}
      />
    </div>
  );
}
