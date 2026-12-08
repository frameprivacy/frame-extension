# Privacy

Effective December 8, 2026 · Frame Labs Inc. · [privacy@framelabs.ca](mailto:privacy@framelabs.ca)

The Frame browser extension is made by Frame Labs Inc., a corporation incorporated in Alberta, Canada. Mailing address: 1122 3 St SE, Ste 1906 #499, Calgary, AB T2G 0E7, Canada. This page covers the Frame browser extension. The Frame website and service are covered by the [Frame privacy policy](https://frameprivacy.com/privacy-policy).

## Short version

- The extension collects no analytics, telemetry, or browsing history, and it has no ads. Its Firefox manifest declares no required data collection (`data_collection_permissions: required: none`). The signed-in features are declared as optional categories, authentication information and browsing activity, and Firefox asks you to allow them when you choose **Sign in**. If you decline, you stay signed out. If you later turn them off in `about:addons`, the extension forgets its session on that device and sends nothing more.
- All privacy switches work without an account. Without an account the extension makes no network requests of its own.
- Signing in is optional. It shows your Privacy Score in the popup and turns on email aliases.
- Page contents, page addresses, the list of sites you visit, and cookie values are never sent to Frame. When you make or fill an alias on a site, that one site's hostname is saved with the alias (see below).

## What stays on this device

Stored in the extension's local storage, which websites cannot read:

- Your switch settings and per-site exceptions (for example "fingerprinting off on example.com").
- If you sign in: a Frame access token (15 minutes), a refresh token (30 days, rotated on every use), and the account summary shown in the popup: name, email, plan, Privacy Score, area scores, and open finding and breach counts. Your email aliases are kept on frameprivacy.com, not stored by the extension.

Signing out revokes the token on frameprivacy.com and deletes the stored session. Removing the extension deletes everything it stored. The extension is set to run in private windows too, where the browser allows it, and shares the same settings and session with normal windows.

## What is sent, and only when you sign in

Signing in is optional. When you choose **Sign in**, the browser opens `https://frameprivacy.com/connect` with a PKCE code flow (`identity.launchWebAuthFlow`). Safari has no such API, so the Safari build opens the same page in a normal tab, asks Safari for access to frameprivacy.com so it can see that tab return, and closes it after sign-in. The Safari build is not in the App Store yet. You type your password on frameprivacy.com, never into the extension. After that, the extension calls only these Frame endpoints, from its background script, without the website's cookies:

| Endpoint | Why |
| --- | --- |
| `POST /api/extension/token` | Exchanges the sign-in code, and refreshes the token. |
| `GET /api/extension/account` | Your name, email, and plan for the popup. |
| `GET /api/extension/exposure` | Your current Privacy Score, area scores, and open counts. |
| `POST /api/extension/revoke` | Signs the extension out. |
| `GET /api/aliases`, `GET /api/aliases/:id` | Lists your email aliases and the sites each one was used on. |
| `POST /api/aliases` | Makes a new alias. |
| `PATCH /api/aliases/:id`, `DELETE /api/aliases/:id` | Renames, pauses, or deletes an alias. |
| `POST /api/aliases/:id/usages` | Records that an alias was used on a site. |

The account, score, and sign-in calls send nothing about the sites you browse. The alias calls send one site hostname (for example `shop.example`, without `www.`), and only when you act: when you make an alias for a site, or fill an existing alias on a site it has not been used on before. Frame keeps that hostname on the alias so you can see where you used it. Focusing an email field sends nothing; opening the alias menu loads your list of aliases. The page’s address, path, and contents are never sent. Full details are in [docs/auth.md](docs/auth.md).

When you sign in, frameprivacy.com records the connection so you can see it and disconnect it in Settings, under Sign-in and security. The record is the browser and operating system (for example Chrome on macOS, not the full user agent), the extension id, the permissions you approved, and when the extension was last used. Disconnecting it there revokes the tokens right away. The extension does not store that record on the device. Your aliases, and the sites saved on them, stay in your account until you delete them or the account.

## What the page scripts do

The fingerprinting normalizer and the Global Privacy Control flag run inside the pages you visit, because that is the only place they can work. The browser also sets the `Sec-GPC` request header and, where the browser allows it, a `Referrer-Policy` response header for you, and removes known tracking parameters from the addresses of pages you open. Those rules run inside the browser and nothing about them is recorded or sent. They change what the page can read about your browser. They do not read the page into an account or send anything anywhere.

The email alias menu is added only when you are signed in, have allowed aliases, and leave *Offer aliases in email fields* on. It looks at the attributes of the field you focus (type, name, id, autocomplete, placeholder, label) to decide whether it is an email field. It does not read what you type, other fields, or the page. It draws its button in a closed shadow root so the page cannot read your aliases. A page can still tell that the button element is there while an email field is focused. An alias is typed into the field only when you choose one.

**Forget this site** uses the `cookies` permission only to find which subdomains have cookies, so it can clear them too. Cookie values are not saved or sent. Safari has no `browsingData` API, so on Safari Frame removes the site's cookies through the `cookies` API itself, and runs a short script in the site's open tabs that clears that site's own storage. Nothing is read out or sent.

## Safari

The Safari app is only a container for the extension. It collects nothing, makes no network requests, and has no account. The extension behaves as described above, with fewer protections, because Safari offers extensions fewer APIs (see [docs/safari.md](docs/safari.md)).

## Permissions

Each permission and why it is needed is listed in the [README](README.md#permissions) and on the extension's options page.

## Your rights

Without an account the extension holds nothing about you on our side. With an account, the account and alias data described above is covered by the Frame privacy policy, which explains how to access, correct, export or delete it (Settings on frameprivacy.com, or privacy@framelabs.ca) and how to complain to the Office of the Privacy Commissioner of Canada, the Office of the Information and Privacy Commissioner of Alberta or, in Quebec, the Commission d’accès à l’information. We answer requests within 30 days.

## Chrome Web Store

The use of information received from this extension adheres to the Chrome Web Store User Data Policy, including the Limited Use requirements. Frame uses the sign-in tokens and alias hostnames described above only to provide the account and alias features. It does not sell them or use them for advertising.

## Changes

When this page changes, the date at the top changes and the change is listed in the [changelog](CHANGELOG.md).

## Contact

Privacy questions or a concern: [privacy@framelabs.ca](mailto:privacy@framelabs.ca). Other help: [support@frameprivacy.com](mailto:support@frameprivacy.com).
