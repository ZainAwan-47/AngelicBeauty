import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, Search, X } from 'lucide-react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import Container from '../../components/common/Container.jsx'
import { CatalogError, CatalogLoading } from '../../components/common/CatalogStates.jsx'
import ProductCard from '../../components/storefront/ProductCard.jsx'
import { motionTransitions } from '../../utils/motion.js'
import { matchesProductSearch } from '../../utils/catalog.js'
import useCatalogResource from '../../hooks/useCatalogResource.js'
import { fetchProductsByCategory } from '../../services/catalogService.js'

function CategoryProductsPage() {
  const { categoryId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const searchQuery = searchParams.get('search') ?? ''
  const shouldReduceMotion = useReducedMotion()
  const { data, error, isLoading } = useCatalogResource(
    () => fetchProductsByCategory(categoryId),
    [categoryId],
  )

  function updateSearch(value) {
    const nextParams = new URLSearchParams(searchParams)
    if (value) {
      nextParams.set('search', value)
    } else {
      nextParams.delete('search')
    }
    setSearchParams(nextParams, { replace: true })
  }

  if (isLoading) {
    return <CatalogLoading label="Loading category" />
  }
  if (error) {
    return <CatalogError error={error} label="This category could not be loaded." />
  }

  if (!data) {
    return (
      <section className="category-not-found catalog-empty-state" role="status">
        <p className="eyebrow">Category not found</p>
        <h1>This category is not available.</h1>
        <p>Choose from the categories currently in the collection.</p>
        <Link className="button button--primary" to="/categories">
          <ArrowLeft aria-hidden="true" size={17} />
          Back to categories
        </Link>
      </section>
    )
  }

  const { category, products: categoryProducts } = data
  const matchingProducts = categoryProducts.filter((product) =>
    matchesProductSearch(product, [category], searchQuery),
  )

  return (
    <motion.div
      className="category-products-page"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : motionTransitions.entrance}
    >
      <section className="category-product-heading">
        <Container>
          <Link className="category-back-link" to="/categories">
            <ArrowLeft aria-hidden="true" size={16} />
            All categories
          </Link>
          <p className="eyebrow">Explore the category</p>
          <h1>{category.name}</h1>
          <p className="catalog-description">
            A considered edit of {category.name.toLocaleLowerCase()} for your everyday rituals.
          </p>
        </Container>
      </section>

      <section className="category-product-content" aria-label={`${category.name} products`}>
        <Container>
          <div className="category-product-toolbar">
            <p className="catalog-count" aria-live="polite">
              {matchingProducts.length} {matchingProducts.length === 1 ? 'product' : 'products'}
            </p>
            <label className="catalog-search">
              <Search aria-hidden="true" size={17} />
              <input
                type="text"
                aria-label={`Search ${category.name}`}
                placeholder={`Search ${category.name.toLocaleLowerCase()}`}
                value={searchQuery}
                onChange={(event) => updateSearch(event.target.value)}
              />
              {searchQuery && (
                <button
                  className="catalog-clear-search"
                  type="button"
                  aria-label="Clear category search"
                  onClick={() => updateSearch('')}
                >
                  <X aria-hidden="true" size={16} />
                </button>
              )}
            </label>
          </div>

          {matchingProducts.length > 0 ? (
            <div className="product-grid catalog-product-grid">
              {matchingProducts.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  categories={[category]}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <div className="catalog-empty-state" role="status">
              <h2>
                {searchQuery
                  ? 'No products match your search.'
                  : 'There are no products in this category yet.'}
              </h2>
              <p>
                {searchQuery
                  ? 'Try another search, or clear it to see the full category.'
                  : 'Explore another category to discover the current collection.'}
              </p>
              {searchQuery && (
                <button
                  className="text-button"
                  type="button"
                  onClick={() => updateSearch('')}
                >
                  Clear search
                </button>
              )}
            </div>
          )}
        </Container>
      </section>
    </motion.div>
  )
}

export default CategoryProductsPage
