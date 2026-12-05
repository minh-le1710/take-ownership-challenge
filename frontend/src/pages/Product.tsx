import { useEffect, useState, type SVGProps } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useProduct, useProducts } from '../api'
import BatteryBar from '../components/BatteryBar'
import GradeBadge from '../components/GradeBadge'
import { CartPlusIcon } from '../components/icons'
import Money from '../components/Money'
import ProductCard from '../components/ProductCard'
import { useCart } from '../cart'
import { CATEGORY_LABELS, GRADE_LABELS, t } from '../labels'
import { formatVnd } from '../money'
import type { CategoryCode, GradeCode, Product as ProductType } from '../types'
import './Product.css'

// Shipping rule shown to the customer (the backend quote is the source of truth in the cart).
const FREE_SHIPPING_FROM = 500_000
const SHIPPING_FEE = 30_000

const GRADE_MEANINGS: Record<GradeCode, string> = {
  A: 'Gần như không có dấu vết sử dụng, màn hình không trầy.',
  B: 'Có vài vết xước nhỏ khi nhìn gần, không ảnh hưởng sử dụng.',
  C: 'Vết trầy, cấn thấy rõ trên vỏ; máy vẫn hoạt động bình thường.',
  Parts: 'Bán để lấy linh kiện, không bảo hành hoạt động.',
}

/* Small local stroke icons (currentColor, decorative). */
function svgBase(props: SVGProps<SVGSVGElement>) {
  return {
    width: 16,
    height: 16,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    focusable: false,
    ...props,
  }
}

function LockIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase(props)}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  )
}

function TruckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase(props)}>
      <path d="M3 7h11v9H3z" />
      <path d="M14 10h4l3 3v3h-7" />
      <circle cx="7" cy="18" r="1.8" />
      <circle cx="17" cy="18" r="1.8" />
    </svg>
  )
}

function BoltIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase(props)}>
      <path d="M13 3 5 14h6l-1 7 8-11h-6l1-7z" />
    </svg>
  )
}

function ChevronDownIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase(props)}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

function categoryHref(code: CategoryCode): string {
  return `/?category=${code}`
}

function shippingNote(price: number): string {
  return price >= FREE_SHIPPING_FROM
    ? 'Đã gồm VAT. Miễn phí giao hàng.'
    : `Phí giao ${formatVnd(SHIPPING_FEE)} cho đơn dưới ${formatVnd(FREE_SHIPPING_FROM)}`
}

