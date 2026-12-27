# VP PIXEL'S website

React + Vite. Every page is built to plain HTML and works on GitHub Pages or any static host.

```
npm install
npm run dev       # work on it
npm run build     # checks content, builds to dist/
npm run preview   # serves dist/ like GitHub Pages, http://127.0.0.1:4181
npm run qa        # automated checks (keep preview running in another terminal)
npm run share     # remakes the picture shown when a link is sent (preview running)
```

`npm run qa` uses the installed Microsoft Edge, because Playwright's own browser cannot play the films.

**Before launch, the studio must read [docs/TO-CONFIRM.md](docs/TO-CONFIRM.md).** The site speaks as "we", and some of that wording is ours.

## Where the words are

| To change | Edit |
|---|---|
| Services, their descriptions and planning points | `src/data/collections.js` |
| Stages, craft notes, questions, **equipment, standards, experience** | `src/data/studio.js` |
| "The hours before" and "Why choose us" on the homepage | `src/data/story.js` |
| Projects under Work | `src/data/projects.js` |
| Phone, Instagram, web address, `noindex` | `src/data/site.js` |

**Equipment** lists only what the camera files prove was used. An entry with no items shows "Details to follow". Standards and experience are empty and hidden; fill them in and they appear on "How we work".

A service without a `cover` is listed in words only. Add a `cover` and at least four photographs and it gets its own page.

## Add or replace photographs

1. Put the original in `assets-src/originals/photos/` under any name. Originals are never changed. 2400 px or more on the long side is ideal.
2. In `src/data/photos.js`, add a line or edit one: `id`, `file` (the original's name), `in` (one or more services), `alt`, `focus` (where the face is, as fractions from the top left).
3. `npm run images`, then `npm run build`.

Entries with `still` are 1920 × 1080 frames taken from an original film, saved in `assets-src/photos/`. Entries with `from` instead of `file` are still Instagram copies (720 to 1440 px) from `assets-src/photos/`. To upgrade one, add the original and swap `from` for `file`.

## Add a film

1. Put the video in `assets-src/originals/videos/` and name it as `file`. (Older entries use `assets-src/instagram/<post code>.mp4`.) `assets-src/originals` is 4.7 GB: never put it in git, and keep a backup.
2. Add an entry to `src/data/films.js`: title, service and the shots to use, as `[start, length]` in seconds. `turn: true` if it was posted sideways, `crop` to cut off black bars.
3. `npm run films`, `npm run images`, `npm run build`. `npm run films` needs ffmpeg, on PATH or in the `FFMPEG` variable.

The opening film is separate: its shots are listed in `scripts/hero.mjs`, and `npm run hero` makes a wide cut and an upright phone cut.

Films are silent on purpose. The reels use commercial songs that Instagram has licensed for Instagram only. Each film links to its post for the sound.

Album pages and wedding countdowns are listed in `src/data/albums.js`.

## Enquiries

There is no server. The form writes a WhatsApp message to the studio's number and the visitor sends it. For email enquiries, add a form service in `src/components/EnquiryForm.jsx`.

## Before going live

- [ ] `docs/TO-CONFIRM.md` agreed by the studio
- [ ] Couples have agreed to appear on a website
- [ ] `url` in `src/data/site.js` is the real address (it assumes `vp-pixels.actoelevate.com`; share pictures depend on it)
- [ ] `noindex: false` in `src/data/site.js`

`archive/` holds the two previous designs. Nothing uses it; delete it once this version is approved.
