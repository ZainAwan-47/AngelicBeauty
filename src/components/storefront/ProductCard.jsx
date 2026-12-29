import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import SectionLink from '../common/SectionLink.jsx'
import { motionTransitions } from '../../utils/motion.js'
import { formatPrice } from '../../utils/formatters.js'

function ProductCard({ product, index = 0 }) {
  const shouldReduceMotion = useReducedMotion()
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
      <div className="product-image-wrap">
        <img
          className="product-image"
          src={product.image}
          alt={product.name}
          loading="lazy"
        />
        <div className="product-badges">
          {isOnSale &&           <span className="product-badge">Sale</span>}
          {product.isFeatured && <span className="product-badge product-badge--featured">Featured</span>}
        </div>
        <SectionLink
          className="product-quick-link"
          to={`/#${product.id}`}
          aria-label={`View ${product.name}`}
        >
          View product
          <ArrowUpRight aria-hidden="true" size={16} />
        </SectionLink>
      </div>
      <div className="product-details">
        <div>
          <p className="product-category">{product.category}</p>
          <h3>{product.name}</h3>
        </div>
        <div className="product-prices">
          <span>{formatPrice(product.price)}</span>
          {isOnSale && <del>{formatPrice(product.originalPrice)}</del>}
        </div>
      </div>
    </motion.article>
  )
}

export default ProductCard
