# المصحف الشريف — website

Static site for the Al-Mushaf Ash-Sharif app, hosted on Vercel (no build step on the server):

- `/` — landing page (Arabic/RTL by default, English and French, light/dark theme).
- `/app/` — the Flutter **web build** of the app.
- `/editions/` — the edition packs the web app downloads (`catalog.json`, `azraq.zip`, `madinah.zip`), served from the same origin so no CORS is needed.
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
      --dart-define=CATALOG_URL=/editions/catalog.json \
      --base-href /app/
    rm -rf <this-repo>/app && cp -r build/web <this-repo>/app

Then commit and push `app/`.

## Update the editions
- `editions/catalog.json` lists the editions the **web** app offers; each `url` is relative to the catalog.
- Only packs under GitHub's 100 MB file limit can live here. Azraq (~74 MB) and Madinah (~52 MB) fit; **Asbahani (~102 MB) does not**, so it is Android-only until it is split or re-compressed.
- After replacing a zip, update its `size` (and `version`) in `catalog.json`.

## Download button (landing page)
Edit `js/config.js` and set `downloadUrl` to a **public** APK link. While empty, the button shows "link coming soon". The app repo is private, so its release assets can't be linked directly.

## Notes
- `vercel.json`: cache headers, the tafsir rewrites, and `cleanUrls` off (needed so the proxy keeps trailing slashes).
- The landing page does not use the publishers' mushaf page images; they only ship inside the edition packs the app downloads.
- Font: Amiri Quran (SIL OFL 1.1, see `fonts/OFL-AmiriQuran.txt`).
