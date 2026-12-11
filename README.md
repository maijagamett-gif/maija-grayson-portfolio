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
- Change page names, navigation, or descriptions in the matching root HTML files.
- Replace the polaroid photos in `images/` and update their `src` values in `index.html`.
- Adjust colors, spacing, fonts, responsive layouts, and polaroid positions in `styles.css`.
- The six section pages are blank by design. Add project content inside each page's `<main>` when ready.

The page destinations are `byu-adlab.html`, `videography.html`, `photography.html`, `passion-project.html`, `about-me.html`, and `log-book.html`.

## Hosting

The files are static and can be hosted by GitHub Pages or another static host. Hosting and custom-domain setup are intentionally not configured yet.
