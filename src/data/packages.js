// The studio's packages and prices, as sent on 29 Dec 2026. Only the studio changes these: docs/TO-CONFIRM.md.
// service  the entry in collections.js it belongs to; its page shows this package and the enquiry form picks its occasion
// price    in rupees. Without one the package is quoted for.
export const packages = [
  { slug: 'wedding', service: 'weddings', name: 'Wedding', price: 40000, includes: ['2 days of photography and videography', '2 reels', '1 highlights film', '1 teaser'] },
  { slug: 'pre-wedding', service: 'pre-wedding', name: 'Pre-wedding', price: 35000, includes: ['10 “days to go” countdown photographs', '3 to 4 minute film', 'Highlights film', 'Teaser', '2 reels'] },
  { slug: 'engagement', service: 'engagements', name: 'Engagement', price: 20000, includes: ['Photography', 'Videography', '2 reels', 'Highlights film', 'All the raw files'] },
  // The studio gave only the price. What it includes is our suggestion and waits for their yes.
  { slug: 'baby-shower', service: 'maternity-baby', name: 'Baby shower', price: 15000, includes: ['Photography and videography of the function', 'Portraits of the parents-to-be and family', '1 reel', 'Highlights film'] },
  { slug: 'custom', name: 'Custom', text: 'Choose the events, the days and what you want made. For example:', includes: ['Several functions together, such as haldi, sangeet and wedding', 'More days, films or reels', 'A designed album', 'A shoot outside Ahmedabad', 'Birthdays, family functions and work for businesses'] },
]
export const rupees = (n) => `₹${n.toLocaleString('en-IN')}`
export const priceLabel = (p) => (p.price ? rupees(p.price) : 'We quote for your plan')
export const packageLink = (p) => `/contact?${p.service ? `for=${p.service}&` : ''}package=${p.slug}`