export default function Product() {
  const { id = '' } = useParams()
  const { data: product, isPending, isError, error, refetch } = useProduct(id)
  const { add } = useCart()
  const navigate = useNavigate()
  const [quantity, setQuantity] = useState(1)
  const [quantityFor, setQuantityFor] = useState(id)

  // Moving to another product (e.g. from "similar products") starts again at quantity 1.
  if (quantityFor !== id) {
    setQuantityFor(id)
    setQuantity(1)
  }

  useEffect(() => {
    window.scrollTo?.(0, 0)
  }, [id])

  if (isPending) return <ProductSkeleton />
  if (isError) {
    if ((error as { status?: number })?.status === 404) {
      return (
        <div className="container pdp-state">
          <section className="card pdp-state-card">
            <h1>Không tìm thấy sản phẩm</h1>
            <p className="muted">Sản phẩm có thể đã được gỡ khỏi cửa hàng hoặc đường dẫn không đúng.</p>
            <Link to="/" className="btn btn-yellow">
              {t.backToStore}
            </Link>
          </section>
        </div>
      )
    }
    return (
      <div className="container pdp-state">
        <section className="card pdp-state-card" role="alert">
          <h1>Có lỗi xảy ra</h1>
          <p className="error-text">{t.loadError}</p>
          <div className="pdp-state-actions">
            <button type="button" className="btn btn-yellow" onClick={() => void refetch()}>
              Thử lại
            </button>
            <Link to="/" className="btn btn-grey">
              {t.backToStore}
            </Link>
          </div>
        </section>
      </div>
    )
  }

  const max = product.stock
  const canBuy = !product.sold_out
  const categoryLabel = CATEGORY_LABELS[product.category]
  const isParts = product.grade === 'Parts'
  const isAccessory = product.category === 'phu-kien'
  const freeShipping = product.price >= FREE_SHIPPING_FROM
  const lowStock = canBuy && product.stock <= 5

  const addToCart = (then: '/cart' | '/checkout') => {
    add(product.id, quantity)
    navigate(then)
  }

  return (
    <div className="pdp">
      <section className="pdp-top">
        <div className="container pdp-top-inner">
          <nav aria-label="Đường dẫn" className="pdp-breadcrumb">
            <Link to="/">Trang chủ</Link>
            <span aria-hidden="true">›</span>
            <Link to={categoryHref(product.category)}>{categoryLabel}</Link>
            <span aria-hidden="true">›</span>
            <span aria-current="page" className="pdp-breadcrumb-current">
              {product.name}
            </span>
          </nav>

          <div className="pdp-grid">
            {/* LEFT: gallery */}
            <div className="pdp-gallery">
              {product.image_url && (
                <div className="pdp-thumbs" aria-hidden="true">
                  <div className="pdp-thumb is-active">
                    <img src={product.image_url} alt="" />
                  </div>
                </div>
              )}
              <div className={product.sold_out ? 'pdp-photo is-sold-out' : 'pdp-photo'}>
                {product.image_url ? (
                  <img src={product.image_url} alt={product.name} />
                ) : (
                  <span className="pdp-photo-placeholder">{t.noPhoto}</span>
                )}
                {product.sold_out && <span className="pdp-sold-out-tag">{t.soldOut}</span>}
              </div>
            </div>

            {/* CENTER: info */}
            <div className="pdp-info">
              <Link to={categoryHref(product.category)} className="pdp-category-link">
                Danh mục: {categoryLabel}
              </Link>
              <h1 className="pdp-title" data-testid="product-detail-name">
                {product.name}
              </h1>

              <div className="pdp-condition">
                <div className="pdp-grade">
                  <GradeBadge grade={product.grade} testId="product-detail-grade" />
                  <span className="pdp-grade-text">
                    <strong>{GRADE_LABELS[product.grade]}</strong>
                    <span className="muted">{GRADE_MEANINGS[product.grade]}</span>
                  </span>
                </div>
                <div className="pdp-battery">
                  <BatteryBar value={product.battery} testId="product-detail-battery" />
                  {product.battery !== null && (
                    <span className="pdp-caption muted">Dung lượng pin so với máy mới</span>
                  )}
                </div>
              </div>

              <hr className="pdp-rule" />

              <div className="pdp-price-block">
                <Money value={product.price} className="pdp-price" testId="product-detail-price" />
                <p className="pdp-caption muted">{shippingNote(product.price)}</p>
              </div>

              <hr className="pdp-rule" />

              {product.description && (
                <>
                  <h2 className="pdp-h2">{t.description}</h2>
                  <p className="pdp-description">{product.description}</p>
                </>
              )}

              <h2 className="pdp-h2">Về sản phẩm này</h2>
              <ul className="pdp-bullets">
                <li>Đã qua kiểm định 30 điểm về ngoại hình, chức năng và kết nối trước khi lên kệ.</li>
                {isParts ? (
                  <li>Bán để lấy linh kiện, không bảo hành hoạt động.</li>
                ) : (
                  <li>Bảo hành 12 tháng tại Take Ownership cho lỗi phần cứng.</li>
                )}
                <li>Đổi trả trong 7 ngày nếu sản phẩm không đúng mô tả hạng và tình trạng.</li>
                {!isAccessory && <li>Đã xóa toàn bộ dữ liệu của chủ cũ, sẵn sàng cho tài khoản của bạn.</li>}
                {product.battery !== null && (
                  <li>Pin còn {product.battery}% dung lượng so với máy mới, ghi rõ trước khi bán.</li>
                )}
              </ul>
            </div>

            {/* RIGHT: buy box */}
            <aside className="pdp-buybox" aria-label="Mua hàng">
              <Money value={product.price} className="pdp-buybox-price" />
              <p className="pdp-delivery">
                <TruckIcon />
                {freeShipping ? (
                  <span>
                    <strong className="pdp-free">Miễn phí giao hàng</strong> toàn quốc
                  </span>
                ) : (
                  <span>{shippingNote(product.price)}</span>
                )}
              </p>

              <div className="pdp-stock">
                {canBuy ? (
                  <p className="pdp-stock-status stock-ok">Còn hàng</p>
                ) : (
                  <p className="pdp-stock-status stock-out">{t.soldOut}</p>
                )}
                <p
                  className={
                    canBuy ? (lowStock ? 'pdp-stock-count stock-low' : 'pdp-stock-count') : 'pdp-stock-count stock-out'
                  }
                  data-testid="product-detail-stock"
                >
                  {canBuy
                    ? lowStock
                      ? `Chỉ còn ${product.stock} sản phẩm`
                      : `Còn ${product.stock} sản phẩm`
                    : 'Sản phẩm này tạm thời đã bán hết.'}
                </p>
              </div>

              {canBuy ? (
                <>
                  <div className="pdp-qty">
                    <label htmlFor="pdp-qty-input">{t.quantity}:</label>
                    <input
                      id="pdp-qty-input"
                      className="input pdp-qty-input num"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={max}
                      value={quantity}
                      onChange={(e) =>
                        setQuantity(Math.max(1, Math.min(max, Number(e.target.value) || 1)))
                      }
                      data-testid="product-detail-quantity"
                    />
                    <span className="pdp-qty-max muted">tối đa {max}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-yellow btn-block"
                    data-testid="product-detail-add"
                    onClick={() => addToCart('/cart')}
                  >
                    <CartPlusIcon /> Thêm vào giỏ hàng
                  </button>
                  <button type="button" className="btn btn-coral btn-block" onClick={() => addToCart('/checkout')}>
                    <BoltIcon /> Mua ngay
                  </button>
                </>
              ) : (
                <button type="button" className="btn btn-block" disabled>
                  {t.soldOut}
                </button>
              )}

              <table className="pdp-facts">
                <tbody>
                  <tr>
                    <th scope="row">Bán bởi</th>
                    <td>Take Ownership</td>
                  </tr>
                  <tr>
                    <th scope="row">Giao bởi</th>
                    <td>Take Ownership</td>
                  </tr>
                  <tr>
                    <th scope="row">Trả hàng</th>
                    <td>Đổi trả trong 7 ngày</td>
                  </tr>
                  <tr>
                    <th scope="row">Thanh toán</th>
                    <td>Khi nhận hàng</td>
                  </tr>
                </tbody>
              </table>

              <p className="pdp-secure">
                <LockIcon /> Giao dịch an toàn
              </p>
            </aside>
          </div>
        </div>
      </section>

      <div className="container pdp-below">
        <SimilarProducts product={product} />

        <section className="card pdp-section" aria-labelledby="pdp-faq-title">
          <h2 id="pdp-faq-title" className="pdp-section-title">
            Câu hỏi thường gặp
          </h2>
          <div className="pdp-faq">
            <details className="pdp-faq-item" open>
              <summary>
                Hạng A, B, C và Linh kiện khác nhau thế nào?
                <ChevronDownIcon className="pdp-faq-chevron" width={18} height={18} />
              </summary>
              <p>
                Hạng A (Như mới) gần như không có dấu vết sử dụng. Hạng B (Trầy nhẹ) có vài vết xước nhỏ khi nhìn
                gần. Hạng C (Trầy rõ) có vết trầy, cấn thấy rõ nhưng vẫn hoạt động bình thường. Hạng Linh kiện bán
                để lấy linh kiện và không bảo hành hoạt động. Mọi sản phẩm đều qua kiểm định 30 điểm trước khi bán.
              </p>
            </details>
            <details className="pdp-faq-item">
              <summary>
                Phần trăm pin có nghĩa là gì?
                <ChevronDownIcon className="pdp-faq-chevron" width={18} height={18} />
              </summary>
              <p>
                Đây là dung lượng pin còn lại so với khi máy mới. Từ 80% trở lên được xem là tốt, từ 60% đến 79% là
                khá, dưới 60% thì thời gian dùng mỗi lần sạc ngắn hơn rõ rệt. Phụ kiện không dùng pin sẽ ghi
                &ldquo;{t.noBattery}&rdquo;.
              </p>
            </details>
            <details className="pdp-faq-item">
              <summary>
                Bảo hành 12 tháng gồm những gì?
                <ChevronDownIcon className="pdp-faq-chevron" width={18} height={18} />
              </summary>
              <p>
                Take Ownership bảo hành lỗi phần cứng phát sinh khi sử dụng bình thường trong 12 tháng kể từ ngày
                nhận hàng. Bảo hành không áp dụng cho rơi vỡ, vào nước và sản phẩm hạng Linh kiện. Ngoài ra bạn có
                thể đổi trả trong 7 ngày nếu sản phẩm không đúng mô tả.
              </p>
            </details>
          </div>
        </section>
      </div>
    </div>
  )
}

