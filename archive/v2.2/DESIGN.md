# Design: The Viewfinder

**Idea.** The studio's own films are the site. The camera, the film coil, the wall and the album are four ways of handling them, each taken from the photographer's real equipment.

| Where | What it does |
|---|---|
| Opening | Split in two. Left, a headline whose middle word follows the film: every wedding, haldi, sunset, sangeet, promise has a frame. Right, the back of a camera with that film playing on its display. The dial brings the next film, the display opens it, scrolling takes you into it |
| Six photographs | The calm after the opening: a white page, the studio's own words and six stills, nothing moving by itself. Each opens in its collection |
| On film | Six films on a coil of 35 mm film in 3D. Scroll winds it; the front frames move; click plays |
| What are we shooting? | A full-screen film per occasion. Choosing one trips the shutter |
| The wall | Fifty photographs and films curved like the front of a lens. Drag it any way, for ever |
| Albums | The studio's album designs as a book whose pages turn |
| Services | One fixed frame that changes as the services scroll past it. Phones get a picture per service |
| Is your date free? | The end of every page but Enquire asks for the date and carries it to the enquiry |
| Start to finish | A line drawing of camera, film, photographs and album. The list and the drawing light each other up |
| Enquire | A viewfinder. It shows the occasion being asked about, and the headline takes in the date: "Is 14 February free?". Services with no work to show get plain red, never someone else's photo |

**Three rooms.** Red `#b30f2a` is the darkroom safelight: opening, menu, footer. Black `#0c0b0c` is the projection room: films, wall. White is where prints are laid out.

**Homepage pacing.** Loud, calm, loud: opening, six photographs, films, albums, occasions, how it works, the wall, the date. The showpieces need quiet beside them to look expensive.

**One typeface, used like a zoom lens.** Only the opening headline is heavy; every other heading is lighter and smaller. Archivo has a width axis. Text is narrow at rest and widens when chosen: the occasion list, menu, filters, film titles.

**One mark.** Four corners mean "this is in focus". Every photo stores where its subject is (`focus`), which also decides how it is cropped.

**Left out on purpose:** shutter sounds, custom cursors, smooth-scroll libraries, loading screens.

## Technical choices

- React, Vite, Tailwind and **plain three.js**. React Three Fiber and drei were in the brief; two small scenes don't need them.
- The film on the camera display is an ordinary page video behind a see-through hole in the 3D canvas, bent to fit the display. It stays sharp and starts before the 3D has loaded.
- Each display clip is cut only from the film it names, so a couple's name is never shown over other people.
- Films load only when they are about to be seen. The coil plays two at once on computers and one on phones.
- **Fallbacks.** No WebGL: a still of the camera with the film still playing on its display, and an ordinary strip of films. Reduced motion: stills only, no 3D, no self-playing films, album pages side by side. Data saver: no 3D, no films until asked. No JavaScript: every page is readable.
- The wall repeats photographs that are also in the galleries, so it is hidden from screen readers and the Tab key.
