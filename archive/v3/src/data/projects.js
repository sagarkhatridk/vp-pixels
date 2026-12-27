// Complete jobs, shown as evidence of what the studio can take on. One entry gives a page at /work/<slug>.
//
// lead      photograph shown first and in lists
// films     film ids, main one first      album  album id, if the studio designed one
// photos    photographs and film stills from this job only, never from someone else's
// services  which service pages this job belongs to; the first is its main one
// kind, place, line, about  only what the studio's own captions, films and album pages show
export const projects = [
  {
    slug: 'sumeet-riya', name: 'Sumeet & Riya', kind: 'Haldi, sangeet and wedding', lead: 'wedding-leaf',
    films: ['sumeet-riya', 'sumeet-sangeet', 'haldi-carnival'], album: 'sr', services: ['weddings', 'haldi-sangeet'],
    photos: ['haldi-family', 'haldi-stage', 'sangeet-crowd', 'sangeet-stage', 'wedding-umbrella', 'wedding-sparks'],
    line: 'Three celebrations, a film of each, and the haldi made into an album.',
    about: 'A bright haldi, a sangeet after dark and the wedding itself need three different ways of working. The studio covered all three, so one team saw the whole celebration through.',
  },
  {
    slug: 'rahul-daksha', name: 'Rahul & Daksha', kind: 'Pre-wedding', place: 'Udaipur', lead: 'pre-scarf',
    films: ['rahul-daksha'], services: ['pre-wedding'], photos: ['pre-pavilion', 'pre-dune', 'pre-scarf'],
    line: 'A lakeside pavilion and a white landscape, in one film.',
    about: 'Two settings with nothing in common, and a change of clothes to suit each. The couple are often small in the frame, so the place carries as much of the picture as they do.',
  },
  {
    slug: 'jenish-maully', name: 'Jenish & Maully', kind: 'Roka', place: 'Ahmedabad', lead: 'engagement-laugh',
    films: ['jenish-maully'], album: 'jm', services: ['engagements'], photos: ['engagement-kiss', 'engagement-hug', 'engagement-laugh'],
    line: 'One family occasion, delivered as a film and a designed album.',
    about: 'A roka is short and full of relatives. The film keeps the family in it, and the album gives the portraits of the couple room of their own.',
  },
  {
    slug: 'bhuvan-nisha', name: 'Bhuvan & Nisha', kind: 'Wedding', lead: 'wedding-gaze',
    films: ['bhuvan-nisha'], services: ['weddings', 'portraits'], photos: ['wedding-gaze', 'wedding-hands', 'wedding-veil'],
    line: 'The rituals and the portraits around them, cut into one film.',
    about: 'Directed portraits and the ceremony as it happened sit side by side here. The portraits are planned. The rituals are simply watched closely.',
  },
  {
    slug: 'vijay-minakshi', name: 'Vijay & Minakshi', kind: 'Pre-wedding', place: 'Ahmedabad Film City', lead: 'pre-dress',
    films: ['film-city', 'vijay-minakshi'], services: ['pre-wedding'], photos: ['pre-haveli', 'pre-silhouette', 'pre-arch', 'pre-horse'],
    line: 'A run of sets and outfits, planned into two films.',
    about: 'A vintage car, a painted courtyard, a horse and a sunset. A shoot with this many scenes depends on the order they are taken in, and on being ready when the sun goes down.',
  },
  {
    slug: 'khushi-gaurav', name: 'Khushi & Gaurav', kind: 'Pre-wedding and sangeet', lead: 'sangeet-smile',
    films: ['khushi-gaurav'], album: 'kg', services: ['haldi-sangeet', 'pre-wedding'], photos: ['sangeet-red', 'pre-dog', 'sangeet-smile'],
    line: 'An easy day outdoors with the dog, and a sangeet night on film.',
    about: 'The same couple in two moods. The pre-wedding pictures became a light, open album. The sangeet film stays dark and close, in the colours the lights gave it.',
  },
  {
    slug: 'harshita-dhiraj', name: 'Harshita & Dhiraj', kind: 'Wedding', lead: 'wedding-harshita',
    films: [], album: 'hd', services: ['weddings', 'portraits'], photos: ['wedding-harshita'],
    line: 'Bridal portraits and the wedding, designed as album pages.',
    about: 'The studio designs its albums as well as taking the pictures in them. These pages move between single portraits and layouts that hold several moments at once.',
  },
]
export const projectsFor = (slug) => projects.filter((p) => p.services.includes(slug))
