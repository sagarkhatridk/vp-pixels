# VP PIXEL'S website

React + Vite. Every page is built to plain HTML and works on GitHub Pages or any static host.

```
npm install
npm run dev       # work on it
npm run build     # checks content, builds to dist/
npm run preview   # serves dist/ like GitHub Pages, http://127.0.0.1:4181
npm run qa        # automated checks (keep preview running in another terminal)
```

`npm run qa` and `scripts/shots.mjs` use the installed Microsoft Edge, because Playwright's own browser cannot play the films. `npm run poster` needs `npx playwright install chromium`.

The drawing beside "One studio, start to finish" is made with [Hairline](https://github.com/lucasmarkes/hairline) (MIT). Its source is `assets-src/hairline/start-to-finish.js`; after editing it, run `npm run figure`. The `/hairline-create` skill can check it.

## Add or replace photographs

1. Put the original in `assets-src/photos/`, named after its id, for example `wedding-door.jpg`. Originals are never changed. 2400 px or more on the long side is ideal; most current ones are Instagram copies at 1080 to 1440 px, so **sending camera originals is the single biggest quality upgrade available**.
2. In `src/data/photos.js`, add a line or edit one: `id`, `in` (one or more collections), `alt`, `focus` (where the face is, as fractions from the top left).
3. `npm run images`, then `npm run build`.

## Add a film

1. Put the video in `assets-src/instagram/<post code>.mp4` (that folder is not in git; keep a backup).
2. Add an entry to `src/data/films.js`: title, collection and the shots to use, as `[start, length]` in seconds. `turn: true` if it was posted sideways, `crop` to cut off black bars.
3. `npm run films`, `npm run images`, `npm run build`. `npm run films` needs ffmpeg, on PATH or in the `FFMPEG` variable. `npm run films -- <id>` rebuilds one film; `hero-wedding`, `hero-haldi` and so on rebuild a clip on the camera display. Those clips, and the headline word each one brings, are the `hero` list in `src/data/films.js`; each is cut only from the film it names.

Films are silent on purpose. The reels use commercial songs that Instagram has licensed for Instagram only. Each film links to its post for the sound. If the studio has licensed music, remove `-an` in `scripts/films.mjs`.

## Albums, services, logo

- The six photographs under the opening: the list at the top of `src/components/Selected.jsx`, by photo id.
- The films on the homepage coil: the list at the top of `src/components/FilmReel.jsx`, by film id.
- Albums: `src/data/albums.js`, pages as `assets-src/photos/album-<id>-<n>.jpg`.
- Services: `src/data/collections.js`. A service without a `cover` is listed in words only. Add a `cover` and at least four photographs and it gets its own gallery, a place in the homepage chooser and a portfolio filter.
- Logo: `public/assets/brand/vp-pixels-mark.svg` (without the phone number, used small) and `vp-pixels-full.svg` (as supplied, used in the footer).

## Enquiries

There is no server. The form writes a WhatsApp message to the studio's number and the visitor sends it. If the studio later wants email enquiries, add a form service (Web3Forms, Formspree) in `src/components/EnquiryForm.jsx`.

## Before going live

- [ ] Studio has seen the couples' names, films and wording on the site
- [ ] `url` set in `src/data/site.js`, which turns on share images and canonical links
- [ ] `noindex: false` in `src/data/site.js`

## Where things are

| | |
|---|---|
| `src/data/` | All business facts, services, photographs, films and albums |
| `src/components/`, `src/pages/` | Interface |
| `src/gl/` | The 3D camera and the coil of film. After changing the camera run `npm run poster` |
| `scripts/` | Images, films, build checks, page builder, QA |
| `DESIGN.md`, `CREDITS.md`, `docs/` | Design reasons, media sources, discovery, report |
