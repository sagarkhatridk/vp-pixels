// "The hours before": four frames from one afternoon. The times and settings are read from the camera files, not written by hand.
export const hours = {
  project: 'hours-before',
  frames: [
    { photo: 'hours-sherwani', time: '16:04', settings: 'Canon EOS R, 50mm, f/1.8, 1/200 s, ISO 320', text: 'One shaft of light crosses the wall, and the sherwani hangs in it.' },
    { photo: 'hours-turban', time: '16:17', settings: 'Canon EOS R, 50mm, f/1.8, 1/200 s, ISO 200', text: 'What he will wear, set out on dark glass.' },
    { photo: 'hours-hand', time: '18:43', settings: 'Canon EOS R, 50mm, f/1.8, 1/200 s, ISO 800', text: 'A strip of light finds the henna and the necklace.' },
    { photo: 'hours-portrait', time: '19:01', settings: 'Canon EOS R, 50mm, f/1.8, 1/200 s, ISO 500', text: 'Then her face, and nothing else in the room.' },
  ],
}

// Reasons to choose the studio. Each one must link to something on this site that proves it.
// The photographs on the homepage wall, in order. Full-size originals only, and none that the page already shows.
export const wall = ['engagement-close', 'wedding-pink', 'wedding-falling', 'wedding-nath', 'pre-haveli', 'wedding-forest', 'engagement-henna', 'engagement-plates', 'pre-lake', 'wedding-sunlit', 'wedding-red-veil']

export const reasons = [
  { title: 'One studio, start to finish', text: 'The studio that photographs and films your day also edits it and designs the pages.', to: ['/work/jenish-maully', 'One occasion, four ways'] },
  { title: 'You see whole jobs', text: 'A portfolio can hide a weak day. We keep each project together so you can judge all of it.', to: ['/work', 'All projects'] },
  { title: 'Dark rooms are not a problem', text: 'Much of an Indian wedding happens at night. We use the light that is there and shape the rest.', to: ['/work/hours-before', 'The hours before'] },
  { title: 'You see the price first', text: 'Four packages have a fixed price. If none of them fits, tell us what you need and we quote for that.', to: ['/services#packages', 'Packages and prices'] },
]
