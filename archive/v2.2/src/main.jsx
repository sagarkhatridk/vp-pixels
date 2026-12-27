import { hydrateRoot, createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './styles/main.css'

const root = document.getElementById('root')
const base = import.meta.env.BASE_URL.replace(/\/$/, '')
const app = <BrowserRouter basename={base} useTransitions={false}><App /></BrowserRouter>
// Built pages arrive with their content already in the HTML; the dev server sends an empty root.
root.firstElementChild ? hydrateRoot(root, app) : createRoot(root).render(app)
