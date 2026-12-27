# Build and test report, version 4, 27 Dec 2026

**State:** complete site built locally. Not committed, pushed or deployed. `noindex` is on. 19 pages plus a 404 page.

Version 4 answers Sagar's "Professional Business Transformation" brief, using the client's full-size originals from Google Drive.

## The 17 points for phones

| | Point | State |
|---|---|---|
| 1 | Camera opening framed for phones | Camera removed. Phones get their own upright cut of the opening film |
| 2 | "Check your date" on the first screen | Done, checked at 10 screen sizes |
| 3 | Homepage of 8 to 9 phone screens | **Close, not met:** 9.2 on a 390 x 844 phone. The new story, equipment and "why us" sections are why |
| 4 | Less data | Phones never get the 1080p films. Home is 1.3 MB on load, 0.9 MB of it the opening film, which starts only after the page is ready and is skipped on data saver, slow connections and reduced motion |
| 5 | Instagram's browser | Enquiry opens WhatsApp in the same tab there. Not tried in the real app |
| 6 | Bigger photos | Wide photographs fill the width |
| 7 | Full screen button for films | Done |
| 8 | Swipe between films | Done |
| 9 | Readable albums | Full screen with zoom |
| 10 | WhatsApp message names the service | Done |
| 11 | Shorter form with tap buttons | Done |
| 12 | "Send to family" | On films, projects and services |
| 13 | Link preview | Ready. Works once the site is at the address in `site.js` |
| 14 | Top bar hides while reading | Done |
| 15 | Shorter inner pages | Six photographs first, then "Show all" |
| 16 | Clearer camera dial | Gone with the camera |
| 17 | Gujarati or Hindi | **Not touched**, as instructed |

## Tested (production build, Microsoft Edge)

| | Result |
|---|---|
| Layout: 20 addresses at 9 widths from 360 to 1920 px | 720 of 720 |
| Accessibility: axe on every page, viewer, player, form errors, menu | 47 of 47 |
| Journeys: opening film and pause, films, viewer, zoom, share, form, date hand-over, phone swipes and Back | 61 of 61 |
| Fallbacks: no JavaScript, reduced motion, every link, first screen at 10 sizes | 77 of 77 |
| Contrast of the opening lettering over the moving film (`qa/contrast.mjs`) | lowest 6.1 to 1 |

Lighthouse, simulated phone. Accessibility and best practices are 100. SEO is 66 only because `noindex` is on.

| Page | Performance | Largest paint |
|---|---|---|
| Home (3 runs) | 98, 94, 99 | 0.8 to 0.9 s |
| Weddings | 98 | 1.5 s |
| Jenish & Maully | 94 | 3.0 s |

## Not tested

Real phones, Safari, Firefox, Instagram's built-in browser, a screen reader in use, a real WhatsApp hand-over.

## Known limits

- Lighting, stabiliser and drone say "Details to follow". The camera list shows what was used, not what is owned.
- Many photographs and 12 of the 16 films are still Instagram copies: see `TO-CONFIRM.md`.
- Some films carry the studio's watermark or on-screen words. Films are silent.
- No team, experience, standards or client comments yet, and no corporate, fashion or product samples.
