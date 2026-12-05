import type { SVGProps } from 'react'
import { Link } from 'react-router-dom'
import { CATEGORY_LABELS, t } from '../labels'
import type { Product } from '../types'
import BatteryBar from './BatteryBar'
import GradeBadge from './GradeBadge'
import Money from './Money'

// Free delivery applies from this order value (store policy shown in the header strip).
const FREE_SHIPPING_FROM = 500000

function TruckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="M3 6h11v10H3z" />
      <path d="M14 9h4l3 3v4h-7" />
      <circle cx="7" cy="17.5" r="1.5" />
      <circle cx="17" cy="17.5" r="1.5" />
    </svg>
  )
}

function PhotoIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.6" />
      <path d="m21 16-5-5-8 8" />
    </svg>
  )
}

// Search-result style card. It is a link to the product page; the "button" is a
// styled span so the whole card stays one link (no cart access needed here).
export default function ProductCard({ product }: { product: Product }) {
  const p = product
  return (
    <Link
      to={`/products/${p.id}`}
      className={p.sold_out ? 'product-card is-sold-out' : 'product-card'}
      data-testid="product-card"
      data-product-id={p.id}
    >
      <div className="product-card-photo">
        {p.image_url ? (
          <img src={p.image_url} alt={p.name} loading="lazy" />
        ) : (
          <span className="product-card-placeholder">
            <PhotoIcon />
            <span>{t.noPhoto}</span>
          </span>
        )}
        {p.sold_out && (
          <span className="product-card-sold-out-tag" data-testid="product-card-sold-out">
            {t.soldOut}
          </span>
        )}
      </div>
      <div className="product-card-body">
        <span className="product-card-kicker">
          {p.grade === 'Parts' ? 'Tân trang · Bán lấy linh kiện' : 'Tân trang'}
        </span>
        <h3 className="product-card-name" data-testid="product-card-name">
          {p.name}
        </h3>
        <div className="product-card-meta">
          <GradeBadge grade={p.grade} testId="product-card-grade" />
          <span className="product-card-category">{CATEGORY_LABELS[p.category]}</span>
        </div>
        <BatteryBar value={p.battery} testId="product-card-battery" />
        <Money value={p.price} className="product-card-price" testId="product-card-price" />
        {p.price >= FREE_SHIPPING_FROM && (
          <div className="product-card-ship">
            <TruckIcon />
            Miễn phí giao hàng
          </div>
        )}
        <span
          className={
            p.sold_out
              ? 'btn btn-block product-card-buy is-disabled'
              : 'btn btn-yellow btn-block product-card-buy'
          }
          data-testid="product-card-buy"
        >
          {p.sold_out ? 'Tạm hết hàng' : t.addToCart}
        </span>
      </div>
    </Link>
  )
}
