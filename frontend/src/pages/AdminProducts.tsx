import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError, useAdminOrders, useAdminOverview, useDeleteProduct, useMeta, useProducts, useSaveProduct } from '../api'
import BatteryBar from '../components/BatteryBar'
import GradeBadge from '../components/GradeBadge'
import { PencilIcon, PlusIcon, TrashIcon } from '../components/icons'
import Money from '../components/Money'
import { CATEGORY_CODES, CATEGORY_LABELS, GRADE_CODES, GRADE_LABELS, t } from '../labels'
import type { CategoryCode, Product, ProductInput } from '../types'
import './Admin.css'

const EMPTY: ProductInput = {
  name: '',
  category: 'laptop',
  grade: 'A',
  battery: 90,
  price: 0,
  stock: 0,
  description: '',
  image: null,
}

const LOW_STOCK = 3

const HAS_ORDERS_MSG = 'Không xóa được: sản phẩm đã có trong đơn hàng. Hãy đặt tồn kho về 0 để ngừng bán.'

function deleteErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    const detail = (err.body as { detail?: { code?: string } } | null)?.detail
    if (err.status === 409 || detail?.code === 'has_orders') return HAS_ORDERS_MSG
    if (err.status === 404) return 'Không xóa được: sản phẩm không còn tồn tại.'
  }
  return 'Không xóa được sản phẩm. Vui lòng thử lại.'
}

function toInput(p: Product): ProductInput {
  return {
    name: p.name,
    category: p.category,
    grade: p.grade,
    battery: p.battery,
    price: p.price,
    stock: p.stock,
    description: p.description,
    image: p.image,
  }
}

function isOut(p: Product) {
  return p.sold_out || p.stock === 0
}

