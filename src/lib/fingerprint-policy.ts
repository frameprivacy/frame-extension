/** Common buckets only. Odd counts like 6, 10, or 24 stand out more than they help. */
export function bucketHardwareConcurrency(cores: number): number {
  if (!Number.isFinite(cores) || cores < 1) return 4;
  return cores <= 4 ? 4 : 8;
}

/**
 * `navigator.deviceMemory` already tops out at 8. Reporting 8 matches the
 * largest, most common bucket instead of a per-user seed.
 */
export function normalizedDeviceMemory(): number {
  return 8;
}

export function quantizeChannel(value: number): number {
  if (!Number.isFinite(value)) return value;
  return value & 0xfc;
}

/** Offline audio only. Live playback is not passed through this. */
export function quantizeUnitSample(sample: number): number {
  if (!Number.isFinite(sample)) return sample;
  const clamped = Math.max(-1, Math.min(1, sample));
  return Math.round(clamped * 10000) / 10000;
}

export interface WebGlIdentity {
  vendor: string;
  renderer: string;
}

/**
 * Fixed, real-looking strings per platform. The same machine always reports
 * the same value, and that value is shared with other people on that platform.
 * It is not a random fingerprint.
 */
export function commonWebGl(platform: string, userAgent: string): WebGlIdentity {
  const ua = (userAgent || '').toLowerCase();
  const host = (platform || '').toLowerCase();
  if (ua.includes('android')) {
    return {
      vendor: 'Google Inc. (Qualcomm)',
      renderer: 'ANGLE (Qualcomm, Adreno (TM) 640, OpenGL ES 3.2)',
    };
  }
  if (host.includes('mac') || ua.includes('mac os x')) {
    return {
      vendor: 'Google Inc. (Apple)',
      renderer: 'ANGLE (Apple, ANGLE Metal Renderer: Apple M1, Unspecified Version)',
    };
  }
  if (host.includes('linux') || host.includes('cros')) {
    return {
      vendor: 'Google Inc. (Intel)',
      renderer: 'ANGLE (Intel, Mesa Intel(R) UHD Graphics (CML GT2), OpenGL 4.6)',
    };
  }
  return {
    vendor: 'Google Inc. (Intel)',
    renderer: 'ANGLE (Intel, Intel(R) UHD Graphics Direct3D11 vs_5_0 ps_5_0, D3D11)',
  };
}

const COMMON_FONTS = new Set([
  'arial',
  'helvetica',
  'helvetica neue',
  'times new roman',
  'times',
  'courier new',
  'courier',
  'verdana',
  'georgia',
  'trebuchet ms',
  'tahoma',
  'segoe ui',
  'calibri',
  'cambria',
  'sans-serif',
  'serif',
  'monospace',
  'system-ui',
  'cursive',
  'fantasy',
  'ui-sans-serif',
  'ui-serif',
  'ui-monospace',
  'ui-rounded',
  'liberation sans',
  'liberation serif',
  'liberation mono',
  'noto sans',
  'noto serif',
  'roboto',
  '-apple-system',
  'blinkmacsystemfont',
]);

const QUOTED_FAMILY = /["']([^"']+)["']/;
const FONT_SIZE =
  /(\d+(\.\d+)?)(px|pt|em|rem|%)(\s*\/\s*(\d+(\.\d+)?)(px|pt|em|rem|%)?)?/gi;
const FONT_STYLE =
  /\b(normal|italic|oblique|small-caps|bold|bolder|lighter|ultra-condensed|extra-condensed|condensed|semi-condensed|semi-expanded|expanded|extra-expanded|ultra-expanded)\b/gi;
const FONT_QUOTES = /["']/g;
const SPACE_RUN = /\s+/g;

export function normalizeFontFamily(family: string): string {
  SPACE_RUN.lastIndex = 0;
  return stripQuotes(family.trim()).replace(SPACE_RUN, ' ').toLowerCase();
}

function stripQuotes(value: string): string {
  let start = 0;
  let end = value.length;
  while (start < end && (value.charCodeAt(start) === 34 || value.charCodeAt(start) === 39)) start += 1;
  while (end > start && (value.charCodeAt(end - 1) === 34 || value.charCodeAt(end - 1) === 39)) end -= 1;
  return start === 0 && end === value.length ? value : value.slice(start, end);
}

export function isCommonFont(family: string): boolean {
  return COMMON_FONTS.has(normalizeFontFamily(family));
}

/**
 * System fonts outside the common set are hidden. A face the page added
 * (a webfont) is not a system-font probe, so it stays visible.
 */
export function hideFontCheck(family: string | null, pageProvided: boolean): boolean {
  if (!family || pageProvided || isCommonFont(family)) return false;
  return true;
}

/** First family from a CSS font shorthand, lowercased, or null. */
export function primaryFontFamily(font: string): string | null {
  if (!font) return null;
  const quoted = QUOTED_FAMILY.exec(font);
  const source = quoted?.[1] ?? font;
  FONT_SIZE.lastIndex = 0;
  FONT_STYLE.lastIndex = 0;
  FONT_QUOTES.lastIndex = 0;
  SPACE_RUN.lastIndex = 0;
  const withoutSize = source.replace(FONT_SIZE, ' ');
  const cleaned = withoutSize.replace(FONT_STYLE, ' ').replace(FONT_QUOTES, ' ');
  const comma = cleaned.indexOf(',');
  const first = (comma === -1 ? cleaned : cleaned.slice(0, comma)).trim().replace(SPACE_RUN, ' ').toLowerCase();
  return first || null;
}