// Same category, without the product being viewed, at most 4. Rendered only once the product is known.
function SimilarProducts({ product }: { product: ProductType }) {
  const { data } = useProducts({ category: product.category })
  const items = (data ?? []).filter((p) => p.id !== product.id).slice(0, 4)
  if (items.length === 0) return null
  return (
    <section className="card pdp-section" aria-labelledby="pdp-similar-title">
      <div className="pdp-section-head">
        <h2 id="pdp-similar-title" className="pdp-section-title">
          Sản phẩm tương tự
        </h2>
        <Link to={categoryHref(product.category)} className="link">
          Xem tất cả {CATEGORY_LABELS[product.category].toLowerCase()}
        </Link>
      </div>
      <div className="pdp-similar-grid">
        {items.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  )
}

function ProductSkeleton() {
  return (
    <div className="pdp" aria-busy="true">
      <section className="pdp-top">
        <div className="container pdp-top-inner">
          <p className="pdp-loading muted" role="status">
            {t.loading}
          </p>
          <div className="pdp-grid" aria-hidden="true">
            <div className="pdp-skel pdp-skel-photo" />
            <div className="pdp-skel-lines">
              <div className="pdp-skel pdp-skel-line pdp-skel-w80" />
              <div className="pdp-skel pdp-skel-line pdp-skel-w60" />
              <div className="pdp-skel pdp-skel-line pdp-skel-w40" />
              <div className="pdp-skel pdp-skel-block" />
            </div>
            <div className="pdp-skel pdp-skel-box" />
          </div>
        </div>
      </section>
    </div>
  )
}
