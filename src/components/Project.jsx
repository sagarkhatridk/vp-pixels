import { Link } from 'react-router-dom'
import { albums } from '../data/albums.js'
import { getPhoto } from '../lib/photos.js'
import Photo from './Photo.jsx'

const words = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine']
const count = (n, one) => n && `${words[n]} ${one}${n > 1 ? 's' : ''}`
// What was made, worked out from what this site holds, so it can never claim more than it shows.
export const made = (p) => {
  const all = [count(p.films.length, 'film'), p.note && 'an announcement', albums.find((a) => a.id === p.album)?.made].filter(Boolean)
  const text = all.length ? all.join(', ').replace(/, ([^,]*)$/, ' and $1') : count(p.photos.length, 'photograph')
  return text[0].toUpperCase() + text.slice(1)
}

export const ProjectCard = ({ project: p, sizes, eager }) => {
  const photo = getPhoto(p.lead)
  return (
    <Link className="project-card" to={`/work/${p.slug}`}>
      <span className="project-view"><Photo photo={photo} alt="" cover sizes={sizes} eager={eager} /></span>
      <strong>{p.name}</strong>
      <span className="project-line">{p.line}</span>
      <span className="project-facts">{[p.kind, p.place].filter(Boolean).join(', ')}</span>
    </Link>
  )
}
