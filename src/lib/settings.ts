export const BOOLEAN_SETTING_IDS = [
  'protectWebRtc',
  'blockThirdPartyCookies',
  'sendGpc',
  'disableAdPrivacyApis',
  'disableHyperlinkAuditing',
  'disableNetworkPrediction',
  'trimReferrers',
  'fingerprintProtection',
  'sendDoNotTrack',
  'disableSearchSuggestions',
  'disableAlternateErrorPages',
  'stripTrackers',
  'aliasAutofill',
] as const;

export type BooleanSettingId = (typeof BOOLEAN_SETTING_IDS)[number];

export interface Settings {
  version: 1;
  fingerprintHosts: Record<string, boolean>;
  /** Exact hosts that differ from `stripTrackers`. The network rule also covers subdomains. */
  trackerHosts: Record<string, boolean>;
  protectWebRtc: boolean;
  blockThirdPartyCookies: boolean;
  sendGpc: boolean;
  disableAdPrivacyApis: boolean;
  disableHyperlinkAuditing: boolean;
  disableNetworkPrediction: boolean;
  trimReferrers: boolean;
  fingerprintProtection: boolean;
  sendDoNotTrack: boolean;
  disableSearchSuggestions: boolean;
  disableAlternateErrorPages: boolean;
  stripTrackers: boolean;
  /** Offer a Frame email alias in email fields. Only runs when signed in with the aliases scope. */
  aliasAutofill: boolean;
}

export function defaultSettings(): Settings {
  return {
    version: 1,
    fingerprintHosts: {},
    trackerHosts: {},
    protectWebRtc: true,
    blockThirdPartyCookies: true,
    sendGpc: true,
    disableAdPrivacyApis: true,
    disableHyperlinkAuditing: true,
    disableNetworkPrediction: true,
    trimReferrers: true,
    fingerprintProtection: true,
    sendDoNotTrack: true,
    disableSearchSuggestions: true,
    disableAlternateErrorPages: true,
    stripTrackers: true,
    aliasAutofill: true,
  };
}

export function isBooleanSettingId(value: unknown): value is BooleanSettingId {
  return typeof value === 'string' && (BOOLEAN_SETTING_IDS as readonly string[]).includes(value);
}

export function parseSettings(value: unknown): Settings {
  const settings = defaultSettings();
  if (!value || typeof value !== 'object') return settings;
  const raw = value as Record<string, unknown>;
  for (const id of BOOLEAN_SETTING_IDS) {
    if (typeof raw[id] === 'boolean') settings[id] = raw[id];
  }
  settings.fingerprintHosts = hostMap(raw.fingerprintHosts);
  if (raw.trackerHosts && typeof raw.trackerHosts === 'object') {
    settings.trackerHosts = hostMap(raw.trackerHosts);
  }
  return settings;
}

function hostMap(value: unknown): Record<string, boolean> {
  if (!value || typeof value !== 'object') return {};
  const hosts: Record<string, boolean> = {};
  for (const [host, enabled] of Object.entries(value as Record<string, unknown>)) {
    const normalized = normalizeHost(host);
    if (normalized && typeof enabled === 'boolean') hosts[normalized] = enabled;
  }
  return hosts;
}

export function setBooleanSetting(
  settings: Settings,
  id: BooleanSettingId,
  value: boolean,
): Settings {
  return { ...settings, [id]: value };
}

/** Exact host only. `www.example.com` and `example.com` are different sites. */
export function normalizeHost(host: string): string | null {
  const trimmed = host.trim().replace(/\.$/, '');
  if (!trimmed || trimmed.length > 253) return null;
  const fast = asciiHost(trimmed);
  if (fast) return fast;
  if (/[\s/@\\*]/.test(trimmed)) return null;
  const literal = trimmed.startsWith('[') ? trimmed : trimmed.includes(':') ? `[${trimmed}]` : trimmed;
  try {
    const parsed = new URL(`http://${literal}/`);
    if (parsed.username || parsed.password || parsed.search || parsed.hash || parsed.pathname !== '/') return null;
    const hostname = parsed.hostname.replace(/^\[|\]$/g, '').replace(/\.$/, '').toLowerCase();
    if (!hostname || hostname.length > 253) return null;
    return hostname;
  } catch {
    return null;
  }
}

/**
 * Cheap path for ordinary DNS names. Numeric and hex labels stay on the URL
 * parser so IPv4 shorthand such as `123` and `0x7f.1` keeps the same result.
 */
