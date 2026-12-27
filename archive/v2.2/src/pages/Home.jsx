import { Link } from 'react-router-dom'
import CameraHero from '../components/CameraHero.jsx'
import Selected from '../components/Selected.jsx'
import FilmReel from '../components/FilmReel.jsx'
import Viewfinder from '../components/Viewfinder.jsx'
import Wall from '../components/Wall.jsx'
import Albums from '../components/Albums.jsx'
import StartToFinish from '../components/StartToFinish.jsx'

// Light and dark sections take turns, so every full-screen moment has a quiet one on each side of it.
export default function Home() {
  return (
    <>
      <CameraHero />
      <Selected />
      <FilmReel />
      <Albums />
      <Viewfinder />
      <StartToFinish />
      <section aria-labelledby="wall-title">
        <Wall>
          <div className="wall-label"><h2 id="wall-title">Pull the wall around</h2><Link className="button" to="/portfolio">Open the portfolio</Link></div>
        </Wall>
      </section>
    </>
  )
}
