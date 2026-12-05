import { useState } from 'react'
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom'
import { useCart } from '../cart'
import { CATEGORY_CODES, CATEGORY_LABELS, t } from '../labels'
import { CartIcon, SearchIcon, UserIcon } from './icons'
import Logo from './Logo'

export default function Header() {
  const { count } = useCart()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [term, setTerm] = useState(params.get('q') ?? '')
  const activeCategory = params.get('category') ?? ''

  function search(e: React.FormEvent) {
    e.preventDefault()
    const next = new URLSearchParams()
    if (term.trim()) next.set('q', term.trim())
    navigate(next.toString() ? `/?${next.toString()}` : '/')
  }

  function categoryHref(code: string): string {
    return `/?category=${code}`
  }

  return (
    <header className="site-header">
      <div className="header-top">
        <Link to="/" className="brand" data-testid="header-brand-link" aria-label="Take Ownership">
          <Logo />
        </Link>

        <form className="header-search" onSubmit={search} role="search">
          <SearchIcon className="header-search-icon" />
          <input
            type="search"
            value={term}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchLabel}
            onChange={(e) => setTerm(e.target.value)}
            data-testid="header-search-input"
          />
          <button type="submit" className="header-search-button">
            {t.searchLabel}
          </button>
        </form>

        <div className="header-actions">
          <NavLink to="/admin" className="header-admin" data-testid="header-admin-link">
            <UserIcon />
            <span>{t.admin}</span>
          </NavLink>
          <NavLink to="/cart" className="cart-link" data-testid="header-cart-link">
            <CartIcon />
            <span className="cart-link-label">{t.cart}</span>
            <span className="cart-count num" data-testid="header-cart-count">
              {count}
            </span>
          </NavLink>
        </div>
      </div>

      <nav className="header-categories" aria-label={t.categoryLabel}>
        <Link to="/" className={activeCategory === '' ? 'cat-link is-active' : 'cat-link'} data-testid="header-cat-all">
          {t.allCategories}
        </Link>
        {CATEGORY_CODES.map((code) => (
          <Link
            key={code}
            to={categoryHref(code)}
            className={activeCategory === code ? 'cat-link is-active' : 'cat-link'}
            data-testid="header-cat-link"
            data-category={code}
          >
            {CATEGORY_LABELS[code]}
          </Link>
        ))}
      </nav>
    </header>
  )
}
