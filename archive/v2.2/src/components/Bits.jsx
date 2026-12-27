import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

// The four corners of a focus point: the site's recurring mark for "this is what we are looking at".
export const Corners = ({ className = '', style }) => (
  <span className={`corners ${className}`} style={style} aria-hidden="true"><i /><i /><i /><i /></span>
)

// The studio's logo, traced from its own film end card. A mask lets it take the colour of the text around it.
export const Logo = ({ full }) => (
  <span className="logo" role="img" aria-label="VP PIXEL’S" style={{ '--logo': `url("${import.meta.env.BASE_URL}assets/brand/vp-pixels-${full ? 'full' : 'mark'}.svg")` }} />
)

// The host serves /contact as /contact/, so compare paths without the last slash.
export const usePath = () => useLocation().pathname.replace(/(.)\/$/, '$1')
// False while the browser takes over the pre-built HTML, which knows nothing about ?query values; true after.
const never = () => () => {}
export const useHydrated = () => useSyncExternalStore(never, () => true, () => false)

const media = (q) => typeof window !== 'undefined' && matchMedia(q).matches
export const reducedMotion = () => media('(prefers-reduced-motion: reduce)')
export const saveData = () => typeof navigator !== 'undefined' && !!navigator.connection?.saveData
export const canHover = () => media('(hover: hover) and (pointer: fine)')

// Shutter: two blades close, the page changes, they open. Used only for stepping into a collection.
const ShutterContext = createContext(null)
export function ShutterProvider({ children }) {
  const navigate = useNavigate()
  const [phase, setPhase] = useState('')
  const timers = useRef([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const go = useCallback((to) => {
    if (reducedMotion()) return navigate(to)
    timers.current.forEach(clearTimeout)
    setPhase('closing')
    timers.current = [
      setTimeout(() => { navigate(to); setPhase('opening') }, 260),
      setTimeout(() => setPhase(''), 700),
    ]
  }, [navigate])
  return (
    <ShutterContext.Provider value={go}>
      {children}
      <div className={`shutter ${phase}`} aria-hidden="true"><i /><i /></div>
    </ShutterContext.Provider>
  )
}
export function ShutterLink({ to, onClick, ...rest }) {
  const go = useContext(ShutterContext)
  return <Link to={to} {...rest} onClick={(e) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault(); go(to)
  }} />
}
