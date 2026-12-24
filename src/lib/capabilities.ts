import type { BrowserTarget } from './platform';

/**
 * Browser APIs Frame uses. Runtime checks look at the live objects, so a
 * Chromium fork that dropped `privacy` is treated like Safari, not like Chrome.
 */
export interface BrowserApis {
  privacy?: unknown;
  identity?: { launchWebAuthFlow?: unknown; getRedirectURL?: unknown };
  browsingData?: { remove?: unknown };
  cookies?: { getAll?: unknown; remove?: unknown };
  scripting?: {
    registerContentScripts?: unknown;
    getRegisteredContentScripts?: unknown;
    executeScript?: unknown;
  };
  declarativeNetRequest?: { updateDynamicRules?: unknown };
  storage?: { local?: unknown; session?: unknown };
  permissions?: { contains?: unknown; request?: unknown };
  tabs?: { query?: unknown; create?: unknown; reload?: unknown };
}

export interface BrowserCapabilities {
  target: BrowserTarget;
  privacy: boolean;
  identity: boolean;
  browsingData: boolean;
  cookies: boolean;
  scripting: boolean;
  executeScript: boolean;
  declarativeNetRequest: boolean;
  /** Safari can set request headers, but not response headers. */
  responseHeaders: boolean;
  sessionStorage: boolean;
  permissions: boolean;
  tabs: boolean;
  signIn: 'identity' | 'tab' | 'none';
}

function hasFn(value: unknown, name: string): boolean {
  return Boolean(value && typeof value === 'object' && typeof (value as Record<string, unknown>)[name] === 'function');
}

function hasPrivacyApi(privacy: unknown): boolean {
  if (!privacy || typeof privacy !== 'object') return false;
  const groups = privacy as Record<string, unknown>;
  return ['network', 'websites', 'services'].some((group) => groups[group] && typeof groups[group] === 'object');
}

/**
 * What this build can actually call. Compile-time target covers APIs a browser
 * never ships (Safari `privacy`, `identity`, `browsingData`). Runtime checks
 * cover a missing method even when the target usually has it.
 */
export function detectCapabilities(target: BrowserTarget, apis: BrowserApis = {}): BrowserCapabilities {
  const privacy = target !== 'safari' && hasPrivacyApi(apis.privacy);
  const identity =
    target !== 'safari' && hasFn(apis.identity, 'launchWebAuthFlow') && hasFn(apis.identity, 'getRedirectURL');
  const browsingData = target !== 'safari' && hasFn(apis.browsingData, 'remove');
  const cookies = hasFn(apis.cookies, 'getAll') && hasFn(apis.cookies, 'remove');
  const scripting =
    hasFn(apis.scripting, 'registerContentScripts') && hasFn(apis.scripting, 'getRegisteredContentScripts');
  const executeScript = hasFn(apis.scripting, 'executeScript');
  const declarativeNetRequest = hasFn(apis.declarativeNetRequest, 'updateDynamicRules');
  const sessionStorage = Boolean(apis.storage?.session);
  const permissions = hasFn(apis.permissions, 'contains');
  const tabs = hasFn(apis.tabs, 'query');
  const tabSignIn = target === 'safari' && hasFn(apis.tabs, 'create') && hasFn(apis.tabs, 'query');
  const signIn: BrowserCapabilities['signIn'] = identity ? 'identity' : tabSignIn ? 'tab' : 'none';
  return {
    target,
    privacy,
    identity,
    browsingData,
    cookies,
    scripting,
    executeScript,
    declarativeNetRequest,
    responseHeaders: target !== 'safari' && declarativeNetRequest,
    sessionStorage,
    permissions,
    tabs,
    signIn,
  };
}

/** Settings that only exist on the `privacy` API. */
export const PRIVACY_SETTING_IDS = [
  'protectWebRtc',
  'blockThirdPartyCookies',
  'disableAdPrivacyApis',
  'disableHyperlinkAuditing',
  'disableNetworkPrediction',
  'sendDoNotTrack',
  'disableSearchSuggestions',
  'disableAlternateErrorPages',
] as const;

export function isPrivacySettingId(id: string): boolean {
  return (PRIVACY_SETTING_IDS as readonly string[]).includes(id);
}
