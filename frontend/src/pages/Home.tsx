import { useSearchParams } from 'react-router-dom'
import { useMeta, useProducts } from '../api'
import ProductCard from '../components/ProductCard'
import { CATEGORY_CODES, CATEGORY_LABELS, GRADE_CODES, GRADE_LABELS, t } from '../labels'
import type { CategoryCode, GradeCode, ProductFilters } from '../types'

function pick<T extends string>(value: string | null, allowed: readonly T[]): T | undefined {
  return allowed.includes(value as T) ? (value as T) : undefined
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

  return (
    <div className="home">
      <section className="home-intro">
        <h1>{t.homeTitle}</h1>
        <p className="tagline">{t.tagline}</p>
      </section>

      <section className="panel filters" aria-label={t.searchLabel}>
        <label className="field field-grow">
          <span>{t.searchLabel}</span>
          <input
            type="search"
            value={filters.q}
            placeholder={t.searchPlaceholder}
            onChange={(e) => update('q', e.target.value)}
            data-testid="home-search-input"
          />
        </label>
        <label className="field">
          <span>{t.categoryLabel}</span>
          <select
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
        </label>
        <label className="field">
          <span>{t.gradeLabel}</span>
          <select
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
        </label>
      </section>

      {products.isPending && <p className="muted">{t.loading}</p>}
      {products.isError && <p className="error-text">{t.loadError}</p>}
      {products.data && (
        <>
          <p className="muted result-count" data-testid="home-result-count">
            {t.resultCount(products.data.length)}
          </p>
          {products.data.length === 0 ? (
            <p className="panel empty-state">{t.noResults}</p>
          ) : (
            <div className="product-grid" data-testid="home-product-grid">
              {products.data.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
