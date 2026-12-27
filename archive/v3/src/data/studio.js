// How the studio works, in words. The studio should read and approve all of this before launch: docs/TO-CONFIRM.md.

// short: the one-line version on the homepage.
export const steps = [
  { title: 'Enquire', you: 'Send the date, the place and the occasion.', we: 'We tell you whether the date is free and ask what matters most to you.', short: 'You send the date, the place and the occasion. We tell you whether the date is free.' },
  { title: 'Plan', you: 'Choose the events, the hours, and whether you want photographs, a film, an album or all three.', we: 'We work out the coverage with you and quote for exactly that.', short: 'We agree the events, the hours and what you want made, then quote for exactly that.' },
  { title: 'Shoot', you: 'Give us a short list of the people and moments that must not be missed.', we: 'Those come first. The rest of the time we watch for what nobody planned.', short: 'The people and moments on your list come first. Then we watch for what nobody planned.' },
  { title: 'Edit', you: 'Tell us about any music, names or scenes you want in, or left out.', we: 'We choose and finish the photographs, and cut the film.', short: 'We choose and finish the photographs, and cut the film.' },
  { title: 'Album', you: 'Look through the page designs.', we: 'We lay the pictures out as pages, so the day can be read in order.', short: 'We design the pages, and you look through them.' },
]

// Technique, explained on the studio's own pictures. Say only what anyone can see in the photograph.
// points: [x, y, title, text], placed on the picture from 0 to 1.
export const craft = [
  { photo: 'pre-scarf', title: 'Composition', text: 'Where people stand decides what a picture is about.', points: [
    [0.655, 0.6, 'Small, and off centre', 'The couple take up very little of the frame, so the place becomes part of the portrait.'],
    [0.9, 0.55, 'A line that moves', 'The scarf shows the wind and carries your eye across to the edge.'],
    [0.305, 0.76, 'Something to answer it', 'A bare tree and its reflection balance the couple from the other side.'],
  ] },
  { photo: 'wedding-harshita', title: 'One light', text: 'The light falls on the bride and stops there. With the room left dark, there is nothing else to look at.' },
  { photo: 'wedding-mirror', title: 'Shallow focus', text: 'The camera is behind her, but the focus is on the mirror. The veil in front turns soft and frames her face.' },
  { photo: 'pre-raft', title: 'From above', text: 'Seen from straight overhead, a raft and a pond become a plain background with two people at the centre.' },
  { photo: 'pre-silhouette', title: 'Against the sun', text: 'The picture is exposed for the sky, so the couple become a single clean shape in front of it.' },
]

// Shown on /approach only when filled in. Exact items from the studio, nothing guessed.
// equipment: [{ kind: 'Cameras', items: ['…'] }]    standards: ['…']    experience: 'one or two sentences'
export const equipment = []
export const standards = []
export const experience = ''

export const questions = [
  { q: 'Can you photograph and film the same occasion?', a: 'Yes. Jenish and Maully’s roka became both a film and an album. If you want both, say so when you enquire so it can be planned from the start.', to: ['/work/jenish-maully', 'See that project'] },
  { q: 'What does it cost?', a: 'It depends on the events, the hours, the place, and whether you want photographs, a film, an album or all three. Send those details and ask for a quote.', to: ['/contact', 'Ask for a quote'] },
  { q: 'Do you work outside Ahmedabad?', a: 'Yes. The work here includes pre-wedding shoots in Udaipur and Jaipur. Mention the place when you enquire so travel can be part of the quote.' },
  { q: 'Do you work with businesses?', a: 'Yes: corporate events, fashion and product photography. The projects on this site are weddings and family occasions, so ask to see relevant samples when you get in touch.', to: ['/contact?for=corporate', 'Enquire for a business'] },
  { q: 'Can I see a whole job, not only the best pictures?', a: 'Yes, and you should. Each project under Work keeps its films, pictures and album pages together. You can also ask to see more.', to: ['/work', 'See the work'] },
]
