import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from './App.jsx'
import { allRoutes, metaFor } from './lib/meta.js'

const base = import.meta.env.BASE_URL.replace(/\/$/, '')
export const render = (path) => renderToString(<StaticRouter basename={base} location={base + path}><App /></StaticRouter>)
export { allRoutes, metaFor }
