import { Link } from 'react-router-dom'
import { CATEGORY_LABELS, t } from '../labels'
import type { Product } from '../types'
import BatteryBar from './BatteryBar'
import GradeBadge from './GradeBadge'
import { CartPlusIcon } from './icons'
import Money from './Money'

export default function ProductCard({ product }: { product: Product }) {
  const p = product
  return (
    <Link
      to={`/products/${p.id}`}
      className={p.sold_out ? 'panel product-card is-sold-out' : 'panel product-card'}
      data-testid="product-card"
      data-product-id={p.id}
    >
      <div className="product-card-photo">
        {p.image_url ? (
          <img src={p.image_url} alt={p.name} loading="lazy" />
        ) : (
          <span className="photo-placeholder">{t.noPhoto}</span>
        )}
        {p.sold_out && (
          <span className="sold-out-tag" data-testid="product-card-sold-out">
            {t.soldOut}
          </span>
        )}
      </div>
      <div className="product-card-body">
        <div className="product-card-meta">
          <GradeBadge grade={p.grade} testId="product-card-grade" />
          <span className="category-label">{CATEGORY_LABELS[p.category]}</span>
        </div>
        <h3 className="product-card-name" data-testid="product-card-name">
          {p.name}
        </h3>
        <BatteryBar value={p.battery} testId="product-card-battery" />
        <Money value={p.price} className="product-card-price" testId="product-card-price" />
        <span className={p.sold_out ? 'button card-buy is-disabled' : 'button button-primary card-buy'} data-testid="product-card-buy">
          {p.sold_out ? t.soldOut : (<><CartPlusIcon /> {t.addToCart}</>)}
        </span>
      </div>
    </Link>
  )
}
