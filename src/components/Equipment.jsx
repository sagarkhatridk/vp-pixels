import { equipment, lenses } from '../data/studio.js'
import { getPhoto } from '../lib/photos.js'
import Photo from './Photo.jsx'

// Equipment explained by what it does for the client, each lens shown through a picture taken with it.
export const Equipment = ({ brief }) => (
  <>
    <ol className="lenses" tabIndex={0} aria-label="Lenses">
      {lenses.map((l) => (
        <li key={l.length}>
          <figure><Photo photo={getPhoto(l.photo)} cover sizes="(min-width: 760px) 32vw, 42vw" /></figure>
          <div><p className="lens-size">{l.length}<small>mm</small></p><h3>{l.use}</h3><p>{l.text}</p><p className="taken">Taken with: {l.taken}</p></div>
        </li>
      ))}
    </ol>
    <dl className="facts kit">
      {equipment.filter((e) => !brief || e.kind === 'Cameras').map((e) => <div key={e.kind} className={e.items.length ? '' : 'is-later'}><dt>{e.kind}</dt><dd>{e.items.length ? e.items.join(', ') : e.later}{e.note && !brief && `. ${e.note}`}</dd></div>)}
    </dl>
  </>
)
export const equipmentNote = 'Read from the camera files of our own pictures, so it is what was actually in our hands.'
