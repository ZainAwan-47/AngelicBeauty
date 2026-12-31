import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import AdminLayout from '../layouts/AdminLayout.jsx'
import StorefrontLayout from '../layouts/StorefrontLayout.jsx'
import AdminPage from '../pages/admin/AdminPage.jsx'
import CategoriesPage from '../pages/storefront/CategoriesPage.jsx'
import CategoryProductsPage from '../pages/storefront/CategoryProductsPage.jsx'
import NotFoundPage from '../pages/storefront/NotFoundPage.jsx'
import ProductDetailPage from '../pages/storefront/ProductDetailPage.jsx'
import ShopCatalogPage from '../pages/storefront/ShopCatalogPage.jsx'
import StorefrontPage from '../pages/storefront/StorefrontPage.jsx'
import { motionTransitions, pageVariants } from '../utils/motion.js'
import useScrollRestoration from '../hooks/useScrollRestoration.js'

function RouteContent({ searchQuery, setSearchQuery }) {
  const location = useLocation()
  const shouldReduceMotion = useReducedMotion()
  useScrollRestoration()

  useEffect(() => {
    if (location.pathname.startsWith('/categories/')) {
      return
    }

    const urlSearch = new URLSearchParams(location.search).get('search')
    if (urlSearch !== null) {
      setSearchQuery(urlSearch)
    }
  }, [location.pathname, location.search, setSearchQuery])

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
          <Route
            element={
              <StorefrontLayout
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
              />
            }
          >
            <Route path="/" element={<StorefrontPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route
              path="/categories/:categoryId"
              element={<CategoryProductsPage />}
            />
            <Route
              path="/shop"
              element={
                <ShopCatalogPage
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                />
              }
            />
            <Route path="/products/:productId" element={<ProductDetailPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
          <Route path="/admin/*" element={<AdminLayout />}>
            <Route index element={<AdminPage />} />
            <Route path="*" element={<AdminPage />} />
          </Route>
        </Routes>
      </motion.div>
    </AnimatePresence>
  )
}

function AppRoutes() {
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <BrowserRouter>
      <RouteContent searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
    </BrowserRouter>
  )
}

export default AppRoutes
