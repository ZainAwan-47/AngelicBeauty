import CategorySection from '../../components/storefront/CategorySection.jsx'
import mockCategories from '../../data/mockCategories.js'

function CategoriesPage() {
  return (
    <CategorySection
      categories={mockCategories}
      eyebrow="The category edit"
      title="Shop by category"
      description="Browse thoughtful essentials by the rituals and moments that matter to you."
    />
  )
}

export default CategoriesPage
