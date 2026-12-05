import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import type { MouseEvent, SVGProps } from 'react'
import { useMeta, useProducts } from '../api'
import GradeBadge from '../components/GradeBadge'
import Money from '../components/Money'
import ProductCard from '../components/ProductCard'
import { SearchIcon } from '../components/icons'
import { CATEGORY_CODES, CATEGORY_LABELS, GRADE_CODES, GRADE_LABELS, t } from '../labels'
import type { CategoryCode, GradeCode, Product, ProductFilters } from '../types'
import './Home.css'

function pick<T extends string>(value: string | null, allowed: readonly T[]): T | undefined {
  return allowed.includes(value as T) ? (value as T) : undefined
}

// One-line meaning of each condition grade (static store policy copy).
const GRADE_MEANING: Record<GradeCode, string> = {
  A: 'Gần như không trầy. Bảo hành 12 tháng.',
  B: 'Trầy nhẹ, không ảnh hưởng khi dùng.',
  C: 'Trầy rõ ở vỏ, giá tốt nhất.',
  Parts: 'Bán để lấy linh kiện, không bảo hành hoạt động.',
}

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
}

function jumpTo(id: string) {
  return (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    scrollToId(id)
  }
}

const svgBase = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  focusable: false,
}

function ClipboardCheckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase} {...props}>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4h6v3H9z" />
      <path d="m9 13 2 2 4-4" />
    </svg>
  )
}

function ShieldCheckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase} {...props}>
      <path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}

function ReturnIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase} {...props}>
      <path d="M9 14 4 9l5-5" />
      <path d="M4 9h11a5 5 0 0 1 0 10h-3" />
    </svg>
  )
}

function TruckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase} {...props}>
      <path d="M3 6h11v10H3z" />
      <path d="M14 9h4l3 3v4h-7" />
      <circle cx="7" cy="18" r="1.8" />
      <circle cx="17" cy="18" r="1.8" />
    </svg>
  )
}

function ArrowRightIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase} {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

function CloseIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...svgBase} width={14} height={14} strokeWidth={2} {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  )
}

const COMMITMENTS = [
  { icon: ClipboardCheckIcon, title: 'Kiểm định 30 điểm', text: 'Pin, màn hình, cổng sạc, camera, bàn phím.' },
  { icon: ShieldCheckIcon, title: 'Bảo hành 12 tháng', text: 'Áp dụng cho hạng A, B và C.' },
  { icon: ReturnIcon, title: 'Đổi trả 7 ngày', text: 'Nếu máy không đúng hạng hoặc mô tả.' },
  { icon: TruckIcon, title: 'Miễn phí giao từ 500.000 ₫', text: 'Đơn dưới mức này phí giao 30.000 ₫.' },
]

function TilePhoto({ product }: { product: Product }) {
  return product.image_url ? (
    <img src={product.image_url} alt={product.name} loading="lazy" />
  ) : (
    <span className="home-tile-nophoto">{t.noPhoto}</span>
  )
}

