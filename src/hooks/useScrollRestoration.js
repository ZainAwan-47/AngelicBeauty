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
  const previousRouteKey = useRef(`${location.pathname}${location.search}`)
  const pendingFrame = useRef(0)
  const routeKey = `${scrollStoragePrefix}${location.pathname}${location.search}`

  useLayoutEffect(() => {
    const nextRouteKey = `${location.pathname}${location.search}`
    if (previousRouteKey.current !== nextRouteKey) {
      if (pendingFrame.current) {
        window.cancelAnimationFrame(pendingFrame.current)
        pendingFrame.current = 0
      }
      sessionStorage.setItem(
        `${scrollStoragePrefix}${previousRouteKey.current}`,
        String(window.scrollY),
      )
    }

    const pathChanged = previousPathname.current !== location.pathname
    let delayedRestoreId
    let lateRestoreId
    let finalRestoreId
    let secondRestoreFrame
    const savedPosition = navigationType === 'POP'
      ? sessionStorage.getItem(
          `angelicpicks-origin:${location.pathname}${location.search}`,
        )
      : null

    function restoreScrollPosition() {
      if (savedPosition === null) return
      const top = Number(savedPosition)
      window.scrollTo({
        top: Number.isFinite(top) ? top : 0,
        left: 0,
        behavior: 'instant',
      })
    }

    if (navigationType === 'POP') {
      if (savedPosition !== null) {
        secondRestoreFrame = window.requestAnimationFrame(() => {
          restoreScrollPosition()
        })
        const transitionDelay = shouldReduceMotion
          ? 0
          : motionTransitions.page.duration * 1000 + 60
        delayedRestoreId = window.setTimeout(
          restoreScrollPosition,
          transitionDelay,
        )
        lateRestoreId = window.setTimeout(
          restoreScrollPosition,
          180,
        )
        finalRestoreId = window.setTimeout(
          restoreScrollPosition,
          650,
        )
      } else if (pathChanged) {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
      }
    } else if (pathChanged) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }

    previousPathname.current = location.pathname
    previousRouteKey.current = nextRouteKey

    return () => {
      window.clearTimeout(delayedRestoreId)
      window.clearTimeout(lateRestoreId)
      window.clearTimeout(finalRestoreId)
      if (secondRestoreFrame) {
        window.cancelAnimationFrame(secondRestoreFrame)
      }
    }
  }, [
    location.key,
    location.pathname,
    location.search,
    location.state,
    navigationType,
    routeKey,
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
      sessionStorage.setItem(routeKey, String(window.scrollY))
    }

    function saveScrollPosition() {
      if (pendingFrame.current) {
        return
      }
      pendingFrame.current = window.requestAnimationFrame(() => {
        sessionStorage.setItem(routeKey, String(window.scrollY))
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
  }, [routeKey])
}

export default useScrollRestoration
