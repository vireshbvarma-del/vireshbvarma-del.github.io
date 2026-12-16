const MAX_IMAGE_DATA_URL_LENGTH = 340_000;
const MAX_RAW_UPLOAD_BYTES = 12 * 1024 * 1024; // 12 MB raw upload cap to prevent browser memory DoS

const ALLOWED_UPLOAD_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

const SAFE_LOCAL_ASSET_PATTERN =
  /^\/(src\/assets\/images|assets\/aistudio|assets\/events-2526)\/(?!.*\.\.)[a-zA-Z0-9._\-]+\.(jpg|jpeg|png|webp)$/i;
const SAFE_DATA_IMAGE_PATTERN = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

const OPTIMIZED_PNG_TO_JPG_BASES = new Set([
  'Gemini_Generated_Image_jkrqn7jkrqn7jkrq_4c1b8469.png',
  'image__10__3c3294d2.png',
  'image__11__25742bc5.png',
  'image__12__f81e1e55.png',
  'image__13__ea939bd8.png',
  'image__14__17f663a0.png',
  'image__1__422c14e3.png',
  'image_29b2c46a.png',
  'image__2__fb3cf51c.png',
  'image__3__d52aac41.png',
  'image_5196e710.png',
  'image__5__8564e745.png',
  'image__6__ee4924bc.png',
  'image__7__36d61945.png',
  'image__8__6ca7791a.png',
  'image__9__551ac70c.png',
  'image_e8c45c98.png',
]);

/**
 * Checks whether a hostname resolves to loopback, link-local, or RFC1918 private networks.
 */
function isPrivateOrLoopbackHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === 'localhost' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    return true;
  }

  // IPv4 literal check
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 metadata / link-local
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
  }

  return false;
}

/**
 * Returns a verified safe image URL or undefined if the input uses a disallowed scheme
 * (such as javascript:, data:image/svg+xml, data:text/html, http://), path traversal,
 * or loopback/private network hosts.
 */
export function sanitizeImageUrl(value?: string | null): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_IMAGE_DATA_URL_LENGTH) return undefined;

  if (SAFE_LOCAL_ASSET_PATTERN.test(trimmed)) {
    if (trimmed.startsWith('/assets/aistudio/') && trimmed.endsWith('.png')) {
      const baseName = trimmed.slice('/assets/aistudio/'.length);
      if (OPTIMIZED_PNG_TO_JPG_BASES.has(baseName)) {
        return `/assets/aistudio/${baseName.replace(/\.png$/i, '.jpg')}`;
      }
    }
    return trimmed;
  }

  if (SAFE_DATA_IMAGE_PATTERN.test(trimmed)) {
    return trimmed;
  }

  if (trimmed.startsWith('https://')) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'https:') return undefined;
      if (parsed.username || parsed.password) return undefined;
      if (isPrivateOrLoopbackHost(parsed.hostname)) return undefined;
      return parsed.toString();
    } catch {
      return undefined;
    }
  }

  return undefined;
}

/**
 * Validates optional or required image inputs for Admin forms.
 * Empty string is allowed for optional event cover images.
 */
export function isValidImageReference(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  return Boolean(sanitizeImageUrl(trimmed));
}

/**
 * Compresses an uploaded raster image file on the client using HTML5 canvas so it fits
 * comfortably under Firestore document size limits while blocking SVG/script uploads.
 */
export async function compressImageFile(file: File): Promise<{
  dataUrl: string;
  sizeKb: number;
}> {
  if (!ALLOWED_UPLOAD_MIME_TYPES.has(file.type)) {
    throw new Error('Please choose a standard raster image (JPG, PNG, WebP, or GIF). SVG files are not permitted.');
  }

  if (file.size <= 0 || file.size > MAX_RAW_UPLOAD_BYTES) {
    throw new Error('Image file must be under 12 MB before optimization.');
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image file.'));
      el.src = objectUrl;
    });

    const attempts: { maxDim: number; quality: number }[] = [
      { maxDim: 1200, quality: 0.82 },
      { maxDim: 1000, quality: 0.76 },
      { maxDim: 860, quality: 0.7 },
      { maxDim: 720, quality: 0.62 },
    ];

    for (const attempt of attempts) {
      const scale = Math.min(1, attempt.maxDim / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Your browser does not support image compression.');
      }

      ctx.fillStyle = '#F2EEE6';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      const dataUrl = canvas.toDataURL('image/jpeg', attempt.quality);
      if (dataUrl.length <= MAX_IMAGE_DATA_URL_LENGTH && SAFE_DATA_IMAGE_PATTERN.test(dataUrl)) {
        return {
          dataUrl,
          sizeKb: Math.round((dataUrl.length * 3) / 4 / 1024),
        };
      }
    }

    throw new Error(
      'This image is too large even after compression. Try a smaller photo or paste an https:// image URL.'
    );
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
