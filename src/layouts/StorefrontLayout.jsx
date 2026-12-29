import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Footer from '../components/storefront/Footer.jsx'
import Navbar from '../components/layout/Navbar.jsx'
import mockCategories from '../data/mockCategories.js'

function StorefrontLayout() {
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <div className="app-shell">
      <Navbar searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      <main className="page-main">
        <Outlet context={{ searchQuery }} />
      </main>
      <Footer categories={mockCategories} />
    </div>
  )
}

export default StorefrontLayout
