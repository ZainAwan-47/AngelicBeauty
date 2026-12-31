import { Outlet } from 'react-router-dom'
import Footer from '../components/storefront/Footer.jsx'
import Navbar from '../components/layout/Navbar.jsx'
import useCatalogResource from '../hooks/useCatalogResource.js'
import { fetchActiveCategories } from '../services/catalogService.js'

function StorefrontLayout({ searchQuery, setSearchQuery }) {
  const { data: categories = [] } = useCatalogResource(
    fetchActiveCategories,
    [],
  )

  return (
    <div className="app-shell">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <main className="page-main">
        <Outlet context={{ searchQuery, setSearchQuery }} />
      </main>
      <Footer categories={categories ?? []} />
    </div>
  )
}

export default StorefrontLayout
