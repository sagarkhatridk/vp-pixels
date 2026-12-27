// Business facts. Each was checked on @vp_pixels on 26 Dec 2026; see docs/DISCOVERY.md for the evidence.
export const site = {
  name: 'VP PIXEL’S',
  city: 'Ahmedabad',
  phone: '+917046344161',
  phoneLabel: '+91 70463 44161',
  whatsapp: '917046344161',
  instagram: 'https://www.instagram.com/vp_pixels/',
  instagramHandle: '@vp_pixels',
  // Full address of the live site, no trailing slash. Needed for share images and canonical links.
  url: 'https://vp-pixels.actoelevate.com', // our usual demo address; change it if the studio gets its own
  // Keep true until the studio approves the site.
  noindex: true,
}

export const whatsappLink = (text) => `https://wa.me/${site.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`
// The message a WhatsApp button starts with. Give it a service and it names that service.
export const enquiryText = (c) => `Hello VP PIXEL’S, I would like to ask about ${c ? c.enquiry.toLowerCase() : 'a photography'} ${c ? 'coverage' : 'booking'}.
Date: 
Place: `
