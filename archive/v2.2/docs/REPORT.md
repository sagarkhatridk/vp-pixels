# Build and test report, version 2.2, 27 Dec 2026

**State:** complete site built locally. Not committed, pushed or deployed. `noindex` is on.

## What changed from version 1

- All 33 stock photographs are gone. The site now shows the studio's own work: 60 photographs and film stills, 15 films, 4 album designs (24 pages) and its logo.
- Opening (27 Dec, at Sagar's request): headline on the left, the back of a camera on the right with films playing on its display.
- Inner pages (27 Dec), after audits with the unslop, Hallmark, 21st and Hairline skills: Enquire is a live viewfinder, Services is one changing frame, a custom line drawing on the homepage, and lead shots repeat less within a page.
- Homepage (27 Dec, second pass): six still photographs on white after the opening, lighter headings, coil cut from ten films to six and about 40% less scrolling, the Instagram box moved off the homepage, and a date question at the foot of the page that carries over to the enquiry form.
- New: 3D film coil, Films page and player, draggable wall, album book, full-screen film per occasion.
- All eleven services are published. Four are listed in words only because there is no work to show for them.
- New look: safelight red, black and white, one typeface used like a zoom lens.

## Tested (production build, Microsoft Edge)

| | Result |
|---|---|
| Layout: 14 addresses at 9 widths from 360 to 1920 px | 504 of 504 |
| Accessibility: axe on every page, photo viewer, film player, form errors, menu | 35 of 35 |
| Journeys: 3D start, display dial, pause and open, services frame, line drawing, live enquiry headline, six photographs, date hand-over, films, coil, player, chooser, wall drag, album, viewer, filters, form, phone swipe and Back, links | 105 of 105 |
| Fallbacks: no JavaScript, reduced motion, no WebGL; opening checked for overlaps at 11 screen sizes | 53 of 53 |

Lighthouse, simulated phone. Weddings and Films: one run each on 26 Dec, before the new opening. The home score is taken before the 3D starts.

| Page | Performance | Accessibility | Best practices | Largest paint | Blocking |
|---|---|---|---|---|---|
| Home (3 runs, 27 Dec) | 76, 80, 88 | 100 | 100 | 1.4 to 1.5 s | 0.5 to 1.2 s |
| Weddings | 86 | 100 | 100 | 0.8 s | 550 ms |
| Films | 95 | 100 | 100 | 1.3 s | 260 ms |

The home score moves with the load on this PC: later runs of the same build gave 72 to 88, and blocking all JavaScript still left 1.2 s of blocking time. Repeat on the live address before quoting a number.

SEO shows 63 only because `noindex` is on.

Smoothness while scrolling, on this PC: opening 114 fps, coil 120, wall 59. With the processor slowed four times at phone size: 80, 90 and 60, longest frame 67 ms. The PC's graphics card was not slowed, so a real mid-range phone will be lower.

## Not tested

Real phones, Safari, Firefox, a screen reader in use, a real WhatsApp hand-over.

## Known limits

- Photographs and films are Instagram copies, at most 1440 px and 720p. They soften on large screens.
- Films are silent (see README).
- The Weddings page downloads about 5 MB because a full film plays behind its title. Visitors with data saver on get a still.
- The built site is about 100 MB, almost all films. They load only when watched or scrolled to.
