# المصحف الشريف — website

Static landing page (no build step) for the Al-Mushaf Ash-Sharif app. Arabic (RTL) by default, with English and French, light/dark theme.

## Run locally
    python3 -m http.server 8000     # then open http://localhost:8000

## Deploy on Vercel (free)
1. Push this folder to a GitHub repo.
2. vercel.com → Add New Project → import the repo. Framework preset: **Other**; no build command; output directory: `.` (root).
3. Deploy. (Or with the CLI: `npx vercel --prod` inside this folder.)
Netlify, Cloudflare Pages and GitHub Pages (user/org site or custom domain, since paths are root-absolute) work the same way.

## Download button
Edit `js/config.js` and set `downloadUrl` to a **public** APK link. While empty, the button shows "link coming soon".
The app repo is private, so its release assets can't be linked directly — publish the APK in a public repo/release.

## Notes
- Page images of the mushafs belong to their publishers and are intentionally not used here.
- Font: Amiri Quran (SIL OFL 1.1, see `fonts/OFL-AmiriQuran.txt`).
