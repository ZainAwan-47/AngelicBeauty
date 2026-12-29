import { useOutletContext } from 'react-router-dom'
import CategorySection from '../../components/storefront/CategorySection.jsx'
import FeaturedProducts from '../../components/storefront/FeaturedProducts.jsx'
import HeroCarousel from '../../components/storefront/HeroCarousel.jsx'
import mockCategories from '../../data/mockCategories.js'
import mockProducts from '../../data/mockProducts.js'

function StorefrontPage() {
  const { searchQuery } = useOutletContext()

  return (
    <>
      <HeroCarousel products={mockProducts} />
      <CategorySection categories={mockCategories} />
      <FeaturedProducts products={mockProducts} searchQuery={searchQuery} />
    </>
  )
}

export default StorefrontPage
