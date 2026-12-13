import { Suspense, lazy, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { MarketingLayout } from '@/components/layout/MarketingLayout'
import { DashboardLayout } from '@/components/layout/DashboardLayout'

/* Marketing */
const Landing = lazy(() => import('@/pages/Landing'))
const Models = lazy(() => import('@/pages/Models'))
const ModelDetail = lazy(() => import('@/pages/ModelDetail'))
const Pricing = lazy(() => import('@/pages/Pricing'))
const Docs = lazy(() => import('@/pages/Docs'))

/* Product */
const Dashboard = lazy(() => import('@/pages/developer/Dashboard'))
const ApiKeys = lazy(() => import('@/pages/developer/ApiKeys'))
const Usage = lazy(() => import('@/pages/developer/Usage'))
const Billing = lazy(() => import('@/pages/developer/Billing'))
const Settings = lazy(() => import('@/pages/developer/Settings'))

/* Playground has its own full-height shell */
const Playground = lazy(() => import('@/pages/developer/Playground'))

/* Auth */
const SignIn = lazy(() => import('@/pages/auth/SignIn'))
const SignUp = lazy(() => import('@/pages/auth/SignUp'))

function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash)
      if (el) {
        el.scrollIntoView()
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname, hash])
  return null
}

function PageFallback() {
  return (
    <div style={{ padding: 'var(--space-16)', display: 'grid', placeItems: 'center' }}>
      <div className="skeleton" style={{ width: 160, height: 10 }} />
    </div>
  )
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route element={<MarketingLayout />}>
            <Route path="/" element={<Landing />} />
            <Route path="/models" element={<Models />} />
            <Route path="/models/:slug" element={<ModelDetail />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/docs" element={<Docs />} />
          </Route>

          <Route path="/login" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />

          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="keys" element={<ApiKeys />} />
            <Route path="usage" element={<Usage />} />
            <Route path="billing" element={<Billing />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          <Route path="/playground" element={<Playground />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  )
}
