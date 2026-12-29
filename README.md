# المصحف الشريف — website

Static site for the Al-Mushaf Ash-Sharif app, hosted on Vercel (no build step on the server):

- `/` — landing page (Arabic/RTL by default, English and French, light/dark theme).
- `/app/` — the Flutter **web build** of the app.
- `/editions/` — the editions the web app reads **on demand** (`catalog.json` plus `<id>/pages/NNN.webp` and `<id>/{surahs,pages,regions,sections}.json`). Nothing is downloaded or stored in the browser.
- `/tafseer-api/*` — a Vercel rewrite to `http://api.quran-tafseer.com` (the API is plain HTTP; browsers block that from an HTTPS page).

## Run locally
    python3 -m http.server 8000     # then open http://localhost:8000
The tafsir proxy only exists on Vercel, so tafsir won't load locally.

## Deploy (Vercel, free)
The repo is connected to Vercel: every push to `main` redeploys. Settings: framework preset **Other**, no build command, output directory `.`.
Manual deploy: `npx vercel --prod` inside this folder.

## Update the web app (`/app/`)
From the app repo's `mushaf_app/` folder, with Flutter installed:

    flutter build web --release --no-wasm-dry-run \
      --dart-define=TAFSIR_BASE_URL=/tafseer-api \
      --dart-define=REMOTE_EDITIONS=/editions \
      --dart-define=CATALOG_URL=/editions/catalog.json \
      --base-href /app/
    rm -rf <this-repo>/app && cp -r build/web <this-repo>/app

Then commit and push `app/`.

## Update the editions
- `editions/catalog.json` lists the editions. **The order matters on the web:** the first entry (Madinah, Hafs) is what a new visitor sees, and Settings lists them in this order. The web app only reads `id`, `name`, `riwaya`, `tariq` and `frame` from it; `url`, `size` and `version` are informational.
- The two Uthmani text editions (Hafs, Warsh) are built into the web app (`app/assets/assets/editions/`); they are not listed here.
- **Keep the data identical to the packs the Android app downloads** (the ones published in the `mushaf-warsh-data` repo's releases and catalog). To refresh an edition, download its published zip, unpack it into `editions/<id>/`, and keep only `pages/NNN.webp` and the four JSON files (`surahs`, `pages`, `regions`, `sections`). Don't copy from a local `dist/` build: it may differ from what was published.
- Current data: Asbahani v6 (surah 2 ayah regions relabelled to the app's Warsh numbering, see `tools/fix_asbahani_baqarah.py` in the app repo), Azraq v2, Madinah v1.
- Pages are fetched one by one, so there is no per-file size problem.

## Caching (`vercel.json`)
- `/editions/<id>/pages/*` (images): 7 days.
- `/editions/**/*.json`: always revalidated, so a data fix shows up on the next reload.
- `/app/canvaskit/*`: 1 day.
- `/app/assets/*`: always revalidated. A cached font or asset list from an older build would not match the new code (the text editions then fall back to the browser's Arabic font).
After a data change, visitors with an older cached copy may need one hard refresh (Ctrl+Shift+R).

## Web limitations
- Audio is streamed from mp3quran.net only; there is no offline audio on the web (the "offline audio" setting is hidden).
- No offline reading: pages always come over the network. Reminders are Android-only.

## Download buttons (landing page)
`js/config.js` holds three links, which `vercel.json` redirects to files of the newest release of the public releases repo. The file names never change, so neither do the links:

| Link in `config.js` | Path | File | Built by (app repo, on every `v*` tag) |
|---|---|---|---|
| `downloadUrl` | `/download` | `mushaf.apk` | `release-apk.yml` |
| `linuxUrl` | `/download-linux` | `mushaf-linux-x64.tar.gz` | `release-linux.yml` |
| `windowsUrl` | `/download-windows` | `mushaf-windows-x64.zip` | `release-windows.yml` |

The workflows need the `RELEASES_TOKEN` secret. A link that is empty hides its button. The button matching the visitor's system is marked as recommended (`js/main.js`).

## Contact form
The contact section uses [Formspree](https://formspree.io). Put the form's id in `js/config.js` -> `contactFormId`; while it is empty the section and its menu link are hidden. Messages go to the address set up in the Formspree account, which does not appear on the site.

## Analytics
Vercel Web Analytics (cookieless, no personal data) is loaded on `/` and `/app/` via `/_vercel/insights/script.js`. It only collects data once **Analytics is enabled** for the project in the Vercel dashboard (project → Analytics → Enable). The script returns 404 when running locally, which is harmless. `/app/index.html` is generated from `mushaf_app/web/index.html` in the app repo, where the same snippet lives, so rebuilds keep it.

## Notes
- `vercel.json`: cache headers, the tafsir rewrites, and `cleanUrls` off (needed so the proxy keeps trailing slashes).
- `assets/editions/*.webp` (the cards on the landing page) show one page of each edition; three of them are the publishers' page images from `/editions/`, the two text ones are renders from the app.
- Font: Amiri Quran (SIL OFL 1.1, see `fonts/OFL-AmiriQuran.txt`).
