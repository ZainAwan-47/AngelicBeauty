import { Outlet } from 'react-router-dom'
import Footer from '../components/storefront/Footer.jsx'
import Navbar from '../components/layout/Navbar.jsx'
import mockCategories from '../data/mockCategories.js'

function StorefrontLayout({ searchQuery, setSearchQuery }) {
  return (
    <div className="app-shell">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <main className="page-main">
        <Outlet context={{ searchQuery, setSearchQuery }} />
      </main>
      <Footer categories={mockCategories} />
    </div>
  )
}

export default StorefrontLayout