export default function AdminProducts() {
  const products = useProducts({})
  const meta = useMeta()
  const save = useSaveProduct()
  const del = useDeleteProduct()
  const overview = useAdminOverview()
  const orders = useAdminOrders()
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<ProductInput | null>(null)
  const [category, setCategory] = useState<CategoryCode | 'all'>('all')
  const formRef = useRef<HTMLElement | null>(null)
  const nameRef = useRef<HTMLInputElement | null>(null)
  const formOpen = form !== null

  const isAccessory = form?.category === 'phu-kien'

  function open(p: Product | null) {
    setEditingId(p ? p.id : null)
    setForm(p ? toInput(p) : { ...EMPTY })
    save.reset()
  }

  function close() {
    setForm(null)
    setEditingId(null)
  }

  async function submit() {
    if (!form) return
    const payload: ProductInput = {
      ...form,
      battery: form.category === 'phu-kien' ? null : form.battery,
      image: form.image || null,
    }
    await save.mutateAsync({ id: editingId, input: payload })
    close()
  }

  function askDelete(id: string) {
    setDeleteError(null)
    setConfirmId(id)
  }

  async function confirmDelete(p: Product) {
    setDeleteError(null)
    try {
      await del.mutateAsync(p.id)
      if (editingId === p.id) close()
    } catch (err) {
      setDeleteError(deleteErrorMessage(err))
    } finally {
      setConfirmId(null)
    }
  }

  // Bring the form into view and focus the first field whenever it opens or switches product.
  useEffect(() => {
    if (!formOpen) return
    formRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
    nameRef.current?.focus({ preventScroll: true })
  }, [formOpen, editingId])

  const stats = useMemo(() => {
    const all = products.data ?? []
    const out = all.filter(isOut)
    const low = all.filter((p) => !isOut(p) && p.stock <= LOW_STOCK)
    const counts = new Map<CategoryCode, number>()
    for (const p of all) counts.set(p.category, (counts.get(p.category) ?? 0) + 1)
    return {
      total: all.length,
      selling: all.length - out.length,
      out,
      low,
      units: all.reduce((sum, p) => sum + p.stock, 0),
      counts,
    }
  }, [products.data])

  const all = products.data ?? []
  const visible = category === 'all' ? all : all.filter((p) => p.category === category)
  const editing = editingId ? all.find((p) => p.id === editingId) ?? null : null
  // Server numbers from /api/admin/overview; fall back to what the page can compute itself.
  const ov = overview.data
  const orderList = orders.data ?? []
  const kpi = {
    onSale: ov?.on_sale ?? stats.selling,
    soldOut: ov?.sold_out ?? stats.out.length,
    stock: ov?.total_stock ?? stats.units,
    newOrders: ov?.new_orders ?? orderList.filter((o) => o.status === 'new').length,
    orderCount: ov?.order_count ?? orderList.length,
    revenue: ov?.revenue ?? orderList.filter((o) => o.status !== 'cancelled').reduce((sum, o) => sum + o.total, 0),
  }
  const lowList: Product[] = ov ? ov.low_stock : [...stats.out, ...stats.low]

  return (
    <div className="adm-page">
      <div className="adm-page-head">
        <div>
          <div className="adm-crumbs">
            <Link to="/admin">{t.admin}</Link> <span aria-hidden="true">›</span> {t.adminProducts}
          </div>
          <h1 className="adm-title">{t.adminProducts}</h1>
          {products.data && (
            <div className="adm-subtitle">
              {t.resultCount(stats.total)} · {stats.out.length} hết hàng
            </div>
          )}
        </div>
        <button type="button" className="adm-btn adm-btn-yellow" data-testid="admin-new-product" onClick={() => open(null)}>
          <PlusIcon /> {t.newProduct}
        </button>
      </div>

      {products.isPending && <p className="adm-muted">{t.loading}</p>}
      {products.isError && <p className="adm-error">{t.loadError}</p>}

      {products.data && (
        <>
          <div className="adm-kpis adm-kpis-5">
            <div className="adm-kpi">
              <div className="adm-kpi-label">Đang bán</div>
              <div className="adm-kpi-value" data-testid="admin-kpi-on-sale">{kpi.onSale}</div>
              <div className="adm-kpi-note">còn hàng trên {stats.total} sản phẩm</div>
            </div>
            <div className="adm-kpi">
              <div className="adm-kpi-label">{t.soldOut}</div>
              <div className={kpi.soldOut > 0 ? 'adm-kpi-value is-alert' : 'adm-kpi-value'} data-testid="admin-kpi-sold-out">
                {kpi.soldOut}
              </div>
              <div className="adm-kpi-note">
                {stats.out.length > 0 ? stats.out.map((p) => p.name).join(', ') : 'Tất cả đều còn hàng'}
              </div>
            </div>
            <div className="adm-kpi">
              <div className="adm-kpi-label">Tổng tồn kho</div>
              <div className="adm-kpi-value">
                <span data-testid="admin-kpi-stock">{kpi.stock}</span> <span className="adm-kpi-unit">máy</span>
              </div>
              <div className="adm-kpi-note">
                {ov ? ov.low_stock_count : stats.low.length + stats.out.length} sản phẩm còn {LOW_STOCK} máy trở xuống
              </div>
            </div>
            <div className="adm-kpi">
              <div className="adm-kpi-label">Đơn mới</div>
              <div className="adm-kpi-value" data-testid="admin-kpi-new-orders">{kpi.newOrders}</div>
              <div className="adm-kpi-note">trên {kpi.orderCount} đơn</div>
            </div>
            <div className="adm-kpi">
              <div className="adm-kpi-label">Doanh thu</div>
              <div className="adm-kpi-value adm-kpi-money" data-testid="admin-kpi-revenue">
                <Money value={kpi.revenue} />
              </div>
              <div className="adm-kpi-note">Không tính đơn đã hủy</div>
            </div>
          </div>

          <div className="adm-toolbar">
            <div role="group" aria-label="Lọc theo danh mục" className="adm-pills">
              <button
                type="button"
                aria-pressed={category === 'all'}
                className={category === 'all' ? 'adm-pill is-active' : 'adm-pill'}
                onClick={() => setCategory('all')}
              >
                Tất cả <span className="adm-pill-count">{stats.total}</span>
              </button>
              {CATEGORY_CODES.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={category === c}
                  className={category === c ? 'adm-pill is-active' : 'adm-pill'}
                  onClick={() => setCategory(c)}
                >
                  {CATEGORY_LABELS[c]} <span className="adm-pill-count">{stats.counts.get(c) ?? 0}</span>
                </button>
              ))}
            </div>
          </div>

          {deleteError && (
            <p className="adm-alert" role="alert" data-testid="admin-delete-error">
              <span>{deleteError}</span>
              <button type="button" className="adm-alert-close" aria-label="Đóng thông báo" onClick={() => setDeleteError(null)}>
                ×
              </button>
            </p>
          )}

          <div className="adm-card adm-table-card" data-testid="admin-products-table">
            <div className="adm-table-scroll">
              <table className="adm-table adm-table-products">
                <thead>
                  <tr>
                    <th scope="col">{t.image}</th>
                    <th scope="col">Tên sản phẩm</th>
                    <th scope="col">{t.categoryLabel}</th>
                    <th scope="col">{t.grade}</th>
                    <th scope="col">{t.battery}</th>
                    <th scope="col" className="adm-right">Giá</th>
                    <th scope="col" className="adm-right">{t.stock}</th>
                    <th scope="col">{t.orderStatus}</th>
                    <th scope="col" className="adm-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((p) => {
                    const out = isOut(p)
                    const isEditing = formOpen && editingId === p.id
                    return (
                      <tr
                        key={p.id}
                        data-testid="admin-product-row"
                        data-product-id={p.id}
                        className={isEditing ? 'is-editing' : undefined}
                      >
                        <td>
                          <div className="adm-thumb">
                            {p.image_url ? <img src={p.image_url} alt="" width={48} height={48} loading="lazy" /> : null}
                          </div>
                        </td>
                        <td>
                          <div className="adm-name">{p.name}</div>
                          <div className="adm-id">
                            {p.id}
                            {isEditing ? ' · đang sửa' : ''}
                          </div>
                        </td>
                        <td className="adm-muted">{CATEGORY_LABELS[p.category]}</td>
                        <td><GradeBadge grade={p.grade} /></td>
                        <td><BatteryBar value={p.battery} /></td>
                        <td className="adm-right adm-price"><Money value={p.price} /></td>
                        <td className="adm-right">
                          {out ? (
                            <span className="adm-tag adm-tag-raspberry">{t.soldOut}</span>
                          ) : (
                            <span className={p.stock <= LOW_STOCK ? 'adm-mono adm-stock-low' : 'adm-mono'}>{p.stock}</span>
                          )}
                        </td>
                        <td className={out ? 'adm-status adm-muted' : 'adm-status'}>
                          <span className={out ? 'adm-dot adm-dot-off' : 'adm-dot adm-dot-on'} aria-hidden="true" />
                          {out ? t.soldOut : 'Đang bán'}
                        </td>
                        <td className="adm-right">
                          {confirmId === p.id ? (
                            <div className="adm-confirm" role="group" aria-label={`Xác nhận xóa ${p.name}`}>
                              <span className="adm-confirm-text">Xóa sản phẩm này?</span>
                              <button
                                type="button"
                                className="adm-btn adm-btn-sm adm-btn-danger"
                                data-testid="admin-delete-confirm"
                                disabled={del.isPending}
                                onClick={() => confirmDelete(p)}
                              >
                                Xóa
                              </button>
                              <button
                                type="button"
                                className="adm-btn adm-btn-sm adm-btn-grey"
                                disabled={del.isPending}
                                onClick={() => setConfirmId(null)}
                              >
                                {t.cancel}
                              </button>
                            </div>
                          ) : (
                            <div className="adm-row-actions">
                              <button
                                type="button"
                                className={isEditing ? 'adm-icon-btn is-active' : 'adm-icon-btn'}
                                data-testid="admin-edit-product"
                                aria-label={`${t.edit} ${p.name}`}
                                title={t.edit}
                                onClick={() => open(p)}
                              >
                                <PencilIcon />
                                <span className="adm-sr">{t.edit}</span>
                              </button>
                              <button
                                type="button"
                                className="adm-icon-btn adm-icon-btn-danger"
                                data-testid="admin-delete-product"
                                aria-label={`Xóa ${p.name}`}
                                title="Xóa"
                                onClick={() => askDelete(p.id)}
                              >
                                <TrashIcon />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <div className="adm-table-foot">
              <span>
                Hiển thị {visible.length} trên {stats.total} sản phẩm
              </span>
              <span>Tồn kho từ {LOW_STOCK} trở xuống được tô màu cam đất</span>
            </div>
          </div>

          <div className="adm-split">
            {form && (
              <section
                className="adm-card adm-form-card"
                data-testid="admin-product-form"
                aria-labelledby="adm-form-title"
                ref={formRef}
              >
                <div className="adm-form-head">
                  <h2 id="adm-form-title" className="adm-h2">
                    {editingId ? `${t.editProduct}${editing ? `: ${editing.name}` : ''}` : t.newProduct}
                  </h2>
                  {editingId && <span className="adm-id-chip">{editingId}</span>}
                </div>

                <div className="adm-form">
                  <label className="adm-field">
                    <span className="adm-label">{t.name}</span>
                    <input
                      ref={nameRef}
                      className="adm-input"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      data-testid="admin-field-name"
                    />
                  </label>

                  <div className="adm-form-row adm-cols-2">
                    <label className="adm-field">
                      <span className="adm-label">{t.categoryLabel}</span>
                      <select
                        className="adm-input"
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value as ProductInput['category'] })}
                        data-testid="admin-field-category"
                      >
                        {CATEGORY_CODES.map((c) => (
                          <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
                        ))}
                      </select>
                    </label>
                    <label className="adm-field">
                      <span className="adm-label">{t.grade}</span>
                      <select
                        className="adm-input"
                        value={form.grade}
                        onChange={(e) => setForm({ ...form, grade: e.target.value as ProductInput['grade'] })}
                        data-testid="admin-field-grade"
                      >
                        {GRADE_CODES.map((g) => (
                          <option key={g} value={g}>{g} · {GRADE_LABELS[g]}</option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="adm-form-row adm-cols-3">
                    <label className="adm-field">
                      <span className="adm-label">{t.battery} (%)</span>
                      <input
                        className="adm-input adm-mono"
                        type="number"
                        min={0}
                        max={100}
                        value={isAccessory ? '' : form.battery ?? ''}
                        disabled={isAccessory}
                        aria-describedby="adm-battery-hint"
                        onChange={(e) => setForm({ ...form, battery: e.target.value === '' ? null : Number(e.target.value) })}
                        data-testid="admin-field-battery"
                      />
                    </label>
                    <label className="adm-field">
                      <span className="adm-label">{t.price}</span>
                      <input
                        className="adm-input adm-mono"
                        type="number"
                        min={0}
                        value={form.price}
                        onChange={(e) => setForm({ ...form, price: Number(e.target.value) || 0 })}
                        data-testid="admin-field-price"
                      />
                    </label>
                    <label className="adm-field">
                      <span className="adm-label">{t.stock}</span>
                      <input
                        className="adm-input adm-mono"
                        type="number"
                        min={0}
                        value={form.stock}
                        onChange={(e) => setForm({ ...form, stock: Number(e.target.value) || 0 })}
                        data-testid="admin-field-stock"
                      />
                    </label>
                  </div>
                  <div id="adm-battery-hint" className="adm-hint">
                    Pin từ 0 đến 100, bắt buộc cho laptop, điện thoại, máy tính bảng. Phụ kiện không có pin.
                  </div>

                  <div className="adm-image-row">
                    <div className="adm-thumb adm-thumb-lg">
                      {form.image ? <img src={`/${form.image}`} alt="" width={64} height={64} /> : null}
                    </div>
                    <label className="adm-field adm-grow">
                      <span className="adm-label">{t.image}</span>
                      <select
                        className="adm-input"
                        value={form.image ?? ''}
                        onChange={(e) => setForm({ ...form, image: e.target.value || null })}
                        data-testid="admin-field-image"
                      >
                        <option value="">{t.noImage}</option>
                        {(meta.data?.images ?? []).map((img) => (
                          <option key={img} value={img}>{img.replace('images/', '')}</option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="adm-field">
                    <span className="adm-label">{t.description}</span>
                    <textarea
                      className="adm-input adm-textarea"
                      value={form.description}
                      rows={3}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      data-testid="admin-field-description"
                    />
                  </label>

                  {save.isError && (
                    <p className="adm-error" role="alert" data-testid="admin-form-error">{t.saveFailed}</p>
                  )}

                  <div className="adm-form-actions">
                    <button
                      type="button"
                      className="adm-btn adm-btn-yellow"
                      disabled={save.isPending}
                      data-testid="admin-save-product"
                      onClick={submit}
                    >
                      {t.save}
                    </button>
                    <button type="button" className="adm-btn adm-btn-grey" onClick={close}>{t.cancel}</button>
                  </div>
                </div>
              </section>
            )}

            <section className="adm-card adm-side-card" aria-labelledby="adm-low-title">
              <div className="adm-card-head">
                <h2 id="adm-low-title" className="adm-h3">Tồn kho thấp</h2>
                <span className="adm-muted adm-small">từ {LOW_STOCK} máy trở xuống</span>
              </div>
              {lowList.length === 0 ? (
                <p className="adm-muted adm-small">Không có sản phẩm nào sắp hết.</p>
              ) : (
                <ul className="adm-low-list" data-testid="admin-low-stock">
                  {lowList.map((p) => {
                    const current = all.find((x) => x.id === p.id) ?? p
                    return (
                      <li key={p.id}>
                        <div className="adm-thumb adm-thumb-sm">
                          {p.image_url ? <img src={p.image_url} alt="" width={40} height={40} loading="lazy" /> : null}
                        </div>
                        <div className="adm-grow">
                          <div className="adm-name">{p.name}</div>
                          <div className="adm-id">{p.id}</div>
                        </div>
                        {isOut(p) ? (
                          <span className="adm-tag adm-tag-raspberry">{t.soldOut}</span>
                        ) : (
                          <span className="adm-stock-low adm-small">
                            còn <span className="adm-mono">{p.stock}</span>
                          </span>
                        )}
                        <button
                          type="button"
                          className="adm-icon-btn"
                          aria-label={`${t.edit} ${p.name}`}
                          title={t.edit}
                          onClick={() => open(current)}
                        >
                          <PencilIcon />
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  )
}
