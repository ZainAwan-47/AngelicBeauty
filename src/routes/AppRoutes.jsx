import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout.jsx'
import StorefrontLayout from '../layouts/StorefrontLayout.jsx'
import AdminPage from '../pages/admin/AdminPage.jsx'
import StorefrontPage from '../pages/storefront/StorefrontPage.jsx'
import { motionTransitions, pageVariants } from '../utils/motion.js'

function RouteContent() {
  const location = useLocation()
  const shouldReduceMotion = useReducedMotion()

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial="initial"
        animate="animate"
        exit="exit"
        variants={pageVariants}
        transition={shouldReduceMotion ? { duration: 0 } : motionTransitions.page}
      >
        <Routes location={location}>
          <Route element={<StorefrontLayout />}>
            <Route path="/" element={<StorefrontPage />} />
          </Route>
          <Route path="/admin/*" element={<AdminLayout />}>
            <Route index element={<AdminPage />} />
            <Route path="*" element={<AdminPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  )
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <RouteContent />
    </BrowserRouter>
  )
}

export default AppRoutes
