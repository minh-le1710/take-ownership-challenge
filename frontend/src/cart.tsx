// Cart state, kept in localStorage so it survives a refresh. Quantities only; prices come from the backend.
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { CartLineInput } from './types'

const STORAGE_KEY = 'to-cart'

interface CartContext {
  lines: CartLineInput[]
  count: number
  add: (productId: string, quantity: number) => void
  setQuantity: (productId: string, quantity: number) => void
  remove: (productId: string) => void
  clear: () => void
}

const Ctx = createContext<CartContext | null>(null)

function load(): CartLineInput[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((l) => typeof l?.product_id === 'string' && Number.isInteger(l?.quantity) && l.quantity >= 1)
      .map((l) => ({ product_id: l.product_id, quantity: l.quantity }))
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLineInput[]>(load)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
  }, [lines])

  const value = useMemo<CartContext>(() => {
    return {
      lines,
      count: lines.reduce((sum, l) => sum + l.quantity, 0),
      add(productId, quantity) {
        setLines((prev) => {
          const existing = prev.find((l) => l.product_id === productId)
          if (existing) {
            return prev.map((l) =>
              l.product_id === productId ? { ...l, quantity: l.quantity + quantity } : l,
            )
          }
          return [...prev, { product_id: productId, quantity }]
        })
      },
      setQuantity(productId, quantity) {
        setLines((prev) =>
          quantity <= 0
            ? prev.filter((l) => l.product_id !== productId)
            : prev.map((l) => (l.product_id === productId ? { ...l, quantity } : l)),
        )
      },
      remove(productId) {
        setLines((prev) => prev.filter((l) => l.product_id !== productId))
      },
      clear() {
        setLines([])
      },
    }
  }, [lines])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useCart(): CartContext {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
