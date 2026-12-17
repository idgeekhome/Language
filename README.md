# Tilde, installable web app

Static files only: no build step, no server code. Upload this whole folder to any HTTPS static host.

Files
- index.html: the whole app (lessons, points, streak, hearts, mocked Plus)
- manifest.webmanifest: name, colours and icons for "Add to Home Screen"
- sw.js: service worker, makes the app open offline after the first visit
- icons/: app icons (SVG source plus PNG sizes)

Hosting (pick one; all have free tiers)
- Netlify Drop: sign in at app.netlify.com/drop and drag this folder onto the page.
- Cloudflare Pages: Workers & Pages > Create > Pages > Upload assets, then drop the folder.
- GitHub Pages: push the folder to a public repository and turn on Pages (Settings > Pages > Deploy from branch).
- Vercel: `npx vercel` inside this folder.

Installing
- Android / Chrome / Edge: open the site, tap Install in the app (or the browser's install icon).
- iPhone / iPad: open in Safari, Share > Add to Home Screen. The app shows these steps too.

Notes
- Progress is saved in the browser on the device (localStorage).
- Speaking exercises use the browser's speech recognition (Chrome, Edge, Safari). Listening uses the device's voices.
- When you change index.html, bump VERSION in sw.js so installed copies pick up the change.
