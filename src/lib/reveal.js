import { useEffect } from 'react'

// Uncovers the children matched by `selector` as they are scrolled to, once each. The stylesheet decides how it looks.
// Nothing is hidden until this has run, so without JavaScript, or with reduced motion, everything is simply there.
export function useReveal(ref, selector) {
  useEffect(() => {
    if (!document.documentElement.classList.contains('motion') || !('IntersectionObserver' in window)) return
    const waiting = [...ref.current.querySelectorAll(selector)].filter((el) => el.getBoundingClientRect().top > innerHeight)
    const show = (el) => { el.classList.remove('is-waiting'); el.classList.add('is-shown') }
    const io = new IntersectionObserver((seen) => seen.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return
      io.unobserve(target)
      // Uncover a photograph, not an empty box: wait for it, but never longer than a moment.
      const img = target.querySelector('img')
      if (!img || img.complete) show(target)
      else Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 800))]).then(() => show(target))
      // The tall top margin counts everything already scrolled past as reached, so a fast flick leaves nothing covered.
    }), { rootMargin: '1000000px 0px -12% 0px' })
    waiting.forEach((el) => { el.classList.add('is-waiting'); io.observe(el) })
    return () => { io.disconnect(); waiting.forEach((el) => el.classList.remove('is-waiting', 'is-shown')) }
  }, [ref, selector])
}
