import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { CartProvider } from './shop/CartContext'
import Home from './pages/Home'
import NoEncontrada from './pages/NoEncontrada'

// La tienda (con Flip, ficha y catálogo) se descarga solo al entrar en /tienda.
const Tienda = lazy(() => import('./pages/Tienda'))

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="tienda" element={<Suspense fallback={<div className="cargando" aria-hidden="true" />}><Tienda /></Suspense>} />
            <Route path="*" element={<NoEncontrada />} />
          </Route>
        </Routes>
      </CartProvider>
    </BrowserRouter>
  )
}
