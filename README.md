# Maija Grayson Portfolio

A small, static portfolio site based on the supplied Canva design. The home page uses the provided photo and scrapbook elements; its six polaroids link to separate, intentionally blank pages. No framework, database, or build step is required.

## Run locally

Open `index.html` in a browser, or start a local static server from this folder:

```sh
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

## Edit the site

- Change the home introduction and Instagram link in `index.html`.
- Change page names and destinations in `content/sections.js` and the root HTML files.
- Replace the polaroid photos in `images/` and update their `src` values in `index.html`.
- Add videos, photos, About photos, and Log Book entries in `content/sections.js`.
- Adjust colors, spacing, fonts, responsive layouts, and home artwork positions in `styles.css`.
- Section page behavior is in `sections.js`; each HTML file supplies the shared header, navigation, color strip, and section ID.

The public section destinations are `/adlab`, `/videography`, `/photography`, `/passion-project`, `/about`, and `/logbook`. `vercel.json` maps these routes to the existing HTML files.

To add a video, set the matching entry's `url` in `content/sections.js` to a Vimeo or YouTube link. To add photography, add photo objects with `src`, `alt`, and intrinsic `width`/`height` under the matching `photoSessions` entry. To add a Log Book entry, add an object to `entries` with project, role, date, text, and BTS media.

## Hosting

The files are static and hosted on Vercel. Hosting and custom-domain setup are managed there.
