import { Link } from 'react-router-dom'
import { packageLink, packages, priceLabel } from '../data/packages.js'

// The full price list, or with `service` only that service's package and the custom one.
export default function Packages({ service }) {
  const list = service ? packages.filter((p) => p.service === service || !p.price) : packages
  return (
    <ul className="packages">{list.map((p) => (
      <li key={p.slug}>
        <div><h3>{p.name}</h3><p className="price">{priceLabel(p)}</p></div>
        <div>{p.text && <p>{p.text}</p>}<ul>{p.includes.map((x) => <li key={x}>{x}</li>)}</ul></div>
        <Link className="text-link" to={packageLink(p)} aria-label={`Enquire about the ${p.name.toLowerCase()} package`}>Enquire</Link>
      </li>
    ))}</ul>
  )
}
