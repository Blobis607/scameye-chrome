# ScamEye for Chrome 👁️

**Highlight a suspicious message, right-click, and check it for scam red flags, right where you read it.**

ScamEye for Chrome brings the [ScamEye](https://scameye.vercel.app) scam checker into your browser. Highlight a message on WhatsApp Web, Gmail, Facebook or any web page, right-click, choose **Check with ScamEye**, and a small window shows:

- a colour-coded verdict: **Likely scam** (red), **Suspicious** (orange) or **No common scam signs** (white). It never says "100% safe".
- the **red flags**: the exact words it found, and why each one matters
- **what to do next**
- a **Read in Pidgin** switch
- a **Copy warning** button that copies a short warning to paste into WhatsApp. The warning never includes the scam message or its link, so sharing it can't spread the scam.

Built for **GenHacks 2026** (track: AI, Agentic Systems, Cybersecurity, and Dev Tools).

## Privacy

- **One permission only** (`contextMenus`), so it can add the right-click item. It can't read your pages, tabs or history.
- It sees **only the text you highlight**, and only when you click **Check with ScamEye**.
- The check runs **on your computer**. Nothing is sent anywhere, and nothing is stored.
- Messages are always shown as plain text (`textContent`), so a scam message containing code can't run inside ScamEye.

## Install (developer mode)

1. Download this repository (**Code → Download ZIP**) and unzip it, or clone it.
2. In Chrome, open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose the `scameye-chrome` folder.
4. Highlight any text on a page, right-click, and choose **Check with ScamEye**.

Works in desktop Chrome. Chrome on Android and iPhone doesn't support extensions, so phones get the phone version below.

## Phone version (Android Share menu)

The `phone/` folder is a small installable web app with the same rules and result screen.

1. On an Android phone, open **https://blobis607.github.io/scameye-chrome/phone/** in Chrome.
2. Tap **⋮ → Add to home screen** (or **Install app**).
3. In WhatsApp, Messages or any app, share a suspicious message and choose **ScamEye**. The verdict appears straight away.

It also works by pasting a message, and it works offline after the first visit. The **Share warning** button opens the phone's share sheet, so you can warn a WhatsApp group in two taps.

iPhone can't add web apps to its Share menu (Safari doesn't support the Web Share Target API), so on iPhone, paste the message instead.

## How it works

| File | What it does |
|---|---|
| `manifest.json` | The extension's ID card: name, icons, the one permission |
| `background.js` | Adds the right-click item and opens the result window with the highlighted text |
| `popup.html` / `popup.css` / `popup.js` | The result window: verdict, red flags, steps, Pidgin switch, Copy warning |
| `rules.js` | The scam checker: patterns for Nigerian and African scams, scored into a verdict |
| `tests/` | Automated tests for the rules |
| `examples.js` | Only used by `tests/rules.test.js` (the extension doesn't load it) |
| `phone/` | The phone version: `index.html`, `app.js`, `phone.css`, `manifest.webmanifest` (with `share_target`) and `sw.js` (offline) |

## The rules

`rules.js` starts from ScamEye's tested checker (including the "Student Shield" pack for fake ₦50,000 grants, fake NELFUND portals and bursary fees) and adds a new **extension pack** built from research on scams across Nigeria, Ghana, Kenya, Uganda, Rwanda, South Africa and Zambia, plus a few global ones:

- paying a fee to "release" money, a parcel, a loan or a job, in any currency (₦, GH¢, Ksh, UGX, RWF, R, $…)
- asking for a PIN, OTP or verification code, including WhatsApp "I sent you a code by mistake" hijacks
- money "sent by mistake, please send it back"
- fake jobs that charge for ID cards, training or "shortlisting"
- crypto doubling, giveaways and daily-earnings task jobs
- romance and "stuck at the airport" stories
- gift-card requests, fines and arrest threats, unpaid-toll texts and remote-access requests

All test messages are made up. No real names, numbers or links.

## Tests

Requires [Node.js](https://nodejs.org). In the `scameye-chrome` folder:

```
node tests/rules.test.js
node tests/extension-pack.test.js
```

Expected: `56 / 56 passed` and `40 / 40 passed`. The extension-pack tests include 15 normal messages (a real OTP text, a job interview, "send me the WiFi code") that must **not** be called scams.

## Limits (honest)

- It's a rules checker, so it can miss new scam wording and can sometimes flag a genuine message. When in doubt, call the company on its official number.
- Some tricky messages, such as "Mummy, na me, this is my new number", come out **Suspicious**, not **Likely scam**.
- It works best in English and Nigerian Pidgin.
- Desktop Chrome only (see Install).

## What's reused and what's new

- **Reused** from my earlier project [ScamEye](https://github.com/Blobis607/scameye) (Apache-2.0): `rules.js` and its original 56 tests, and the yellow eye brand.
- **New for GenHacks**: the Chrome extension itself (right-click menu, result window, Copy warning, Pidgin switch, icons), the extension scam pack in `rules.js`, and its 40 tests.
- Built with help from **Claude** (Anthropic's AI assistant) for coding, testing and research.

## License

Apache License 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
