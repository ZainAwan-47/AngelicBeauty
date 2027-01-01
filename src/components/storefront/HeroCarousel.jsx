import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Container from '../common/Container.jsx'
import { motionTransitions } from '../../utils/motion.js'
import { formatPrice } from '../../utils/formatters.js'
import { getCategoryName, isProductAvailable } from '../../utils/catalog.js'
import createProductNavigationState from '../../utils/productNavigation.js'

const autoplayDelay = 6500

function selectBannerProducts(products, count) {
  const eligibleProducts = products.filter(
    (product) =>
      product.isVisible &&
      product.isBannerEligible &&
      isProductAvailable(product),
  )

  for (let index = eligibleProducts.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    ;[eligibleProducts[index], eligibleProducts[randomIndex]] = [
      eligibleProducts[randomIndex],
      eligibleProducts[index],
    ]
  }

  return eligibleProducts.slice(0, count)
}

function HeroCarousel({ products, categories }) {
  const [slides] = useState(() => selectBannerProducts(products, 3))
  const [activeIndex, setActiveIndex] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const shouldReduceMotion = useReducedMotion()
  const location = useLocation()
  const activeProduct = slides[activeIndex]

  useEffect(() => {
    if (shouldReduceMotion || isHovered || isPaused || slides.length < 2) {
      return undefined
    }

    const intervalId = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % slides.length)
    }, autoplayDelay)

    return () => window.clearInterval(intervalId)
  }, [isHovered, isPaused, shouldReduceMotion, slides.length])

  function showPrevious() {
    setActiveIndex((index) => (index - 1 + slides.length) % slides.length)
  }

  function showNext() {
    setActiveIndex((index) => (index + 1) % slides.length)
  }

  function handleSwipeEnd(_event, info) {
    if (info.offset.x < -60 || info.velocity.x < -500) {
      showNext()
    } else if (info.offset.x > 60 || info.velocity.x > 500) {
      showPrevious()
    }
  }

  if (!activeProduct) {
    return null
  }

  return (
    <section
      className="hero-section"
      aria-label="Featured products"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Container className="hero-container">
        <div className="hero-carousel">
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              className="hero-slide"
              key={activeProduct.id}
              initial={shouldReduceMotion ? false : { opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: -18 }}
              transition={shouldReduceMotion ? { duration: 0 } : motionTransitions.page}
              drag={shouldReduceMotion ? false : 'x'}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.12}
              onDragEnd={handleSwipeEnd}
            >
              <div className="hero-copy">
                <p className="eyebrow">A considered beauty edit</p>
                <h1>{activeProduct.name}</h1>
                <p className="hero-description">{activeProduct.description}</p>
                <p className="hero-price">{formatPrice(activeProduct.price)}</p>
                <Link
                  className="button button--primary hero-cta"
                  to={`/products/${activeProduct.id}`}
                  state={createProductNavigationState(location)}
                  onClick={() => {
                    if (typeof window !== 'undefined') {
                      window.sessionStorage.setItem(
                        `angelicpicks-origin:${location.pathname}${location.search}`,
                        String(window.scrollY),
                      )
                    }
                  }}
                >
                  Explore Now
                  <ArrowUpRight aria-hidden="true" size={17} />
                </Link>
              </div>

              <motion.div
                className="hero-image-frame"
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 1.025 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={shouldReduceMotion ? { duration: 0 } : motionTransitions.entrance}
              >
                <img
                  className="hero-image"
                  src={activeProduct.image}
                  alt={activeProduct.name}
                  fetchPriority="high"
                  draggable="false"
                />
                <span className="hero-image-caption">
                  AngelicPicks / {getCategoryName(activeProduct.categoryId, categories)}
                </span>
              </motion.div>
            </motion.article>
          </AnimatePresence>

          <div className="hero-controls">
            <div className="hero-pagination" aria-label="Choose a featured product">
              {slides.map((product, index) => (
                <button
                  className={`pagination-dot${index === activeIndex ? ' is-active' : ''}`}
                  key={product.id}
                  type="button"
                  aria-label={`Show featured product ${index + 1}: ${product.name}`}
                  aria-current={index === activeIndex ? 'true' : undefined}
                  onClick={() => setActiveIndex(index)}
                />
              ))}
            </div>

            <div className="hero-control-actions">
              <span className="hero-count">
                {String(activeIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
              </span>
              <button
                className="icon-button hero-pause-button"
                type="button"
                aria-label={isPaused ? 'Resume featured product rotation' : 'Pause featured product rotation'}
                onClick={() => setIsPaused((paused) => !paused)}
              >
                {isPaused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
              </button>
              <button
                className="icon-button"
                type="button"
                aria-label="Previous featured product"
                onClick={showPrevious}
              >
                <ArrowLeft aria-hidden="true" />
              </button>
              <button
                className="icon-button"
                type="button"
                aria-label="Next featured product"
                onClick={showNext}
              >
                <ArrowRight aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}

export default HeroCarousel
