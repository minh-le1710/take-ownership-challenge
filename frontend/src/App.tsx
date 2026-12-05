import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom'
import { CartProvider } from './cart'
import Footer from './components/Footer'
import Header from './components/Header'
import AdminLayout from './pages/AdminLayout'
import AdminOrders from './pages/AdminOrders'
import AdminProducts from './pages/AdminProducts'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Confirmation from './pages/Confirmation'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import OrderLookup from './pages/OrderLookup'
import Product from './pages/Product'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
})

function Layout() {
  return (
    <div className="page">
      <Header />
      <main className="page-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="products/:id" element={<Product />} />
              <Route path="cart" element={<Cart />} />
              <Route path="checkout" element={<Checkout />} />
              <Route path="confirmation/:code" element={<Confirmation />} />
              <Route path="orders/lookup" element={<OrderLookup />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            <Route element={<AdminLayout />}>
              <Route path="admin" element={<AdminProducts />} />
              <Route path="admin/orders" element={<AdminOrders />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </QueryClientProvider>
  )
}
