// What the studio photographs. One entry gives a section on Services and an option in the enquiry form.
// With a `cover` it also gets its own page, /services/<slug>.
//
// cover  photo id shown first
// film   film id that plays behind the name (optional)
// card   photo id for the homepage, from a full-size original. Without one the service is a text link there
//        cardFocus: where to crop it there, if the photo's own focus does not suit an upright card
// Leave `cover` out where there is no work to show yet: the service is then listed in words only.
export const collections = [
  {
    slug: 'weddings', group: 'celebrations', name: 'Weddings', enquiry: 'Wedding', cover: 'wedding-veil', card: 'wedding-corridor', film: 'bhuvan-nisha',
    line: 'The rituals, the families, and everything that happens between them.',
    intro: 'A wedding moves quickly and only happens once. The coverage follows the day as it unfolds, from the first garland to the last goodbye.',
    settle: ['Which ceremonies you want covered, and on which days', 'Whether you want photographs, a film, or both', 'Family portraits that must not be missed'],
  },
  {
    slug: 'pre-wedding', group: 'celebrations', name: 'Pre-wedding', enquiry: 'Pre-wedding shoot', cover: 'pre-pavilion', card: 'pre-horse', cardFocus: [0.85, 0.4], film: 'rahul-daksha',
    line: 'The two of you, somewhere you like, before the busy part begins.',
    intro: 'Time with only each other in the frame. Pick a place that means something, or one that simply looks beautiful at the right hour.',
    settle: ['A location, or the kind of setting you have in mind', 'How many outfits you would like to wear', 'Anyone else who should join, including pets'],
  },
  {
    slug: 'engagements', group: 'celebrations', name: 'Engagements', enquiry: 'Engagement or roka', cover: 'engagement-garland', card: 'engagement-smile', film: 'jenish-maully',
    line: 'Roka, ring ceremonies and the first pictures as a promised pair.',
    intro: 'Two families meeting, one ring going on. It is over in minutes, so the camera is ready before it starts.',
    settle: ['The venue and the time of the ring exchange', 'Roughly how many guests are coming', 'Whether you want portraits of just the two of you'],
  },
  {
    slug: 'haldi-sangeet', group: 'celebrations', name: 'Haldi & Sangeet', enquiry: 'Haldi or sangeet', cover: 'haldi-stage', film: 'haldi-carnival',
    line: 'Turmeric, music and the least posed pictures of the whole wedding.',
    intro: 'The colour is louder, the laughter is real and nobody is standing still. These are often the pictures a family returns to most.',
    settle: ['Indoors or outdoors, and the time of day', 'Performances to look out for at the sangeet', 'Whether the wedding day should be covered too'],
  },
  {
    slug: 'maternity-baby', group: 'people', name: 'Maternity & Baby', enquiry: 'Maternity or baby shoot', cover: 'maternity-together', card: 'maternity-look',
    line: 'The months before, and the first few after.',
    intro: 'Unhurried sessions around a new arrival, outdoors in soft light or at home with the balloons out.',
    settle: ['The due date, or the baby’s age', 'Outdoors, at home or somewhere else', 'Who else will be in the pictures'],
  },
  {
    slug: 'portraits', group: 'people', name: 'Portraits', enquiry: 'Portrait session', cover: 'wedding-mirror', card: 'portrait-yellow',
    line: 'One person, good light and enough time.',
    intro: 'Brides on the morning of, or anyone who wants one good photograph of themselves. These were all taken around a celebration.',
    settle: ['What the portraits are for', 'Indoors or outdoors', 'Outfits you would like to wear'],
  },
  {
    slug: 'birthdays', group: 'people', name: 'Birthdays', enquiry: 'Birthday', photo: 'birthday-cake',
    intro: 'The cake takes a minute. The faces around it are the reason to have a photographer there.',
    settle: ['Whose birthday it is, and how old they are turning', 'The venue and when the cake will be cut', 'Whether you want a short portrait session as well'],
  },
  { slug: 'family-functions', group: 'people', name: 'Family functions', enquiry: 'Family function', intro: 'Anniversaries, housewarmings and everyone in one place.' },
  { slug: 'corporate', group: 'business', name: 'Corporate events', enquiry: 'Corporate event', intro: 'Conferences, launches and office celebrations.' },
  { slug: 'fashion', group: 'business', name: 'Fashion', enquiry: 'Fashion shoot', intro: 'Lookbooks and styled shoots.' },
  { slug: 'product', group: 'business', name: 'Product', enquiry: 'Product photography', intro: 'The things you make, for catalogues and online shops.' },
]
export const groups = [
  { id: 'celebrations', name: 'Celebrations' },
  { id: 'people', name: 'Families and people' },
  { id: 'business', name: 'Business' },
].map((g) => ({ ...g, services: collections.filter((c) => c.group === g.id) }))
export const galleries = collections.filter((c) => c.cover) // services with a page of their own
export const servicePath = (c) => (c.cover ? `/services/${c.slug}` : `/services#${c.slug}`)
