# Deploying to GitHub Pages

Nothing here has been created yet. These are the exact steps for the account owner, in order.
The app is plain static files, so there is no build step and nothing to compile.

## 1. Create the repository

1. Sign in at https://github.com (or create the account first).
2. Top right, **+** → **New repository**.
3. Repository name: `auskommen` (this becomes the address, so pick the spelling deliberately).
4. Visibility: **Public**. GitHub Pages on a free plan only publishes from a public repository,
   and the published site is public either way. The repository holds no personal data: the app
   stores the salary and expenses only in the visitor's own browser.
5. Do **not** tick "Add a README file" (we already have one). Leave everything else as it is.
6. **Create repository**.

## 2. Upload the files

1. On the empty repository page, click **uploading an existing file** (or **Add file** →
   **Upload files**).
2. Drag in the contents of the `auskommen` folder, not the folder itself:

```
index.html
manifest.webmanifest
sw.js
README.md
assets/            (folder: styles.css, core.js, app.js, icons/)
docs/              (folder: studie-2026.pdf, studie-2026.html)
.nojekyll
```

3. Check the file list on the page before committing. `index.html` must sit at the top level,
   not inside a subfolder. If `assets/` or `docs/` arrived as a zip, delete it and drag the
   folders again.
4. Commit message: `first version`. Click **Commit changes**.

If `.nojekyll` did not upload (some browsers skip dotfiles when dragging), create it in the
browser instead: **Add file** → **Create new file**, name it exactly `.nojekyll`, leave it
empty, commit. It stops GitHub from running the site through Jekyll, which can drop files whose
names start with an underscore.

## 3. Turn Pages on

1. Repository → **Settings** → **Pages** (left sidebar).
2. Under **Build and deployment**, Source: **Deploy from a branch**.
3. Branch: **main**, folder: **/ (root)**. Click **Save**.
4. Wait about a minute, then reload the page. GitHub shows the address:

```
https://<username>.github.io/auskommen/
```

5. Open it. If it shows a 404 for a minute or two, that is normal for a first publish: wait and
   reload.

## 4. Check it on the phone

1. Open the address in Chrome (Android) or Safari (iOS).
2. Install it: Chrome shows an install icon in the address bar, or menu → **Add to Home screen**.
   iOS: Share → **Add to Home Screen**.
3. Open the installed app once while online, then turn on airplane mode and open it again. It
   must still open and calculate. That proves the service worker cached everything under the
   `/auskommen/` subpath.
4. Share the address with whoever should have it. Anyone with the link can open the app; the
   numbers they type stay on their own phone.

## 5. Updating it later

1. Open the file on GitHub, click the pencil, edit, commit. Or **Add file** → **Upload files**
   to replace several files at once.
2. **Bump `VERSION` in `sw.js`** (`'v1'` → `'v2'`). This is the step people forget: without it,
   phones that already installed the app keep serving the old files from their cache.
3. Pages republishes in about a minute. On a phone, open the app and pull to refresh once.

## 6. Rolling back

Repository → **Commits** → open the commit you want → **Revert** (or restore the file version
from the file's **History**). Every version is kept, so a bad edit is always reversible.

## 7. Moving to a private host later

The folder has no hosting-specific parts: relative paths only, no build output, no framework.
To move it behind Cloudflare Pages with Cloudflare Access (private repository, only invited
emails can open it, one-time PIN):

1. Create a Cloudflare account, then **Workers & Pages** → **Create** → **Pages** →
   **Upload assets**, and upload the same files.
2. Add an **Access** application for the Pages domain with an email allow-list policy.
3. No code change is needed. The relative paths work the same way there.

## What not to do

- Do not rename `sw.js` or move it into a subfolder: it can only control pages at or below its
  own location, and Pages cannot send the header that would widen that.
- Do not switch the HTML, the manifest or the service worker to absolute paths (`/assets/...`).
  Those break the moment the app lives under `/repo-name/` instead of a domain root.
- Do not commit a `.env`, a key, or anything personal. The app needs none of it.
