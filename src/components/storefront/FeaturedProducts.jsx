import { motion, useReducedMotion } from 'framer-motion'
import Container from '../common/Container.jsx'
import { motionTransitions } from '../../utils/motion.js'
import ProductCard from './ProductCard.jsx'

function FeaturedProducts({ products, searchQuery }) {
  const shouldReduceMotion = useReducedMotion()
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase()
  const visibleProducts = products.filter((product) => {
    if (!product.isAvailable || !product.isFeatured) {
      return false
    }

    return (
      normalizedQuery.length === 0 ||
      `${product.name} ${product.category} ${product.description}`
        .toLocaleLowerCase()
        .includes(normalizedQuery)
    )
  })

  return (
    <motion.section
      className="content-section featured-section"
      id="featured"
      aria-labelledby="featured-title"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={shouldReduceMotion ? { duration: 0 } : motionTransitions.entrance}
    >
      <Container>
        <div className="section-heading">
          <div>
            <p className="eyebrow">Selected for you</p>
            <h2 id="featured-title">The beauty edit</h2>
          </div>
          <p className="section-intro">
            {searchQuery
              ? `Showing results for “${searchQuery}”.`
              : 'A small collection of everyday favourites and thoughtful discoveries.'}
          </p>
        </div>

        {visibleProducts.length > 0 ? (
          <div className="product-grid">
            {visibleProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        ) : (
          <p className="empty-search" role="status">
            No featured products match that search. Try another name or category.
          </p>
        )}
      </Container>
    </motion.section>
  )
}

export default FeaturedProducts
