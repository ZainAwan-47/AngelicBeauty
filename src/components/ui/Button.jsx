import { motion, useReducedMotion } from 'framer-motion'
import { motionTransitions } from '../../utils/motion.js'

function Button({ children, className = '', variant = 'primary', ...props }) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.button
      className={`button button--${variant} ${className}`.trim()}
      whileHover={shouldReduceMotion ? undefined : { y: -1 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.99 }}
      transition={shouldReduceMotion ? { duration: 0 } : motionTransitions.hover}
      {...props}
    >
      {children}
    </motion.button>
  )
}

export default Button
