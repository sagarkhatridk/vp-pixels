// Complete jobs, shown as evidence of what the studio can take on. One entry gives a page at /work/<slug>.
//
// lead      photograph shown first and in lists
// films     film ids, main one first      album  album id, if the studio designed one
// note      an upright clip made for phones: public/films/<note>.mp4 and film-<note> as its still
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
    films: ['rahul-daksha'], album: 'rd', services: ['pre-wedding'], photos: ['pre-scarf', 'pre-white', 'pre-cloth', 'pre-pavilion', 'pre-dune'],
    line: 'A film, and a countdown picture for each of the last ten days.',
    about: 'Two settings with nothing in common, and a change of clothes to suit each. The couple are often small in the frame, so the place carries as much of the picture as they do. The same shoot then became the countdown to the wedding.',
  },
  {
    slug: 'jenish-maully', name: 'Jenish & Maully', kind: 'Roka', place: 'Ahmedabad', lead: 'engagement-laugh',
    films: ['jenish-maully', 'jenish-reel'], note: 'jenish-note', album: 'jm', services: ['engagements'], photos: ['engagement-kiss', 'engagement-hug', 'engagement-laugh'],
    line: 'One family occasion, made into a film, a reel, an announcement and an album.',
    about: 'A roka is short and full of relatives. The film keeps the family in it, the reel is short enough to forward, and the album gives the couple’s portraits room of their own.',
  },
  {
    slug: 'hours-before', name: 'The hours before', kind: 'Portraits and details', lead: 'hours-sherwani',
    films: [], services: ['weddings', 'portraits'], photos: ['hours-sherwani', 'hours-turban', 'hours-table', 'hours-groom', 'hours-lamp', 'hours-hand', 'hours-portrait', 'hours-garden'],
    line: 'Eight pictures from one afternoon, before anything has begun.',
    about: 'Clothes on a wall, a turban on dark glass, a hand in a strip of light. By the camera’s clock these were taken between four in the afternoon and half past seven, with one camera and one lens.',
  },
  {
    slug: 'bhuvan-nisha', name: 'Bhuvan & Nisha', kind: 'Wedding', lead: 'wedding-gaze',
    films: ['bhuvan-nisha'], album: 'bn', services: ['weddings', 'portraits'], photos: ['wedding-gaze', 'wedding-hands', 'wedding-veil'],
    line: 'A countdown before the day, and one film of the rituals and portraits.',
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
