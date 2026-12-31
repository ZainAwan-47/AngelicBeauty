import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import WingEmblem from './WingEmblem.jsx'

const brandLetters = Array.from('AngelicPicks')

function BrandIntro() {
  const shouldReduceMotion = useReducedMotion()
  const reduceMotion = Boolean(shouldReduceMotion)
  const [isVisible, setIsVisible] = useState(true)
  const [areWingsOpen, setAreWingsOpen] = useState(false)
  const [isLeaving, setIsLeaving] = useState(false)

  useEffect(() => {
    const openTimer = window.setTimeout(() => setAreWingsOpen(true), reduceMotion ? 0 : 180)
    const dismissTimer = window.setTimeout(
      () => setIsLeaving(true),
      reduceMotion ? 100 : 2250,
    )

    return () => {
      window.clearTimeout(openTimer)
      window.clearTimeout(dismissTimer)
    }
  }, [reduceMotion])

  if (!isVisible) {
    return null
  }

  const isOpen = areWingsOpen || reduceMotion

  return (
    <motion.div
      className="brand-intro"
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: isLeaving ? 0 : 1 }}
      transition={{
        duration: reduceMotion ? 0.12 : isLeaving ? 0.42 : 0.24,
        ease: [0.22, 1, 0.36, 1],
      }}
      onAnimationComplete={() => {
        if (isLeaving) {
          setIsVisible(false)
        }
      }}
      aria-hidden="true"
    >
      <motion.div
        className="brand-intro__composition"
        initial={reduceMotion ? false : { opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.4,
          delay: reduceMotion ? 0 : 0.12,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        <WingEmblem className={`brand-intro__emblem${isOpen ? ' is-open' : ''}`} />
        <h1 className="brand-intro__name">
          <span className="visually-hidden">AngelicPicks</span>
          {brandLetters.map((letter, index) => (
            <motion.span
              key={`${letter}-${index}`}
              className="brand-intro__letter"
              aria-hidden="true"
              initial={reduceMotion ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: isOpen ? 1 : 0, y: isOpen ? 0 : 5 }}
              transition={{
                duration: reduceMotion ? 0 : 0.28,
                delay: reduceMotion ? 0 : 0.67 + index * 0.035,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {letter}
            </motion.span>
          ))}
        </h1>
      </motion.div>
    </motion.div>
  )
}

export default BrandIntro
