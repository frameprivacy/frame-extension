# Changelog

All notable changes to the Frame extension. Versions match `package.json` and the manifest.

## Unreleased

- **Tracking-link exceptions.** A per-site exception now shows on that site’s subdomains, matching the network rule. Turning clean tracking links back on for a subdomain stores an override and applies a higher-priority rule, so the parent exception no longer blocks it.
- **Popup and options.** Protection rows no longer repeat an On chip above every switch. Chips stay for Off, Locked by browser, Not offered, Not applied, and Paused on this site. The popup is tighter, scrolls inside Chrome’s popup height, and keeps the same light and dark surfaces.
- **Dependencies.** ESLint 10.17, typescript-eslint 8.79, and `@types/react` 19.3.4. TypeScript stays on 6. TypeScript 7 is a new major, and typescript-eslint still requires a TypeScript below 6.1. `minimatch` is pinned to 11.0.31, `domutils` to 4.1.0, and `cross-spawn` to 7.1.2.
- **Chrome, Firefox, and Safari.** Runtime capability checks cover `privacy`, `identity`, `browsingData`, `cookies`, `scripting`, `declarativeNetRequest`, `tabs`, and session storage. A missing API marks the matching protection as not offered instead of leaving a switch that does nothing. The Safari manifest no longer sets `incognito`, which Safari does not support. Forget this site on Safari falls back to the open host when `cookies.getAll({})` fails, and the leftover-subdomain line is translated.
- **Popup and options.** Light and dark mode follow the browser, with Ink and Paper surfaces, Paper or Ink lockup, status chips, and anchored tooltips. The alias menu stays on screen on a narrow window.
- **Safari packaging.** `scripts/safari-xcode.sh` checks Xcode tools and the Safari manifest, and asks for iOS 16.4 when the packager supports it.
- **Earlier unreleased notes.** Patch and minor updates for Geist, Instrument Serif, ESLint, typescript-eslint, Vitest, and the React type definitions. The lockfile is refreshed for the build tools, including Vite 8.4.2, Rolldown 1.4.0, and filesize 11.0.36. `minimatch` is pinned to 11.0.12 and `cross-spawn` to 7.1.2. TypeScript stays on 6. TypeScript 7 is a new major, and typescript-eslint 8.75 requires a TypeScript below 6.1. `cross-spawn` 8 drops the default export that ESLint still uses.
- **Score gauge.** The popup and options page draw the Privacy Score as the same three-quarter gauge as the Frame dashboard. Area names match the exposure report: Data brokers and Connection.
- **Layout and type.** The lockup is 24px tall, the minimum on the brand page. The "not offered" count sits with its label. Long site names wrap instead of crowding the Remove button. Focus rings use steel. Errors use the same critical color as the Frame app. The footer links to the privacy policy.
- **Privacy notice, December 8, 2026.** PRIVACY.md now says that signing in records the browser, the extension id, the permissions you approved, and last use, and that disconnecting the extension in Settings revokes it. This matches the Frame privacy policy updated the same day.
- **Firefox data consent.** The Firefox manifest now lists what the signed-in features send as optional data-collection categories (authentication information and browsing activity), still with no required collection. Choosing *Sign in* on Firefox asks you to allow them first; declining keeps you signed out, and turning them off in `about:addons` signs the extension out on that device. Firefox 140 or newer is required, the first version with this consent.
- **Privacy page, December 3, 2026.** PRIVACY.md now says the extension also runs in private windows, mentions the Global Privacy Control header and tracking-parameter rules, and has a Your rights section. The effective date is December 3, 2026, and it lists the Frame Labs Inc. mailing address.
- **Privacy page.** PRIVACY.md has an effective date, names Frame Labs Inc., sends privacy questions to privacy@frameprivacy.com, and includes the Chrome Web Store Limited Use statement.

## 0.3.1 (2026-11-02)

- **Geist font in Chrome.** The popup and options page now use Geist on Chrome, Brave and Edge. Chrome's own stylesheet for extension pages set a font on `body` that won over the page's font, so body text fell back to the system font.
- **Docs.** The README and PRIVACY.md say that signing in also turns on email aliases, not only the Privacy Score. The support and privacy contact is now support@frameprivacy.com. Safari sign-in wording matches the build.
- **Dependencies.** eslint 10, TypeScript 6.0, vitest 5, and GitHub Actions v7 in CI. Build tools only; nothing new ships in the extension.

No new permissions and no change to what the extension stores or sends.

## 0.3.0 (2026-11-02)

