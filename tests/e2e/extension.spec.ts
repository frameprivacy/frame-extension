import { chromium, expect, test, type BrowserContext, type Page } from '@playwright/test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startTestServer } from './server';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const EXT = path.join(ROOT, '.output/chrome-mv3');
const PORT = 4199;

let server: Awaited<ReturnType<typeof startTestServer>>;
let context: BrowserContext;
let extensionId: string;
let popup: Page;

async function send(page: Page, message: Record<string, unknown>) {
  return page.evaluate(async (msg) => chrome.runtime.sendMessage(msg), message);
}

test.beforeAll(async () => {
  if (!fs.existsSync(path.join(EXT, 'manifest.json'))) {
    throw new Error('Build the Chrome extension with npm run build before the browser tests.');
  }
  server = await startTestServer(PORT);
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'frame-e2e-'));
  context = await chromium.launchPersistentContext(userDataDir, {
    headless: false,
    args: [
      `--disable-extensions-except=${EXT}`,
      `--load-extension=${EXT}`,
      '--host-resolver-rules=MAP frame.test 127.0.0.1, MAP www.frame.test 127.0.0.1',
      '--no-first-run',
    ],
    ignoreDefaultArgs: ['--disable-extensions'],
  });
  let sw = context.serviceWorkers()[0];
  if (!sw) sw = await context.waitForEvent('serviceworker');
  extensionId = new URL(sw.url()).host;
  popup = await context.newPage();
  await popup.goto(`chrome-extension://${extensionId}/popup.html`);
  await popup.waitForSelector('.shell');
});

test.afterAll(async () => {
  await context?.close();
  await new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
});

test('popup does not repeat an On chip on every protection', async () => {
  await expect(popup.getByRole('switch', { name: 'WebRTC IP leak protection' })).toHaveAttribute('aria-checked', 'true');
  await expect(popup.locator('.chip', { hasText: /^On$/ })).toHaveCount(0);
});

test('WebRTC policy follows the toggle and survives a popup reload', async () => {
  const sw = context.serviceWorkers()[0]!;
  await send(popup, { type: 'frame.set-setting', id: 'protectWebRtc', value: false });
  const off = await sw.evaluate(async () => chrome.privacy.network.webRTCIPHandlingPolicy.get({}));
  expect(off.levelOfControl).toBe('controllable_by_this_extension');
  await popup.reload();
  await popup.waitForSelector('.shell');
  await expect(popup.getByRole('switch', { name: 'WebRTC IP leak protection' })).toHaveAttribute('aria-checked', 'false');
  await send(popup, { type: 'frame.set-setting', id: 'protectWebRtc', value: true });
  const on = await sw.evaluate(async () => chrome.privacy.network.webRTCIPHandlingPolicy.get({}));
  expect(on.value).toBe('disable_non_proxied_udp');
});

test('clean tracking links strip trackers and keep ordinary parameters', async () => {
  const page = await context.newPage();
  await page.goto(`http://frame.test:${PORT}/echo?utm_source=ad&fbclid=abc&gclid=xyz&id=9&ref=home&q=hello&page=2`);
  const body = JSON.parse(await page.locator('body').innerText()) as { path: string; gpc: string | null };
  expect(body.path).toBe('/echo?id=9&ref=home&q=hello&page=2');
  expect(body.gpc).toBe('1');
  await page.close();
});

test('a tracking-link exception covers subdomains and a subdomain can turn cleaning back on', async () => {
  await send(popup, { type: 'frame.set-tracker-host', host: 'frame.test', enabled: false });
  const page = await context.newPage();
  await page.goto(`http://www.frame.test:${PORT}/echo?utm_source=sub`);
  expect(JSON.parse(await page.locator('body').innerText()).path).toContain('utm_source=sub');

  await page.goto(`http://www.frame.test:${PORT}/`);
  await page.bringToFront();
  await popup.reload();
  await popup.waitForSelector('.shell');
  await expect(popup.getByRole('switch', { name: /Clean tracking links for/i })).toHaveAttribute('aria-checked', 'false');
  await expect(popup.getByText('Paused on this site')).toBeVisible();

  await send(popup, { type: 'frame.set-tracker-host', host: 'www.frame.test', enabled: true });
  await page.goto(`http://www.frame.test:${PORT}/echo?utm_source=nested`);
  expect(JSON.parse(await page.locator('body').innerText()).path).toBe('/echo');
  await send(popup, { type: 'frame.clear-tracker-host', host: 'www.frame.test' });
  await send(popup, { type: 'frame.set-tracker-host', host: 'frame.test', enabled: true });
  await page.close();
});

test('fingerprinting protection quantizes canvas readback without throwing', async () => {
  const page = await context.newPage();
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  await page.goto(`http://frame.test:${PORT}/`);
  const pixel = await page.evaluate(() => (window as unknown as { __pixel: () => number[] }).__pixel());
  expect(pixel.slice(0, 3)).toEqual([12, 32, 56]);
  expect(await page.evaluate(() => (window as unknown as { __gpc: () => boolean }).__gpc())).toBe(true);
  expect(errors).toEqual([]);
  await page.close();
});

test('forget this site reports an error on a blank page', async () => {
  const blank = await context.newPage();
  await blank.goto('about:blank');
  await blank.bringToFront();
  await popup.bringToFront();
  const state = (await send(popup, { type: 'frame.forget-site' })) as {
    siteNotice: { tone: string; text: string } | null;
  };
  expect(state.siteNotice?.tone).toBe('error');
  await blank.close();
});
