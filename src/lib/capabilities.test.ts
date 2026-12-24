import { describe, expect, it } from 'vitest';
import { detectCapabilities, isPrivacySettingId, type BrowserApis } from './capabilities';

const chromeApis: BrowserApis = {
  privacy: { network: {}, websites: {}, services: {} },
  identity: { launchWebAuthFlow: async () => undefined, getRedirectURL: () => 'https://id.chromiumapp.org/' },
  browsingData: { remove: async () => undefined },
  cookies: { getAll: async () => [], remove: async () => undefined },
  scripting: {
    registerContentScripts: async () => undefined,
    getRegisteredContentScripts: async () => [],
    executeScript: async () => [],
  },
  declarativeNetRequest: { updateDynamicRules: async () => undefined },
  storage: { local: {}, session: {} },
  permissions: { contains: async () => true, request: async () => true },
  tabs: { query: async () => [], create: async () => ({}), reload: async () => undefined },
};

describe('capability detection', () => {
  it('reports the Chrome and Firefox APIs Frame uses', () => {
    const chrome = detectCapabilities('chrome', chromeApis);
    expect(chrome).toMatchObject({
      privacy: true,
      identity: true,
      browsingData: true,
      cookies: true,
      scripting: true,
      declarativeNetRequest: true,
      responseHeaders: true,
      signIn: 'identity',
    });
    expect(detectCapabilities('firefox', chromeApis).signIn).toBe('identity');
  });

  it('treats Safari as having no privacy, identity, or browsingData API', () => {
    const safari = detectCapabilities('safari', {
      ...chromeApis,
      privacy: undefined,
      identity: undefined,
      browsingData: undefined,
    });
    expect(safari.privacy).toBe(false);
    expect(safari.identity).toBe(false);
    expect(safari.browsingData).toBe(false);
    expect(safari.responseHeaders).toBe(false);
    expect(safari.cookies).toBe(true);
    expect(safari.scripting).toBe(true);
    expect(safari.signIn).toBe('tab');
  });

  it('falls back when a usually present API is missing at runtime', () => {
    const missing = detectCapabilities('chrome', {
      cookies: chromeApis.cookies,
      scripting: chromeApis.scripting,
      tabs: chromeApis.tabs,
    });
    expect(missing.privacy).toBe(false);
    expect(missing.identity).toBe(false);
    expect(missing.browsingData).toBe(false);
    expect(missing.declarativeNetRequest).toBe(false);
    expect(missing.responseHeaders).toBe(false);
    expect(missing.signIn).toBe('none');
    expect(missing.cookies).toBe(true);
  });

  it('does not offer Safari tab sign-in without tabs.create', () => {
    const safari = detectCapabilities('safari', { tabs: { query: async () => [] } });
    expect(safari.signIn).toBe('none');
  });

  it('names the privacy-API settings', () => {
    expect(isPrivacySettingId('protectWebRtc')).toBe(true);
    expect(isPrivacySettingId('sendGpc')).toBe(false);
    expect(isPrivacySettingId('trimReferrers')).toBe(false);
  });
});
