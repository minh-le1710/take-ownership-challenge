import { Link } from 'react-router-dom'
import { t } from '../labels'

export default function NotFound() {
  return (
    <section className="panel empty-state">
      <h1>{t.notFoundTitle}</h1>
      <Link to="/" className="button button-primary">
        {t.backToStore}
      </Link>
    </section>
  )
}
