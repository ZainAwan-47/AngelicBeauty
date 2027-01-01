import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Flame, Sparkles, Star, Tag, TrendingUp } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { motionTransitions } from '../../utils/motion.js'
import { formatPrice } from '../../utils/formatters.js'
import { getCategoryName, isProductAvailable } from '../../utils/catalog.js'
import createProductNavigationState from '../../utils/productNavigation.js'

function ProductCard({ product, categories, index = 0 }) {
  const shouldReduceMotion = useReducedMotion()
  const location = useLocation()
  const isAvailable = isProductAvailable(product)
  const isOnSale = product.originalPrice > product.price
  const manualBadgeIcons = {
    flame: Flame,
    trending: TrendingUp,
    star: Star,
    sparkles: Sparkles,
    tag: Tag,
  }
  const ManualBadgeIcon = manualBadgeIcons[product.manualBadgeIcon]

  function rememberOrigin() {
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(
        `angelicpicks-origin:${location.pathname}${location.search}`,
        String(window.scrollY),
      )
    }
  }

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
        onClick={rememberOrigin}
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
            {!isAvailable ? (
              <span className="product-badge product-badge--unavailable">Sold out</span>
            ) : ManualBadgeIcon ? (
              <span className="product-badge product-badge--manual" aria-label={`${product.manualBadgeIcon} badge`}>
                <ManualBadgeIcon aria-hidden="true" size={14} />
              </span>
            ) : isOnSale ? (
              <span className="product-badge">Sale</span>
            ) : product.isFeatured ? (
              <span className="product-badge product-badge--featured">Featured</span>
            ) : null}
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
        <span
          className={`product-card-availability${isAvailable ? '' : ' is-unavailable'}`}
        >
          {isAvailable ? 'Available' : 'Sold out'}
        </span>
        {product.stockIndicatorEnabled &&
          Number.isInteger(product.stockQuantity) &&
          product.stockQuantity >= 0 && (
            <span
              className="stock-indicator"
              style={{ '--stock-color': product.stockColor || '#2f7d4a' }}
            >
              {product.stockQuantity} left
            </span>
          )}
      </Link>
    </motion.article>
  )
}

export default ProductCard
