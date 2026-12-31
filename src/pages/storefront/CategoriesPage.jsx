import CategorySection from '../../components/storefront/CategorySection.jsx'
import { CatalogError, CatalogLoading } from '../../components/common/CatalogStates.jsx'
import useCatalogResource from '../../hooks/useCatalogResource.js'
import { fetchActiveCategories } from '../../services/catalogService.js'

function CategoriesPage() {
  const { data: categories, error, isLoading } = useCatalogResource(
    fetchActiveCategories,
    [],
  )

  if (isLoading) {
    return <CatalogLoading label="Loading categories" />
  }
  if (error) {
    return <CatalogError error={error} label="Categories could not be loaded." />
  }

  return (
    <CategorySection
      categories={categories ?? []}
      eyebrow="The category edit"
      title="Shop by category"
      description="Browse thoughtful essentials by the rituals and moments that matter to you."
    />
  )
}

export default CategoriesPage
