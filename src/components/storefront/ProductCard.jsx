import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { motionTransitions } from '../../utils/motion.js'
import { formatPrice } from '../../utils/formatters.js'
import { getCategoryName } from '../../utils/catalog.js'
import createProductNavigationState from '../../utils/productNavigation.js'

function ProductCard({ product, categories, index = 0 }) {
  const shouldReduceMotion = useReducedMotion()
  const location = useLocation()
  const isOnSale = product.originalPrice > product.price

  return (
    <motion.article
      className="product-card"
      id={product.id}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { ...motionTransitions.entrance, delay: (index % 4) * 0.045 }
      }
      whileHover={shouldReduceMotion ? undefined : { y: -4 }}
    >
      <Link
        className="product-card-link"
        to={`/products/${product.id}`}
        state={createProductNavigationState(location)}
        aria-label={`View ${product.name}`}
      >
        <div className="product-image-wrap">
          <img
            className="product-image"
            src={product.image}
            alt=""
            loading="lazy"
            onError={(event) => {
              event.currentTarget.style.display = 'none'
            }}
          />
          <div className="product-badges">
            {!product.isAvailable && (
              <span className="product-badge product-badge--unavailable">Sold out</span>
            )}
            {product.isAvailable && isOnSale && <span className="product-badge">Sale</span>}
            {product.isAvailable && product.isFeatured && (
              <span className="product-badge product-badge--featured">Featured</span>
            )}
          </div>
          <span className="product-quick-link">
            View product
            <ArrowUpRight aria-hidden="true" size={16} />
          </span>
        </div>
        <div className="product-details">
          <div>
            <p className="product-category">
              {getCategoryName(product.categoryId, categories)}
            </p>
            <h3>{product.name}</h3>
          </div>
          <div className="product-prices">
            <span>{formatPrice(product.price)}</span>
            {isOnSale && <del>{formatPrice(product.originalPrice)}</del>}
          </div>
        </div>
      </Link>
    </motion.article>
  )
}

export default ProductCard
