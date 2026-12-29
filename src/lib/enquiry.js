import { whatsappLink } from '../data/site.js'

export const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10) }
export const nice = (iso) => new Date(`${iso}T00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

// Instagram's and Facebook's own browsers block new windows, so there the page itself hands over to WhatsApp.
export function openWhatsApp(text) {
  if (/Instagram|FBAN|FBAV/.test(navigator.userAgent)) location.href = whatsappLink(text)
  else window.open(whatsappLink(text), '_blank', 'noopener')
}

// Whether this visit has already asked, or declined to. Kept for the visit only, in the visitor's own browser.
const KEY = 'vp-asked'
export const asked = () => { try { return !!sessionStorage.getItem(KEY) } catch { return false } }
export const setAsked = () => { try { sessionStorage.setItem(KEY, '1') } catch { /* private mode: it may simply ask again */ } }
