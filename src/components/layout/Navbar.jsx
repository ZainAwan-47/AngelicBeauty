import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Menu, Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Container from '../common/Container.jsx'
import BrandLogo from '../common/BrandLogo.jsx'
import SectionLink from '../common/SectionLink.jsx'
import { motionTransitions } from '../../utils/motion.js'

const navigationItems = [
  { label: 'Home', to: '/' },
  { label: 'Shop All', to: '/shop' },
  { label: 'Categories', to: '/categories' },
]

function NavigationLinks({
  onNavigate,
  className = '',
}) {
  const location = useLocation()

  return (
    <nav className={className} aria-label="Main navigation">
      {navigationItems.map((item) => {
        const isCurrent =
          item.to === '/categories'
            ? location.pathname.startsWith('/categories')
            : location.pathname === item.to

        return (
          <SectionLink
            key={item.label}
            className="nav-link"
            to={item.to}
            aria-current={isCurrent ? 'page' : undefined}
            onClick={onNavigate}
          >
            {item.label}
          </SectionLink>
        )
      })}
    </nav>
  )
}

function ProductSearch({
  isMobile,
  onSearchChange,
  onSubmit,
  searchQuery,
  shouldReduceMotion,
}) {
  const mobileAnimation = isMobile
    ? { opacity: 1, y: 0, width: '100%' }
    : { opacity: 1, width: 'min(14rem, 38vw)' }
  const mobileExit = isMobile
    ? { opacity: 0, y: -4, width: '100%' }
    : { opacity: 0, width: 0 }

  return (
    <motion.form
      className={`search-form${isMobile ? ' mobile-search-form' : ''}`}
      role="search"
      initial={
        shouldReduceMotion
          ? false
          : isMobile
            ? { opacity: 0, y: -4, width: '100%' }
            : { opacity: 0, width: 0 }
      }
      animate={mobileAnimation}
      exit={mobileExit}
      transition={shouldReduceMotion ? { duration: 0 } : motionTransitions.navigation}
      onSubmit={onSubmit}
    >
      <input
        type={isMobile ? 'text' : 'search'}
        aria-label="Search products"
        placeholder="Search products"
        value={searchQuery}
        onChange={(event) => onSearchChange(event.target.value)}
      />
    </motion.form>
  )
}

function Navbar({ searchQuery, onSearchChange }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 48rem)').matches,
  )
  const shouldReduceMotion = useReducedMotion()
  const location = useLocation()
  const navigate = useNavigate()
  const closeMenu = () => setIsMenuOpen(false)

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 48rem)')
    const updateIsMobile = (event) => setIsMobile(event.matches)

    mobileQuery.addEventListener('change', updateIsMobile)
    return () => mobileQuery.removeEventListener('change', updateIsMobile)
  }, [])

  function handleSearchSubmit(event) {
    event.preventDefault()
    closeMenu()
    const params = new URLSearchParams(location.search)
    if (searchQuery.trim()) {
      params.set('search', searchQuery.trim())
    } else {
      params.delete('search')
    }
    const queryString = params.toString()
    navigate(`/shop${queryString ? `?${queryString}` : ''}`)
  }

  return (
    <header className="site-header">
      <Container className="navbar">
        <SectionLink className="wordmark" to="/" aria-label="AngelicPicks home" onClick={closeMenu}>
          <BrandLogo />
        </SectionLink>

        <NavigationLinks
          className="desktop-nav"
        />

        <div className="navbar-actions">
          <AnimatePresence initial={false}>
            {isSearchOpen && !isMobile && (
              <ProductSearch
                isMobile={false}
                onSearchChange={onSearchChange}
                onSubmit={handleSearchSubmit}
                searchQuery={searchQuery}
                shouldReduceMotion={shouldReduceMotion}
              />
            )}
          </AnimatePresence>

          <button
            className="icon-button"
            type="button"
            aria-label={isSearchOpen ? 'Close product search' : 'Open product search'}
            aria-expanded={isSearchOpen}
            onClick={() => setIsSearchOpen((open) => !open)}
          >
            {isSearchOpen ? <X aria-hidden="true" /> : <Search aria-hidden="true" />}
          </button>

          <button
            className="icon-button mobile-menu-toggle"
            type="button"
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            {isMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </Container>

      <AnimatePresence initial={false}>
        {isMobile && (isMenuOpen || isSearchOpen) && (
          <motion.div
            className="mobile-nav-panel"
            id="mobile-navigation"
            initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={shouldReduceMotion ? { duration: 0 } : motionTransitions.navigation}
          >
            <Container className="mobile-panel-content">
              <div
                className={`mobile-search-slot${isSearchOpen ? ' is-open' : ''}`}
                aria-hidden={!isSearchOpen}
              >
                <div className="mobile-search-slot-content">
                  <AnimatePresence initial={false}>
                    {isSearchOpen && (
                      <ProductSearch
                        isMobile
                        onSearchChange={onSearchChange}
                        onSubmit={handleSearchSubmit}
                        searchQuery={searchQuery}
                        shouldReduceMotion={shouldReduceMotion}
                      />
                    )}
                  </AnimatePresence>
                </div>
              </div>
              {isMenuOpen && (
                <NavigationLinks
                  className="mobile-nav"
                  onNavigate={closeMenu}
                />
              )}
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Navbar
