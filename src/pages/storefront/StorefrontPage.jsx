import FeaturedProducts from '../../components/storefront/FeaturedProducts.jsx'
import HeroCarousel from '../../components/storefront/HeroCarousel.jsx'
import mockCategories from '../../data/mockCategories.js'
import mockProducts from '../../data/mockProducts.js'

function StorefrontPage() {
  return (
    <>
      <HeroCarousel products={mockProducts} categories={mockCategories} />
      <FeaturedProducts
        products={mockProducts}
        categories={mockCategories}
      />
    </>
  )
}

export default StorefrontPage
