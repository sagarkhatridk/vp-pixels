// Every photograph on the site, in the order it appears inside its collection.
//
// id     file name in assets-src/photos (without extension)
// from   the Instagram post it comes from
// in     one or more collection slugs from collections.js, separated by spaces. The first is its home
// alt    what the photograph shows (read by screen readers, shown in the viewer)
// focus  the subject, as [x, y] from 0 to 1. Drives cropping AND the focus frame, so point it at a face
import { films, hero } from './films.js'
import { albums } from './albums.js'

const work = [
  { id: 'wedding-door', from: 'DMSQWIoIpe-', in: 'weddings', alt: 'Bride and groom standing close beside a tall carved wooden door', focus: [0.72, 0.62] },
  { id: 'wedding-palms', from: 'DMSQWIoIpe-', in: 'weddings', alt: 'Bride and groom on a path between tall palm trees', focus: [0.48, 0.55] },
  { id: 'wedding-float', from: 'Cuubw_wNxjK', in: 'weddings', alt: 'Couple seated on a lit carriage as fireworks burn on both sides', focus: [0.5, 0.55] },
  { id: 'wedding-mirror', from: 'C2-DMoRhvz_', in: 'weddings portraits', alt: 'Bride smiling at her reflection in a dark room', focus: [0.7, 0.5] },
  { id: 'wedding-mono', from: 'C2-DMoRhvz_', in: 'weddings portraits', alt: 'Black and white close view of a bride and her reflection', focus: [0.45, 0.45] },
  { id: 'wedding-flowers', from: 'Cuubw_wNxjK', in: 'weddings portraits', alt: 'Bride in sunglasses behind out-of-focus yellow flowers', focus: [0.55, 0.5] },
  { id: 'wedding-sky', from: 'C4Lwdpnhz6H', in: 'weddings portraits', alt: 'Bride in heavy gold jewellery against a clear blue sky', focus: [0.6, 0.35] },
  { id: 'wedding-harshita', from: 'DVS4mI_kgxJ', in: 'weddings portraits', alt: 'Bride in red lit by a single light in a dark room', focus: [0.6, 0.55] },
  { id: 'wedding-gown', from: 'Cuubw_wNxjK', in: 'weddings portraits', alt: 'Bride in a deep blue gown with red bangles, holding a white column', focus: [0.6, 0.3] },
  { id: 'wedding-veil', from: 'DHdfInaRmIh', in: 'weddings', alt: 'Groom lifting the bride’s red dupatta above her head', focus: [0.6, 0.25] },
  { id: 'wedding-gaze', from: 'DHdfInaRmIh', in: 'weddings portraits', alt: 'Bride looking straight into the camera, hands covered in henna', focus: [0.52, 0.4] },
  { id: 'wedding-leaf', from: 'DZrWcJ8IviO', in: 'weddings', alt: 'Bride in red raising a hennaed hand to a palm leaf', focus: [0.5, 0.35] },
  { id: 'wedding-garland', from: 'CpCLXCwpk1u', in: 'weddings', alt: 'Bride and groom facing each other under a pink mandap as petals fall', focus: [0.5, 0.4] },
  { id: 'wedding-petals', from: 'CpCLXCwpk1u', in: 'weddings', alt: 'Groom carried on shoulders through a shower of petals', focus: [0.5, 0.45] },
  { id: 'wedding-sparks', from: 'DZrWcJ8IviO', in: 'weddings', alt: 'Couple holding each other beside a fountain of sparks', focus: [0.55, 0.35] },
  { id: 'wedding-hands', from: 'DHdfInaRmIh', in: 'weddings', alt: 'Hennaed hands joined over rose petals', focus: [0.55, 0.6] },
  { id: 'wedding-umbrella', from: 'DZrWcJ8IviO', in: 'weddings', alt: 'Bride walking under a canopy of flowers', focus: [0.55, 0.55] },
  { id: 'pre-dress', from: 'DgmOCpBS8sh', in: 'pre-wedding', alt: 'Woman in a long red dress flying in the wind, man beside a white vintage car', focus: [0.5, 0.5] },
  { id: 'pre-pavilion', from: 'DFPZ6okodXo', in: 'pre-wedding', alt: 'Woman turning in a green lehenga inside a pink lakeside pavilion', focus: [0.5, 0.5] },
  { id: 'pre-scarf', from: 'DFPZ6okodXo', in: 'pre-wedding', alt: 'Couple in black on white ground, her long scarf carried by the wind', focus: [0.66, 0.65] },
  { id: 'pre-dune', from: 'DFPZ6okodXo', in: 'pre-wedding', alt: 'Couple running hand in hand along a white ridge', focus: [0.44, 0.42] },
  { id: 'pre-silhouette', from: 'DgmOCpBS8sh', in: 'pre-wedding', alt: 'Couple in silhouette against a low sun', focus: [0.47, 0.55] },
  { id: 'pre-haveli', from: 'DgmOCpBS8sh', in: 'pre-wedding', alt: 'Woman spinning in a red lehenga in a painted courtyard, man watching from the balcony', focus: [0.47, 0.6] },
  { id: 'pre-arch', from: 'DgmOCpBS8sh', in: 'pre-wedding', alt: 'Couple walking towards each other through a pink stone arch', focus: [0.5, 0.55] },
  { id: 'pre-horse', from: 'DgmOCpBS8sh', in: 'pre-wedding', alt: 'Couple walking hand in hand with a brown and white horse', focus: [0.6, 0.4] },
  { id: 'pre-swing', from: 'CmmKlNHDB7s', in: 'pre-wedding', alt: 'Man pushing a woman in white on a garden swing', focus: [0.4, 0.5] },
  { id: 'pre-raft', from: 'CmmKlNHDB7s', in: 'pre-wedding', alt: 'Couple lying on a wooden raft, seen from directly above', focus: [0.5, 0.5] },
  { id: 'pre-jaipur', from: 'CpN2ju-jqZw', in: 'pre-wedding', alt: 'Couple in black and red looking out from a sandstone fort', focus: [0.48, 0.4] },
  { id: 'pre-leather', from: 'Cj7-UrJpxEg', in: 'pre-wedding', alt: 'Man kissing a woman’s hand, both in black leather, seen through grass', focus: [0.5, 0.5] },
  { id: 'pre-van', from: 'CkaU0LEpbQ_', in: 'pre-wedding', alt: 'Couple sitting on painted tyres beside a green and white van', focus: [0.5, 0.5] },
  { id: 'pre-arbour', from: 'ClS-FbKp_5j', in: 'pre-wedding', alt: 'Couple embracing under an arch of pink flowers', focus: [0.5, 0.55] },
  { id: 'pre-dog', from: 'Db2WSRlE6LK', in: 'pre-wedding', alt: 'Golden retriever sitting between a couple in denim', focus: [0.47, 0.35] },
  { id: 'engagement-ring', from: 'C3I-lgGtFCt', in: 'engagements', alt: 'Ring held up between two people against a bright sky', focus: [0.45, 0.75] },
  { id: 'engagement-laugh', from: 'DdqZqcaojCJ', in: 'engagements', alt: 'Two women in pink and a man in cream laughing in front of flowers', focus: [0.45, 0.35] },
  { id: 'engagement-kiss', from: 'DdqZqcaojCJ', in: 'engagements', alt: 'Couple in pink and cream in front of dark leaves', focus: [0.6, 0.4] },
  { id: 'engagement-hug', from: 'DdqZqcaojCJ', in: 'engagements', alt: 'Couple hugging as they arrive home', focus: [0.6, 0.45] },
  { id: 'engagement-look', from: 'Dbuk-pbopQU', in: 'engagements portraits', alt: 'Woman in a silver gown looking into the camera', focus: [0.6, 0.4] },
  { id: 'engagement-garland', from: 'Dbuk-pbopQU', in: 'engagements', alt: 'Couple exchanging red and white garlands', focus: [0.5, 0.45] },
  { id: 'engagement-boxes', from: 'DJqR7-mPWfP', in: 'engagements', alt: 'Two rings in open boxes', focus: [0.6, 0.3] },
  { id: 'engagement-night', from: 'DJqR7-mPWfP', in: 'engagements', alt: 'Couple in black and rose gold against a deep blue evening', focus: [0.55, 0.4] },
  { id: 'engagement-jaya', from: 'DDOxMz8Pd8O', in: 'engagements portraits', alt: 'Woman in a dark teal gown looking over her shoulder', focus: [0.68, 0.3] },
  { id: 'haldi-stage', from: 'DUzndfVCGqE', in: 'haldi-sangeet', alt: 'Woman in a turquoise lehenga in front of a bright patchwork backdrop', focus: [0.5, 0.45] },
  { id: 'haldi-turn', from: 'DUzndfVCGqE', in: 'haldi-sangeet', alt: 'Woman glancing back, man in white behind her', focus: [0.35, 0.4] },
  { id: 'haldi-family', from: 'DUzndfVCGqE', in: 'haldi-sangeet', alt: 'Family in lilac dancing around a seated couple', focus: [0.5, 0.5] },
  { id: 'haldi-yellow', from: 'DIrkHaVz8ML', in: 'haldi-sangeet', alt: 'Couple seated inside a ring of white flowers, relatives on both sides', focus: [0.45, 0.6] },
  { id: 'haldi-arms', from: 'DIrkHaVz8ML', in: 'haldi-sangeet', alt: 'Couple and two sisters throwing their hands up', focus: [0.5, 0.5] },
  { id: 'haldi-marigold', from: 'DVX1nesCMD9', in: 'haldi-sangeet portraits', alt: 'Woman in lilac in front of hanging marigolds', focus: [0.55, 0.45] },
  { id: 'haldi-dog', from: 'DVX1nesCMD9', in: 'haldi-sangeet', alt: 'Small dog wearing an embroidered sherwani', focus: [0.7, 0.55] },
  { id: 'sangeet-stage', from: 'DZjzYNPIBvY', in: 'haldi-sangeet', alt: 'Family performing on a red stage lit with neon arches', focus: [0.5, 0.5] },
  { id: 'sangeet-crowd', from: 'DZjzYNPIBvY', in: 'haldi-sangeet', alt: 'Friends cheering with their arms up at night', focus: [0.6, 0.4] },
  { id: 'sangeet-red', from: 'DaXJF70o7Wq', in: 'haldi-sangeet', alt: 'Couple in black holding hands in front of red-lit rocks', focus: [0.32, 0.35] },
  { id: 'sangeet-smile', from: 'DaXJF70o7Wq', in: 'haldi-sangeet', alt: 'Couple laughing, showing the henna on her hands', focus: [0.5, 0.45] },
  { id: 'birthday-cake', from: 'CnU4fIIBPXb', in: 'birthdays', alt: 'Young woman holding a birthday cake under pink and black balloons', focus: [0.55, 0.4] },
  { id: 'maternity-walk', from: 'DVQEOZoCCHS', in: 'maternity-baby', alt: 'Expectant mother holding roses on a park path', focus: [0.5, 0.4] },
  { id: 'maternity-together', from: 'DVQEOZoCCHS', in: 'maternity-baby', alt: 'Expectant couple with their eyes closed, close together', focus: [0.5, 0.3] },
  { id: 'maternity-stroll', from: 'DVQEOZoCCHS', in: 'maternity-baby', alt: 'Couple walking arm in arm through a garden', focus: [0.5, 0.45] },
  { id: 'maternity-look', from: 'DVQEOZoCCHS', in: 'maternity-baby', alt: 'Couple smiling at each other in golden grass', focus: [0.5, 0.45] },
  { id: 'maternity-rose', from: 'DVQEOZoCCHS', in: 'maternity-baby', alt: 'Man hiding a rose behind his back', focus: [0.6, 0.6] },
  { id: 'maternity-hands', from: 'DVQEOZoCCHS', in: 'maternity-baby', alt: 'Two pairs of hands around a bump', focus: [0.5, 0.6] },
  { id: 'baby-santa', from: 'Cm3FxlZJBk-', in: 'maternity-baby', alt: 'Baby in a red Santa suit among balloons', focus: [0.58, 0.72] },
]

// Built through the same image pipeline, but not part of the photograph galleries.
const display = hero.map((h) => ({ id: `hero-${h.word}`, in: '', alt: `Film of a ${h.word}`, focus: [0.5, 0.45] }))
const stills = films.map((f) => ({ id: `film-${f.id}`, in: '', alt: `Still from ${f.title}`, focus: f.focus || [0.5, 0.45] }))
const pages = albums.flatMap((a) => Array.from({ length: a.pages }, (_, i) => ({ id: `album-${a.id}-${i + 1}`, in: '', alt: `${a.title}, album page ${i + 1}`, focus: [0.5, 0.5] })))
export const photos = [...work, ...display, ...stills, ...pages]
