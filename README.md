# Bianca

An installable web app for people in Germany: gross-to-net salary with every deduction broken
out, daily expenses, and what you saved this month. Arabic, English and German, one switch in
the header. Arabic is RTL, German is written as German rather than translated.

Everything is static. No build step, no server, no account, no tracking. The salary, the
expenses and the savings never leave the device: they are kept in the browser's local storage.

## The name

The app is called **Bianca** as a working name, and the name is temporary. It lives in exactly three places:

1. `assets/app.js`: `var BRAND = 'Bianca'`, which drives the header, the page title and every screen.
2. `manifest.webmanifest`: `name`, `short_name` and `description`.
3. `index.html`: the `<title>`, the `<h1 id="appName">` and the meta description, which are the static fallback before the script runs.

To rename, change those three and nothing else. Everything else that still says "auskommen" is an internal identifier and stays: the `AUSKOMMEN_*` globals, the `auskommen.v1` storage key (renaming it would wipe saved months) and the `auskommen-vN` cache name in `sw.js`.

## What is in the repository

```
index.html              the app shell (renders the three screens)
manifest.webmanifest    install metadata (name, icons, start URL, standalone)
sw.js                   offline cache
assets/styles.css       the whole design
assets/core.js          the tax and insurance maths for 2026, with the legal source on each figure
assets/app.js           screens, translations (ar / en / de), local storage
assets/icons/           app icons, 192 and 512, plus a maskable 512
docs/studie-2026.pdf    the sourced study the formulas are checked against
docs/studie-2026.html   the same study as source, for regenerating the PDF
```

`index.html`, `manifest.webmanifest` and `sw.js` sit at the root on purpose:

- a service worker only controls pages at or below its own folder, and GitHub Pages cannot set
  the `Service-Worker-Allowed` header, so `sw.js` must stay at the root of the deployed folder;
- relative URLs inside the manifest resolve against the manifest's own location, so keeping it
  next to `index.html` is what makes `./assets/icons/...` work under `/repo-name/`.

Every path in the HTML, the manifest and the service worker is relative (`./...`). That is what
lets the same folder run at a domain root, under `username.github.io/repo-name/`, or on any
other static host, without edits.

## Updating it

1. Edit the file you need. The 2026 numbers live in one place: the `PARAMS` block at the top of
   `assets/core.js`. Each value carries its paragraph reference in a comment.
2. Bump `VERSION` in `sw.js` (for example `'v1'` → `'v2'`). Without this, phones that already
   installed the app keep serving the old files from the cache.
3. Commit and push. GitHub Pages republishes in about a minute.
4. Open the app on a phone, pull to refresh once, then check it in airplane mode.

If you change a rate, change it in the study too (`docs/studie-2026.html`), then regenerate the
PDF:

```
google-chrome --headless --no-pdf-header-footer \
  --print-to-pdf=docs/studie-2026.pdf docs/studie-2026.html
```

The verification table in the study must be re-run whenever a formula changes. It compares the
app against the official calculator of the Federal Ministry of Finance for 2026
(https://www.bmf-steuerrechner.de/bl/bl2026/eingabeformbl2026.xhtml).

## What it deliberately does not do

- No Minijob, no Übergangsbereich (603.01–2,000 €/month) arithmetic: those ranges show a warning
  instead of a wrong number.
- No private health insurance (PKV), no factor method (IV/IV mit Faktor), no one-off payments,
  no company car, no registered tax allowances.
- No bank connection. Nothing is read from or written to any account.

The app is an estimate under the 2026 rules, not tax advice. That line appears on every screen.

## Language

All interface strings are in the `T` object at the top of `assets/app.js`, one block per
language. Adding a language means adding one block with the same keys and one button in the
header. Nothing else changes.

## Moving to a private host later

The folder has no hosting-specific files (no build output, no absolute URLs, no framework). To
put it behind Cloudflare Pages with Cloudflare Access, upload the same files, set the build
command to none and the output directory to the repository root, and add an Access policy. No
code change is needed.