export default function Home() {
  const [params, setParams] = useSearchParams()
  const filters: ProductFilters = {
    q: params.get('q') ?? '',
    category: pick<CategoryCode>(params.get('category'), CATEGORY_CODES),
    grade: pick<GradeCode>(params.get('grade'), GRADE_CODES),
  }
  const meta = useMeta()
  const products = useProducts(filters)
  // Unfiltered list for the showcase sections (hero, category cards) so filters never empty them.
  const showcase = useProducts({})
  const all = showcase.data ?? []

  // Hold the last loaded list so the grid never blanks out while a filter change refetches.
  const lastList = useRef<Product[] | null>(null)
  if (products.data) lastList.current = products.data
  const shown = products.data ?? lastList.current

  const categories = meta.data?.categories.map((c) => c.slug) ?? CATEGORY_CODES
  const grades = meta.data?.grades.map((g) => g.code) ?? GRADE_CODES

  function update(key: string, value: string) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )
  }

  function clearAll() {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete('q')
        next.delete('category')
        next.delete('grade')
        return next
      },
      { replace: true },
    )
  }

  function searchWith(key: 'category' | 'grade', value: string) {
    const next = new URLSearchParams(params)
    next.set(key, value)
    return `?${next.toString()}`
  }

  const hasFilters = Boolean(filters.q?.trim() || filters.category || filters.grade)
  // Browsing a category or grade (from the header, a card or the grade table) shows the results
  // straight away, like a search results page; the hero and category cards are for the landing view.
  const browsing = hasFilters

  const location = useLocation()
  const firstRender = useRef(true)
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    if (typeof window.scrollTo === 'function' && !navigator.userAgent.includes('jsdom')) window.scrollTo({ top: 0 })
  }, [filters.category, filters.grade, browsing])

  // Hash links from the header or footer (e.g. /#home-grades) scroll to their section.
  useEffect(() => {
    if (!location.hash) return
    const id = location.hash.slice(1)
    const timer = window.setTimeout(() => scrollToId(id), 50)
    return () => window.clearTimeout(timer)
  }, [location.hash, location.key])

  const crumbLabel = [
    filters.category ? CATEGORY_LABELS[filters.category] : null,
    filters.grade ? `${t.grade} ${filters.grade} · ${GRADE_LABELS[filters.grade]}` : null,
    filters.q?.trim() ? `“${filters.q.trim()}”` : null,
  ]
    .filter(Boolean)
    .join(' · ')

  // Hero: one laptop and one phone with photos, falling back to any two products with photos.
  const withPhoto = all.filter((p) => p.image_url)
  const heroMain = withPhoto.find((p) => p.category === 'laptop') ?? withPhoto[0]
  const heroSide =
    withPhoto.find((p) => p.category === 'dien-thoai' && p !== heroMain) ?? withPhoto.find((p) => p !== heroMain)

  return (
    <div className={browsing ? 'home-page is-browsing' : 'home-page'}>
      {!browsing && (
      <section className="home-hero" aria-label="Banner">
        <div className="container home-hero-inner">
          <div className="home-hero-copy">
            <span className="home-hero-eyebrow">Đồ tân trang đã kiểm định</span>
            <h1 className="home-hero-title">Laptop, điện thoại đã kiểm định, rõ hạng, rõ pin</h1>
            <p className="home-hero-tagline">Mua lại, dùng tiếp, bớt rác điện tử.</p>
            <div className="home-hero-actions">
              <a href="#home-results" className="btn btn-yellow home-hero-cta" onClick={jumpTo('home-results')}>
                Mua ngay
              </a>
              <a href="#home-grades" className="home-hero-link" onClick={jumpTo('home-grades')}>
                Xem bảng hạng tình trạng
              </a>
            </div>
          </div>

          <div className="home-hero-visual">
            {heroMain ? (
              <Link to={`/products/${heroMain.id}`} className="home-hero-tile home-hero-tile-main">
                <img src={heroMain.image_url ?? undefined} alt={heroMain.name} />
                <span className="home-hero-tile-badge">
                  <GradeBadge grade={heroMain.grade} />
                </span>
              </Link>
            ) : (
              <span className="home-hero-tile home-hero-tile-main is-empty" />
            )}
            {heroSide ? (
              <>
                <Link to={`/products/${heroSide.id}`} className="home-hero-tile home-hero-tile-side">
                  <img src={heroSide.image_url ?? undefined} alt={heroSide.name} />
                </Link>
                <div className="home-hero-chip">
                  <span className="home-hero-chip-name">
                    {heroSide.name} · {t.grade} {heroSide.grade}
                  </span>
                  <span className="home-hero-chip-row">
                    <Money value={heroSide.price} className="home-hero-chip-price" />
                    {heroSide.battery !== null && (
                      <span className="home-hero-chip-battery">
                        <span className="home-hero-chip-track">
                          <span style={{ width: `${heroSide.battery}%` }} />
                        </span>
                        <span className="num">{heroSide.battery}%</span>
                      </span>
                    )}
                  </span>
                </div>
              </>
            ) : (
              <span className="home-hero-tile home-hero-tile-side is-empty" />
            )}
          </div>
        </div>
      </section>
      )}

      <div className="container home-overlap">
        {browsing ? (
          <nav className="home-crumbs" aria-label="Đường dẫn">
            <Link to="/" className="link">Trang chủ</Link>
            <span aria-hidden="true">›</span>
            <span className="home-crumbs-current">{crumbLabel}</span>
          </nav>
        ) : (
        <section className="home-cats" aria-label="Danh mục nổi bật">
          {CATEGORY_CODES.map((code) => {
            const inCat = all.filter((p) => p.category === code)
            const label = CATEGORY_LABELS[code]
            const to = searchWith('category', code)
            return (
              <div className="home-cat-card" key={code}>
                <div className="home-cat-head">
                  <h2>{label}</h2>
                  {showcase.data && <span className="muted">{inCat.length} sản phẩm</span>}
                </div>
                <div className="home-cat-grid">
                  {inCat.slice(0, 3).map((p) => (
                    <Link key={p.id} to={`/products/${p.id}`} className="home-tile">
                      <span className="home-tile-photo">
                        <TilePhoto product={p} />
                      </span>
                      <span className="home-tile-name">{p.name}</span>
                    </Link>
                  ))}
                  {showcase.isPending &&
                    [0, 1, 2].map((i) => (
                      <span key={i} className="home-tile" aria-hidden="true">
                        <span className="home-tile-photo is-empty" />
                      </span>
                    ))}
                  <Link to={to} className="home-tile">
                    <span className="home-tile-photo home-tile-all">
                      <ArrowRightIcon />
                      <span>Tất cả {label.toLowerCase()}</span>
                    </span>
                  </Link>
                </div>
                <Link to={to} className="link home-cat-more">
                  Xem thêm
                </Link>
              </div>
            )
          })}
        </section>
        )}

        <section id="home-results" className="home-results" aria-label="Sản phẩm">
          <aside className="home-filters" aria-label="Bộ lọc">
            <div className="home-filters-head">
              <h2>Bộ lọc</h2>
              {hasFilters && (
                <button type="button" className="home-textbtn" onClick={clearAll}>
                  Xóa bộ lọc
                </button>
              )}
            </div>

            <div className="field">
              <label htmlFor="home-q">{t.searchLabel}</label>
              <span className="home-search">
                <SearchIcon className="home-search-icon" />
                <input
                  id="home-q"
                  type="search"
                  className="input"
                  value={filters.q}
                  placeholder={t.searchPlaceholder}
                  onChange={(e) => update('q', e.target.value)}
                  data-testid="home-search-input"
                />
              </span>
            </div>

            <div className="field">
              <label htmlFor="home-category">{t.categoryLabel}</label>
              <select
                id="home-category"
                className="select"
                value={filters.category ?? ''}
                onChange={(e) => update('category', e.target.value)}
                data-testid="home-category-select"
              >
                <option value="">{t.allCategories}</option>
                {categories.map((code) => (
                  <option key={code} value={code}>
                    {CATEGORY_LABELS[code]}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="home-grade">{t.gradeLabel}</label>
              <select
                id="home-grade"
                className="select"
                value={filters.grade ?? ''}
                onChange={(e) => update('grade', e.target.value)}
                data-testid="home-grade-select"
              >
                <option value="">{t.allGrades}</option>
                {grades.map((code) => (
                  <option key={code} value={code}>
                    {code} · {GRADE_LABELS[code]}
                  </option>
                ))}
              </select>
            </div>

            <div className="home-legend">
              <h3>Hạng tình trạng</h3>
              <ul>
                {GRADE_CODES.map((code) => (
                  <li key={code}>
                    <GradeBadge grade={code} />
                  </li>
                ))}
              </ul>
              <a href="#home-grades" className="link home-legend-link" onClick={jumpTo('home-grades')}>
                Xem bảng hạng tình trạng
              </a>
            </div>
          </aside>

          <div className="home-results-main">
            <div className="home-results-bar">
              <div>
                <h2 className="home-results-title">{hasFilters ? 'Kết quả' : 'Tất cả sản phẩm'}</h2>
                <p className="home-results-sub">Giá và tình trạng mỗi máy được kiểm định trước khi bán.</p>
              </div>
              {shown && (
                <p className="home-result-count" data-testid="home-result-count">
                  {t.resultCount(shown.length)}
                </p>
              )}
            </div>

            {hasFilters && (
              <div className="home-chips" aria-label="Bộ lọc đang dùng">
                {filters.q?.trim() && (
                  <button type="button" className="home-chip" onClick={() => update('q', '')} aria-label={`Bỏ lọc tên: ${filters.q}`}>
                    “{filters.q.trim()}” <CloseIcon />
                  </button>
                )}
                {filters.category && (
                  <button
                    type="button"
                    className="home-chip"
                    onClick={() => update('category', '')}
                    aria-label={`Bỏ lọc ${CATEGORY_LABELS[filters.category]}`}
                  >
                    {CATEGORY_LABELS[filters.category]} <CloseIcon />
                  </button>
                )}
                {filters.grade && (
                  <button
                    type="button"
                    className="home-chip"
                    onClick={() => update('grade', '')}
                    aria-label={`Bỏ lọc ${t.grade} ${filters.grade}`}
                  >
                    {t.grade} {filters.grade} · {GRADE_LABELS[filters.grade]} <CloseIcon />
                  </button>
                )}
                <button type="button" className="home-textbtn" onClick={clearAll}>
                  Xóa tất cả bộ lọc
                </button>
              </div>
            )}

            {products.isPending && !shown && <p className="home-state muted">{t.loading}</p>}
            {products.isError && !shown && <p className="home-state home-state-error">{t.loadError}</p>}
            {shown &&
              (shown.length === 0 ? (
                !products.isFetching && (
                  <div className="home-state home-empty">
                    <p>{t.noResults}</p>
                    {hasFilters && (
                      <button type="button" className="btn btn-grey" onClick={clearAll}>
                        Xóa bộ lọc
                      </button>
                    )}
                  </div>
                )
              ) : (
                <div className="home-grid" data-testid="home-product-grid">
                  {shown.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              ))}
          </div>
        </section>

        <section id="home-grades" className="home-band home-grades" aria-labelledby="home-grades-title">
          <div className="home-band-head">
            <div>
              <h2 id="home-grades-title">Bảng hạng tình trạng</h2>
              <p className="muted">Mỗi sản phẩm được kiểm định và xếp hạng trước khi lên kệ.</p>
            </div>
          </div>
          <div className="home-grades-grid">
            {GRADE_CODES.map((code) => {
              const count = all.filter((p) => p.grade === code).length
              return (
                <div key={code} className="home-grade-col">
                  <span className="home-grade-badge">
                    <GradeBadge grade={code} />
                  </span>
                  <strong>{GRADE_LABELS[code]}</strong>
                  <p>{GRADE_MEANING[code]}</p>
                  {count > 0 && (
                    <Link to={searchWith('grade', code)} className="link home-grade-link">
                      Xem {count} sản phẩm hạng {code}
                    </Link>
                  )}
                </div>
              )
            })}
          </div>
        </section>

        <section id="home-promise" className="home-band home-promise" aria-labelledby="home-promise-title">
          <h2 id="home-promise-title" className="sr-only">
            Cam kết Take Ownership
          </h2>
          <ul className="home-promise-list">
            {COMMITMENTS.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <span className="home-promise-icon">
                  <Icon />
                </span>
                <span className="home-promise-text">
                  <strong>{title}</strong>
                  <span>{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
