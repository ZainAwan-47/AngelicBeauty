import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import Container from '../common/Container.jsx'
import { motionTransitions } from '../../utils/motion.js'
import { isProductAvailable } from '../../utils/catalog.js'
import ProductCard from './ProductCard.jsx'

const sectionHeadings = [
  'Trending Now',
  'You Might Like',
  'The Beauty Edit',
  'Worth Discovering',
  'Curated for You',
]

const headingStorageKey = 'angelic-beauty-home-heading'

function selectHeading() {
  const previousHeading = window.sessionStorage.getItem(headingStorageKey)
  const availableHeadings = sectionHeadings.filter(
    (heading) => heading !== previousHeading,
  )
  const heading =
    availableHeadings[Math.floor(Math.random() * availableHeadings.length)]

  return heading
}

function selectProducts(products, count) {
  const eligibleProducts = products.filter(
    (product) => product.isVisible && isProductAvailable(product),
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

function FeaturedProducts({ products, categories, sections = [] }) {
  const shouldReduceMotion = useReducedMotion()
  const [visibleProducts] = useState(() => selectProducts(products, 6))
  const [heading] = useState(selectHeading)

  useEffect(() => {
    window.sessionStorage.setItem(headingStorageKey, heading)
  }, [heading])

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
        {sections.length > 0 ? (
          <div className="homepage-showcase-sections">
            {sections.map((section) => {
              return (
                <section className="homepage-showcase-section" key={section.id}>
                  <div className="showcase-section-heading">
                    <h3>{section.heading}</h3>
                  </div>
                  {section.products.length > 0 ? (
                    <div className="product-grid featured-product-grid">
                      {section.products.slice(0, 6).map((product, index) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          categories={categories}
                          index={index}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="empty-search" role="status">
                      New pieces are on their way for this collection.
                    </p>
                  )}
                </section>
              )
            })}
          </div>
        ) : (
          <>
            <div className="section-heading">
              <div>
                <p className="eyebrow">Selected for you</p>
                <h2 id="featured-title">{heading}</h2>
              </div>
              <p className="section-intro">
                A small collection of everyday favourites and thoughtful discoveries.
              </p>
            </div>
            {visibleProducts.length > 0 ? (
              <div className="product-grid featured-product-grid">
                {visibleProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    categories={categories}
                    index={index}
                  />
                ))}
              </div>
            ) : (
              <p className="empty-search" role="status">
                New pieces are on their way. Please explore the full collection.
              </p>
            )}
          </>
        )}
      </Container>
    </motion.section>
  )
}

export default FeaturedProducts
