# Mexico Residency Tracker

Static mobile-first PWA. No account, analytics, API, or external dependencies. All personal information is stored locally in the browser. A public deployment contains **only** the generic application. Never commit personal backups, even to a private repository if publishing its contents with Pages.

## Publish to GitHub Pages
1. Unzip the source archive, create an empty public repository (for example `mexico-residency-tracker`) at https://github.com/new, and upload **the files inside the extracted source folder** to the repository root, including `.nojekyll` and `.gitignore`. Alternatively initialize Git and push the extracted folder.
2. In the repository select Settings → Pages → Build and deployment → Deploy from a branch → main → /(root) → Save.
3. Open the URL shown under Settings → Pages after deployment finishes. It normally has the form `https://USERNAME.github.io/mexico-residency-tracker/`.
4. Open the app, select Import data and select a private JSON backup from your device. Do **not** upload the backup to GitHub.
5. Android Chrome: menu → Add to Home screen / Install app. iOS Safari: Share → Add to Home Screen. Import separately on each device, including an installed app if its storage is separate.

Official instructions: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Local preview
Run `python3 -m http.server 8080` in the source directory and open http://localhost:8080. HTTPS or localhost is required for service workers. Directly opening index.html can display the UI but is not a supported offline install.

## How it calculates
- Mexico City calendar date (America/Mexico_City), updated every minute and on returning to the app.
- Two calendar years from the residency start, with Feb 29 adjusted to Feb 28 in non-leap years.
- Travel days are elapsed calendar days: departure included and return excluded, clipped to the rolling two-year window and current date. Future trips are not counted yet; an open trip accrues days up to today.
- The projection at the standard two-year target includes planned trips and assumes ongoing trips continue until that date.
- Overlaps and invalid dates are rejected; adjacent trips are allowed.
- The default 180-day allowance is an estimate for the legal six-month rule, not a legal determination. Verify the official counting convention and any applicable procedure with SRE.
- Local storage is per browser/origin/device; clearing it removes data. Export backups regularly. Import replaces existing data after confirmation.

## Update
Replace source files in the same repository and bump the cache name in sw.js when changing cached assets so existing PWA installations update correctly.
