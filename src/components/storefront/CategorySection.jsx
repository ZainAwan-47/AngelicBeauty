import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import Container from '../common/Container.jsx'
import SectionLink from '../common/SectionLink.jsx'
import { motionTransitions } from '../../utils/motion.js'

function CategorySection({
  categories,
  eyebrow = 'Find your ritual',
  title = 'Explore the edit',
  description = 'Thoughtful essentials for the moments that make a routine your own.',
}) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.section
      className="content-section category-section"
      id="categories"
      aria-labelledby="categories-title"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={shouldReduceMotion ? { duration: 0 } : motionTransitions.entrance}
    >
      <Container>
        <div className="section-heading">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h1 id="categories-title">{title}</h1>
          </div>
          <p className="section-intro">{description}</p>
        </div>

        <div className="category-grid">
          {categories.map((category, index) => (
            <motion.article
              className="category-card"
              key={category.id}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { ...motionTransitions.entrance, delay: index * 0.06 }
              }
            >
              <SectionLink
                className="category-link"
                to={`/categories/${encodeURIComponent(category.id)}`}
                aria-label={`Explore ${category.name}`}
              >
                <div className="category-image-wrap">
                  <motion.img
                    className="category-image"
                    src={category.image}
                    alt={category.imageAlt}
                    loading="lazy"
                    whileHover={shouldReduceMotion ? undefined : { scale: 1.035 }}
                    transition={motionTransitions.hover}
                  />
                </div>
                <span className="category-card-title">
                  {category.name}
                  <ArrowUpRight aria-hidden="true" size={17} />
                </span>
              </SectionLink>
            </motion.article>
          ))}
        </div>
      </Container>
    </motion.section>
  )
}

export default CategorySection
