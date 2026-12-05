import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useProduct } from '../api'
import BatteryBar from '../components/BatteryBar'
import GradeBadge from '../components/GradeBadge'
import { CartPlusIcon } from '../components/icons'
import Money from '../components/Money'
import { useCart } from '../cart'
import { CATEGORY_LABELS, GRADE_LABELS, t } from '../labels'
import NotFound from './NotFound'

export default function Product() {
  const { id = '' } = useParams()
  const { data: product, isPending, isError, error } = useProduct(id)
  const { add } = useCart()
  const navigate = useNavigate()
  const [quantity, setQuantity] = useState(1)

  if (isPending) return <p className="muted">{t.loading}</p>
  if (isError) {
    if ((error as { status?: number })?.status === 404) return <NotFound />
    return <p className="error-text">{t.loadError}</p>
  }

  const max = product.stock
  const canBuy = !product.sold_out

  return (
    <article className="product-detail">
      <div className="panel product-detail-photo">
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} />
        ) : (
          <span className="photo-placeholder">{t.noPhoto}</span>
        )}
        {product.sold_out && <span className="sold-out-tag">{t.soldOut}</span>}
      </div>

      <div className="product-detail-info">
        <div className="product-card-meta">
          <GradeBadge grade={product.grade} testId="product-detail-grade" />
          <span className="category-label">{CATEGORY_LABELS[product.category]}</span>
        </div>
        <h1 data-testid="product-detail-name">{product.name}</h1>
        <Money value={product.price} className="product-detail-price" testId="product-detail-price" />

        <BatteryBar value={product.battery} testId="product-detail-battery" />

        <p className="grade-meaning">
          {t.gradeMeaning}: <strong>{product.grade} · {GRADE_LABELS[product.grade]}</strong>
        </p>

        <p className="stock-line" data-testid="product-detail-stock">
          {t.stock}: <strong>{product.sold_out ? t.soldOut : t.inStock(product.stock)}</strong>
        </p>

        {product.description && <p className="product-description">{product.description}</p>}

        {canBuy ? (
          <div className="buy-row">
            <label className="field">
              <span>{t.quantity}</span>
              <input
                type="number"
                min={1}
                max={max}
                value={quantity}
                onChange={(e) =>
                  setQuantity(Math.max(1, Math.min(max, Number(e.target.value) || 1)))
                }
                data-testid="product-detail-quantity"
              />
            </label>
            <button
              type="button"
              className="button button-primary"
              data-testid="product-detail-add"
              onClick={() => {
                add(product.id, quantity)
                navigate('/cart')
              }}
            >
              <CartPlusIcon /> {t.addToCart}
            </button>
          </div>
        ) : (
          <p className="error-text">{t.soldOut}</p>
        )}

        <Link to="/" className="back-link">
          ← {t.backToStore}
        </Link>
      </div>
    </article>
  )
}
