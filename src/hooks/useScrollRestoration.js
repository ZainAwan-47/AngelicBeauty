import { useReducedMotion } from 'framer-motion'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { motionTransitions } from '../utils/motion.js'

const scrollStoragePrefix = 'angelicpicks-scroll:'

function useScrollRestoration() {
  const location = useLocation()
  const navigationType = useNavigationType()
  const shouldReduceMotion = useReducedMotion()
  const previousPathname = useRef(location.pathname)
  const previousLocationKey = useRef(location.key)
  const pendingFrame = useRef(0)
  const scrollKey = `${scrollStoragePrefix}${location.key}`

  useLayoutEffect(() => {
    if (previousLocationKey.current !== location.key) {
      if (pendingFrame.current) {
        window.cancelAnimationFrame(pendingFrame.current)
        pendingFrame.current = 0
      }
      sessionStorage.setItem(
        `${scrollStoragePrefix}${previousLocationKey.current}`,
        String(window.scrollY),
      )
    }

    const pathChanged = previousPathname.current !== location.pathname
    const directProductRoute =
      location.pathname.startsWith('/products/') &&
      !location.state?.from?.pathname
    let delayedRestoreId

    function restoreScrollPosition() {
      const savedPosition = directProductRoute
        ? null
        : sessionStorage.getItem(scrollKey)
      const top = savedPosition === null ? 0 : Number(savedPosition)

      window.scrollTo({
        top: Number.isFinite(top) ? top : 0,
        left: 0,
        behavior: 'instant',
      })
    }

    if (navigationType === 'POP') {
      restoreScrollPosition()
      if (pathChanged && !directProductRoute) {
        const transitionDelay = shouldReduceMotion
          ? 0
          : motionTransitions.page.duration * 1000 + 60
        delayedRestoreId = window.setTimeout(
          restoreScrollPosition,
          transitionDelay,
        )
      }
    } else if (pathChanged) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }

    previousPathname.current = location.pathname
    previousLocationKey.current = location.key

    return () => window.clearTimeout(delayedRestoreId)
  }, [
    location.key,
    location.pathname,
    location.state,
    navigationType,
    scrollKey,
    shouldReduceMotion,
  ])

  useLayoutEffect(() => {
    const previousScrollRestoration = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'

    return () => {
      window.history.scrollRestoration = previousScrollRestoration
    }
  }, [])

  useEffect(() => {
    function flushScrollPosition() {
      if (pendingFrame.current) {
        window.cancelAnimationFrame(pendingFrame.current)
        pendingFrame.current = 0
      }
      sessionStorage.setItem(scrollKey, String(window.scrollY))
    }

    function saveScrollPosition() {
      if (pendingFrame.current) {
        return
      }
      pendingFrame.current = window.requestAnimationFrame(() => {
        sessionStorage.setItem(scrollKey, String(window.scrollY))
        pendingFrame.current = 0
      })
    }

    window.addEventListener('scroll', saveScrollPosition, { passive: true })
    window.addEventListener('pagehide', flushScrollPosition)

    return () => {
      window.removeEventListener('scroll', saveScrollPosition)
      window.removeEventListener('pagehide', flushScrollPosition)
      if (pendingFrame.current) {
        window.cancelAnimationFrame(pendingFrame.current)
        pendingFrame.current = 0
      }
    }
  }, [scrollKey])
}

export default useScrollRestoration
