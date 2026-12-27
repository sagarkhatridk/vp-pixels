import { Link } from 'react-router-dom'
import { getPhoto } from '../lib/photos.js'
import Photo from './Photo.jsx'

const count = (n, one) => n && (n > 1 ? `${['', '', 'Two', 'Three', 'Four'][n]} ${one}s` : `One ${one}`)
// What was made, worked out from what this site holds, so it can never claim more than it shows.
export const made = (p) => [count(p.films.length, 'film'), p.album && (p.films.length ? 'an album design' : 'Album design')].filter(Boolean).join(' and ')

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
