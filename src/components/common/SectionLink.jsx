import { useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'

function SectionLink({ to, onClick, ...props }) {
  const shouldReduceMotion = useReducedMotion()

  function handleClick(event) {
    onClick?.(event)
    if (event.defaultPrevented) {
      return
    }

    const targetId = new URL(to, window.location.origin).hash.slice(1)
    window.requestAnimationFrame(() => {
      if (targetId) {
        document.getElementById(decodeURIComponent(targetId))?.scrollIntoView({
          behavior: shouldReduceMotion ? 'instant' : 'smooth',
        })
      } else {
        window.scrollTo({
          top: 0,
          behavior: shouldReduceMotion ? 'instant' : 'smooth',
        })
      }
    })
  }

  return <Link to={to} onClick={handleClick} {...props} />
}

export default SectionLink
