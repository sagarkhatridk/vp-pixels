import { packages, rupees } from './packages.js'

// How the studio works, in words. The studio should read and approve all of this before launch: docs/TO-CONFIRM.md.

// short: the one-line version on the homepage.
export const steps = [
  { title: 'Enquire', you: 'Send the date, the place and the occasion.', we: 'We tell you whether the date is free and ask what matters most to you.', short: 'You send the date, the place and the occasion.' },
  { title: 'Plan', you: 'Pick a package, or choose the events, the hours, and whether you want photographs, a film, an album or all three.', we: 'We go through the coverage with you and agree the price before the day.', short: 'We agree the coverage and the price.' },
  { title: 'Shoot', you: 'Give us a short list of the people and moments that must not be missed.', we: 'Those come first. The rest of the time we watch for what nobody planned.', short: 'Your list of people and moments comes first.' },
  { title: 'Edit', you: 'Tell us about any music, names or scenes you want in, or left out.', we: 'We choose and finish the photographs, and cut the film.', short: 'We finish the photographs and cut the film.' },
  { title: 'Album', you: 'Look through the page designs.', we: 'We lay the pictures out as pages, so the day can be read in order.', short: 'We design the pages. You look through them.' },
]

// Technique, explained on the studio's own pictures. Say only what anyone can see in the photograph.
// points: [x, y, title, text], placed on the picture from 0 to 1.
export const craft = [
  { photo: 'pre-scarf', title: 'Composition', text: 'Where people stand decides what a picture is about.', points: [
    [0.6, 0.66, 'Two heights', 'She sits above and he leans below, so the pair read as one solid shape against the white.'],
    [0.845, 0.4, 'A line that moves', 'The scarf shows the wind and carries your eye up to the edge.'],
    [0.35, 0.3, 'Something to answer it', 'A bare tree and its reflection balance the scarf from the other side.'],
  ] },
  { photo: 'wedding-harshita', title: 'One light', text: 'The light falls on the bride and stops there. With the room left dark, there is nothing else to look at.' },
  { photo: 'wedding-mirror', title: 'Shallow focus', text: 'The camera is behind her, but the focus is on the mirror. The veil in front turns soft and frames her face.' },
  { photo: 'pre-raft', title: 'From above', text: 'Seen from straight overhead, a raft and a pond become a plain background with two people at the centre.' },
  { photo: 'pre-silhouette', title: 'Against the sun', text: 'The picture is exposed for the sky, so the couple become a single clean shape in front of it.' },
]

// Equipment. Everything named here is recorded in the files of pictures the studio supplied, so it was certainly used.
// It may be out of date or incomplete: the studio confirms it in docs/TO-CONFIRM.md. Never add an item from memory or a guess.
// An entry without items shows `later`, so a visitor can tell it is still to come.
export const lenses = [
  { length: 35, photo: 'pre-cloth', use: 'The place and the people', text: 'Wide enough to hold a family, a stage or a whole landscape, from close by.', taken: 'Sigma 35mm f/1.4 Art, ISO 160' },
  { length: 50, photo: 'hours-garden', use: 'Close to what you see', text: 'A natural view, and an opening wide enough for a garden lit by a few bulbs.', taken: 'Canon EOS R, RF 50mm, f/1.8, 1/200 s, ISO 1250' },
  { length: 85, photo: 'pre-dusk', use: 'Faces, from a distance', text: 'Lets us stand back while you forget the camera, and turns the background soft.', taken: 'Canon EOS R, 85mm, f/1.8, 1/640 s, ISO 160' },
]
const later = 'Details to follow'
export const equipment = [
  { kind: 'Cameras', items: ['Canon EOS R', 'Canon EOS 6D Mark II', 'Sony α7 IV'], note: 'All three are full frame, which helps in low light.' },
  { kind: 'Lenses', items: ['Sigma 35mm f/1.4 Art', 'Sony FE 35mm f/1.8', 'Canon RF 50mm f/1.8', 'Canon EF 50mm f/1.8', 'Samyang RF 85mm f/1.4', 'Sony FE 85mm f/1.8'] },
  { kind: 'Finishing', items: ['Adobe Lightroom', 'Adobe Photoshop'] },
  { kind: 'Lighting', items: [], later },
  { kind: 'Film support and drone', items: [], later },
]
// Shown on /approach only when filled in.   standards: ['…']    experience: 'one or two sentences'
export const standards = []
export const experience = ''

export const questions = [
  { q: 'Can you photograph and film the same occasion?', a: 'Yes. Jenish and Maully’s roka became a film, a reel, an announcement and an album. If you want both, say so when you enquire so it can be planned from the start.', to: ['/work/jenish-maully', 'See that project'] },
  { q: 'What does it cost?', a: `${packages.filter((p) => p.price).map((p) => `${p.name} ${rupees(p.price)}`).join(', ')}. For anything else, send the events, the days and what you want made, and we quote for that.`, to: ['/services#packages', 'What each one includes'] },
  { q: 'Do you work outside Ahmedabad?', a: 'Yes. The work here includes pre-wedding shoots in Udaipur and Jaipur. Mention the place when you enquire so travel can be part of the quote.' },
  { q: 'Do you work with businesses?', a: 'Yes: corporate events, fashion and product photography. The projects on this site are weddings and family occasions, so ask to see relevant samples when you get in touch.', to: ['/contact?for=corporate', 'Enquire for a business'] },
  { q: 'Can I see a whole job, not only the best pictures?', a: 'Yes, and you should. Each project under Work keeps its films, pictures and album pages together. You can also ask to see more.', to: ['/work', 'See the work'] },
]
