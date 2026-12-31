import FeaturedProducts from '../../components/storefront/FeaturedProducts.jsx'
import HeroCarousel from '../../components/storefront/HeroCarousel.jsx'
import { CatalogError, CatalogLoading } from '../../components/common/CatalogStates.jsx'
import useCatalogResource from '../../hooks/useCatalogResource.js'
import {
  fetchActiveCategories,
  fetchPublicHomepageSections,
  fetchVisibleProducts,
} from '../../services/catalogService.js'

function StorefrontPage() {
  const { data, error, isLoading } = useCatalogResource(async () => {
    const [categories, products, homepageSections] = await Promise.all([
      fetchActiveCategories(),
      fetchVisibleProducts(),
      fetchPublicHomepageSections(),
    ])
    return { categories, products, homepageSections }
  }, [])

  if (isLoading) {
    return <CatalogLoading label="Loading the AngelicPicks edit" />
  }

  if (error) {
    return <CatalogError error={error} label="The collection could not be loaded." />
  }

  return (
    <>
      <HeroCarousel products={data.products} categories={data.categories} />
      <FeaturedProducts
        products={data.products}
        categories={data.categories}
        sections={data.homepageSections}
      />
    </>
  )
}

export default StorefrontPage
