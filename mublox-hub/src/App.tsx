import { lazy, Suspense, useEffect, useRef } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { PublicLayout } from './components/Layout'
import { Loading } from './components/ui'
import { SettingsProvider } from './lib/settings'
import { ToastProvider } from './lib/toast'
import Detail from './pages/Detail'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import Unlock from './pages/Unlock'

// Panel admin dipisah agar tidak ikut diunduh pengunjung biasa.
const Admin = lazy(() => import('./pages/admin/Admin'))

export default function App() {
  const { pathname, hash, key } = useLocation()
  const previousPath = useRef(pathname)
  // Klik ulang link "#katalog" harus tetap menggulir, jadi key ikut dipantau bila ada hash.
  const hashKey = hash ? key : ''

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
    else if (previousPath.current !== pathname) window.scrollTo(0, 0)
    previousPath.current = pathname
  }, [pathname, hash, hashKey])

  return (
    <SettingsProvider>
      <ToastProvider>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/item/:slug" element={<Detail />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="/c/:code" element={<Unlock />} />
          <Route
            path="/admin"
            element={
              <Suspense fallback={<Loading label="Memuat panel admin" />}>
                <Admin />
              </Suspense>
            }
          />
        </Routes>
      </ToastProvider>
    </SettingsProvider>
  )
}
