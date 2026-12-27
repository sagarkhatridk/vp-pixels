import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import { ShutterProvider } from './components/Bits.jsx'
import { FilmProvider } from './components/Film.jsx'
import Home from './pages/Home.jsx'
import { Collection, Contact, Films, NotFound, Portfolio, Services, Studio } from './pages/Pages.jsx'

export default function App() {
  return (
    <ShutterProvider><FilmProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/films" element={<Films />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/collections/:slug" element={<Collection />} />
          <Route path="/services" element={<Services />} />
          <Route path="/studio" element={<Studio />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </FilmProvider></ShutterProvider>
  )
}
