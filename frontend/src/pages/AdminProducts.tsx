import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMeta, useProducts, useSaveProduct } from '../api'
import GradeBadge from '../components/GradeBadge'
import { PencilIcon, PlusIcon } from '../components/icons'
import Money from '../components/Money'
import { CATEGORY_CODES, CATEGORY_LABELS, GRADE_CODES, GRADE_LABELS, t } from '../labels'
import type { Product, ProductInput } from '../types'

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

export default function AdminProducts() {
  const products = useProducts({})
  const meta = useMeta()
  const save = useSaveProduct()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<ProductInput | null>(null)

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

  return (
    <section className="admin">
      <div className="admin-head">
        <h1>{t.adminProducts}</h1>
        <nav className="admin-tabs">
          <Link to="/admin" className="button button-primary">
            {t.adminProducts}
          </Link>
          <Link to="/admin/orders" className="button">
            {t.adminOrders}
          </Link>
        </nav>
      </div>

      <button type="button" className="button button-primary" data-testid="admin-new-product" onClick={() => open(null)}>
        <PlusIcon /> {t.newProduct}
      </button>

      {products.isPending && <p className="muted">{t.loading}</p>}
      {products.data && (
        <div className="panel admin-table" data-testid="admin-products-table">
          <table>
            <thead>
              <tr>
                <th>{t.name}</th>
                <th>{t.categoryLabel}</th>
                <th>{t.grade}</th>
                <th>{t.battery}</th>
                <th className="num-col">{t.price}</th>
                <th className="num-col">{t.stock}</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {products.data.map((p) => (
                <tr key={p.id} data-testid="admin-product-row" data-product-id={p.id}>
                  <td>{p.name}</td>
                  <td>{CATEGORY_LABELS[p.category]}</td>
                  <td><GradeBadge grade={p.grade} /></td>
                  <td className="num">{p.battery === null ? '—' : `${p.battery}%`}</td>
                  <td className="num-col"><Money value={p.price} /></td>
                  <td className="num-col num">{p.stock}</td>
                  <td>
                    <button type="button" className="link-button icon-text-button" data-testid="admin-edit-product" onClick={() => open(p)}>
                      <PencilIcon /> {t.edit}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {form && (
        <div className="modal-backdrop" onClick={close}>
          <div className="panel modal" onClick={(e) => e.stopPropagation()} data-testid="admin-product-form">
            <h2>{editingId ? t.editProduct : t.newProduct}</h2>
            <div className="form-grid">
              <label className="field field-grow">
                <span>{t.name}</span>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="admin-field-name" />
              </label>
              <label className="field">
                <span>{t.categoryLabel}</span>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as ProductInput['category'] })}
                  data-testid="admin-field-category"
                >
                  {CATEGORY_CODES.map((c) => (
                    <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>{t.grade}</span>
                <select
                  value={form.grade}
                  onChange={(e) => setForm({ ...form, grade: e.target.value as ProductInput['grade'] })}
                  data-testid="admin-field-grade"
                >
                  {GRADE_CODES.map((g) => (
                    <option key={g} value={g}>{g} · {GRADE_LABELS[g]}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>{t.battery}</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={isAccessory ? '' : form.battery ?? ''}
                  disabled={isAccessory}
                  onChange={(e) => setForm({ ...form, battery: e.target.value === '' ? null : Number(e.target.value) })}
                  data-testid="admin-field-battery"
                />
              </label>
              <label className="field">
                <span>{t.price}</span>
                <input
                  type="number"
                  min={0}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) || 0 })}
                  data-testid="admin-field-price"
                />
              </label>
              <label className="field">
                <span>{t.stock}</span>
                <input
                  type="number"
                  min={0}
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: Number(e.target.value) || 0 })}
                  data-testid="admin-field-stock"
                />
              </label>
              <label className="field">
                <span>{t.image}</span>
                <select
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
              <label className="field field-grow">
                <span>{t.description}</span>
                <textarea
                  value={form.description}
                  rows={3}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  data-testid="admin-field-description"
                />
              </label>
            </div>

            {save.isError && <p className="error-text" data-testid="admin-form-error">{t.saveFailed}</p>}

            <div className="cart-actions">
              <button type="button" className="button" onClick={close}>{t.cancel}</button>
              <button type="button" className="button button-primary" disabled={save.isPending} data-testid="admin-save-product" onClick={submit}>
                {t.save}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