function asciiHost(trimmed: string): string | null {
  let labelStart = 0;
  let ipv4ish = true;
  for (let index = 0; index <= trimmed.length; index += 1) {
    const code = index === trimmed.length ? 46 : trimmed.charCodeAt(index);
    if (code === 46) {
      if (index === labelStart) ipv4ish = false;
      else if (ipv4ish && !ipv4Label(trimmed, labelStart, index)) ipv4ish = false;
      labelStart = index + 1;
      continue;
    }
    const digit = code >= 48 && code <= 57;
    const letter = (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
    if (!digit && !letter && code !== 45 && code !== 95) return null;
  }
  if (ipv4ish) return null;
  return trimmed.toLowerCase();
}

function ipv4Label(value: string, start: number, end: number): boolean {
  if (end - start >= 2 && value.charCodeAt(start) === 48) {
    const marker = value.charCodeAt(start + 1);
    if (marker === 120 || marker === 88) {
      if (end === start + 2) return false;
      for (let index = start + 2; index < end; index += 1) {
        const code = value.charCodeAt(index);
        const hex = (code >= 48 && code <= 57) || (code >= 65 && code <= 70) || (code >= 97 && code <= 102);
        if (!hex) return false;
      }
      return true;
    }
  }
  for (let index = start; index < end; index += 1) {
    const code = value.charCodeAt(index);
    if (code < 48 || code > 57) return false;
  }
  return end > start;
}

export function hostMatchPattern(host: string): string | null {
  const normalized = normalizeHost(host);
  if (!normalized) return null;
  const hostPart = normalized.includes(':') ? `[${normalized}]` : normalized;
  return `*://${hostPart}/*`;
}

export function fingerprintEnabledForHost(settings: Settings, host: string): boolean {
  const normalized = normalizeHost(host);
  if (!normalized) return settings.fingerprintProtection;
  if (Object.prototype.hasOwnProperty.call(settings.fingerprintHosts, normalized)) {
    return settings.fingerprintHosts[normalized]!;
  }
  return settings.fingerprintProtection;
}

export function setFingerprintHost(settings: Settings, host: string, enabled: boolean): Settings {
  const normalized = normalizeHost(host);
  if (!normalized) return settings;
  const fingerprintHosts = { ...settings.fingerprintHosts };
  if (enabled === settings.fingerprintProtection) delete fingerprintHosts[normalized];
  else fingerprintHosts[normalized] = enabled;
  return { ...settings, fingerprintHosts };
}

/**
 * The most specific tracking-link exception for this host, including a parent.
 * `requestDomains` covers a host and its subdomains, so www.example.com follows
 * an exception saved for example.com unless www.example.com has its own.
 */
export function trackerExceptionForHost(
  settings: Settings,
  host: string,
): { host: string; enabled: boolean } | null {
  let current = normalizeHost(host);
  while (current) {
    if (Object.prototype.hasOwnProperty.call(settings.trackerHosts, current)) {
      return { host: current, enabled: settings.trackerHosts[current]! };
    }
    const dot = current.indexOf('.');
    if (dot === -1) break;
    current = current.slice(dot + 1);
  }
  return null;
}

export function trackersEnabledForHost(settings: Settings, host: string): boolean {
  const exception = trackerExceptionForHost(settings, host);
  if (exception) return exception.enabled;
  return settings.stripTrackers;
}

function inheritedTrackerValue(settings: Settings, host: string): boolean {
  const dot = host.indexOf('.');
  if (dot === -1) return settings.stripTrackers;
  return trackersEnabledForHost(settings, host.slice(dot + 1));
}

export function setTrackerHost(settings: Settings, host: string, enabled: boolean): Settings {
  const normalized = normalizeHost(host);
  if (!normalized) return settings;
  const trackerHosts = { ...settings.trackerHosts };
  // Compare against the parent (or the default), not only the global default.
  // Otherwise turning a subdomain back on after a parent exception would drop
  // the override and leave the parent exception in force.
  if (enabled === inheritedTrackerValue(settings, normalized)) delete trackerHosts[normalized];
  else trackerHosts[normalized] = enabled;
  return { ...settings, trackerHosts };
}

export function clearTrackerHost(settings: Settings, host: string): Settings {
  const normalized = normalizeHost(host);
  if (!normalized || !Object.prototype.hasOwnProperty.call(settings.trackerHosts, normalized)) return settings;
  const trackerHosts = { ...settings.trackerHosts };
  delete trackerHosts[normalized];
  return { ...settings, trackerHosts };
}

export function clearFingerprintHost(settings: Settings, host: string): Settings {
  const normalized = normalizeHost(host);
  if (!normalized || !Object.prototype.hasOwnProperty.call(settings.fingerprintHosts, normalized)) {
    return settings;
  }
  const fingerprintHosts = { ...settings.fingerprintHosts };
  delete fingerprintHosts[normalized];
  return { ...settings, fingerprintHosts };
}

export function classifyUrl(url: string | undefined): { host: string | null; restricted: boolean } {
  if (!url) return { host: null, restricted: false };
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return { host: normalizeHost(parsed.hostname), restricted: false };
    }
    return { host: null, restricted: true };
  } catch {
    return { host: null, restricted: false };
  }
}