- **Email aliases.** Signed in, focus an email field and a small Frame button offers *New alias for this site* or one of your aliases, and fills it in. Picking an existing alias on a new site adds that site to its *Used on* list.
- **Manage aliases** on the options page: make one with a label, copy, rename, pause, or delete, and see the site each alias was made on and every site it was used on. The popup makes an alias for the site you are on and lists the ones already used there.
- *Offer aliases in email fields* turns the field button off. The button is only added to pages while you are signed in with aliases allowed.
- Sign-in now asks for the `aliases` scope. If you signed in with an earlier version, choose *Allow aliases* to sign in again.
- **French.** When the browser language is French, the popup, options page, alias menu, notices and errors are in Canadian French, and so is the store description (`_locales/fr`). Everything else stays in English. Counts use French plural rules and dates follow the language.
- **New Frame logo.** The toolbar icon, the popup and options page header, and the email field button use the new monochrome Frame logo.

No new permissions. The alias menu uses the existing website access and `scripting`.

### Safari

- **Safari build** for Mac, iPhone, and iPad (Safari 16.4 or newer): `npm run build:safari` and `npm run dev:safari` make `.output/safari-mv3`. `npm run safari:xcode` wraps it in an Xcode project on a Mac (app `com.frameprivacy.safari`, extension `com.frameprivacy.safari.extension`). Guide: `docs/safari.md`. Not in the App Store yet.
- On Safari, Global Privacy Control, clean tracking links, and fingerprinting protection work as on other browsers. *Trim cross-site referrers* and the browser privacy settings are listed under *Not offered by this browser*, because Safari has no response-header rules and no `privacy` API.
- **Forget this site on Safari** removes the site's cookies and clears its storage in open tabs. Safari has no `browsingData` API, so the cache and storage for closed tabs stay, and the result says so.
- The website-access card explains Safari's per-site access and how to allow Frame on every website.
- **Sign-in on Safari is not available yet.** Safari has no `identity` API. The Safari build has a tab-based sign-in that sends `client=safari`, kept off until frameprivacy.com allows the Safari client (`docs/auth.md`). The popup says so instead of offering a button that would fail.
- The Safari manifest asks for fewer permissions: no `privacy`, `identity`, or `browsingData`, and no Chromium `key` or Firefox `gecko` block. Chrome and Firefox manifests are unchanged.

## 0.2.1

Bug fixes, found by loading the 0.2.0 build in Firefox and Chrome and checking what actually happened.

- **Firefox: Global Privacy Control header and referrer trimming now reach page loads.** The clean-links rule matched every navigation, and in Firefox a matching redirect rule stops header rules for that request, even when it changes nothing. So `Sec-GPC` was never sent on pages and frames, and the `Referrer-Policy` was never set. Each clean-links rule now matches only a link that carries its tracker parameter (case-sensitive). Chrome was not affected.
- **Firefox: Forget this site works.** It always failed with a browser error, because Firefox has no `cacheStorage` data type and no `origins` filter. It now clears cookies, local storage, IndexedDB, service workers and the network cache by hostname, and clears cache storage and session storage in the site's open tabs (on Chrome too).
- **Sign-in no longer freezes Frame.** While the sign-in window was open, the popup and options page waited on it and showed nothing until it closed. Now they keep working and show *Waiting…* on the button.
- **Website access.** If website access for Frame is turned off (Firefox allows this on the add-on's page), the popup and options page say which protections stopped and offer *Allow website access*, instead of showing them as working. Frame re-applies its rules when access changes.
- A sign-in or refresh error that cleared up on its own no longer stays on screen until the next sign-in.
- Two quick presses on a switch now toggle it twice, instead of sending the same change twice.
- Forget this site: keyboard focus moves to *Clear data* and back, and Escape cancels. The result is announced to screen readers.
- If Frame doesn't load, there is a *Try again* button.
- A long name or email in the account card shows in full on hover.
- The Privacy Score ring moves from the score on screen when a new one arrives, instead of counting up from zero again.
- Only Frame's own popup and options page can send it commands.

No new permissions.

## 0.2.0

- Popup and options: a **Privacy Score ring** in the same style as the Frame dashboard (steel gradient arc, count-up that respects reduced motion) with the score band (Good, Fair, Needs work, At risk) and a bar for each area Frame has checked. The score always comes from the Frame API. Signed out, or before anything has been checked, the ring stays empty and says so.
- Protections the browser does not offer (for example Do Not Track and third-party cookies on Firefox) are grouped under *Not offered by this browser* instead of mixed in with working switches.
- A loading placeholder the same size as the content, so the popup no longer jumps when it opens. Errors are announced to screen readers.
- Clearer focus rings and hover states on switches, buttons, and links.
- Docs: new README layout with the Mozilla Add-ons link, plus PRIVACY.md, CONTRIBUTING.md, and this changelog.

No new permissions.

## 0.1.0

First public release, listed on [Mozilla Add-ons](https://addons.mozilla.org/en-US/firefox/addon/frame-privacy/).

- WebRTC IP leak protection, clean tracking links (on by default, off per site), fingerprinting protection with a per-site switch, third-party cookie blocking, Global Privacy Control, and Chromium-only ad and browser-service switches.
- Forget this site: clears one site's cookies and storage on this device after a confirm.
- Optional Frame account sign-in on Chrome and Firefox with PKCE.
