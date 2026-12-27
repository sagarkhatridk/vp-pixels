import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import { FilmProvider } from './components/Film.jsx'
import Home from './pages/Home.jsx'
import { Service, Services } from './pages/Services.jsx'
import { Project, Work } from './pages/Work.jsx'
import { Approach, Contact, NotFound } from './pages/Pages.jsx'

export default function App() {
  return (
    <FilmProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:slug" element={<Service />} />
          <Route path="/approach" element={<Approach />} />
          <Route path="/work" element={<Work />} />
          <Route path="/work/:slug" element={<Project />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>
    </FilmProvider>
  )
}
