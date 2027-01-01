import { motion, useReducedMotion } from 'framer-motion'
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Container from '../../components/common/Container.jsx'
import { CatalogError, CatalogLoading } from '../../components/common/CatalogStates.jsx'
import ProductCard from '../../components/storefront/ProductCard.jsx'
import { motionTransitions } from '../../utils/motion.js'
import {
  isProductAvailable,
  matchesProductSearch,
  sortProducts,
} from '../../utils/catalog.js'
import { formatPrice } from '../../utils/formatters.js'
import useCatalogResource from '../../hooks/useCatalogResource.js'
import {
  fetchActiveCategories,
  fetchVisibleProducts,
} from '../../services/catalogService.js'

const sortOptions = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest First' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
]

const minimumAllowedPrice = 99
const maximumAllowedPrice = 19999
const priceStep = 100

function readPrice(searchParams, key, fallback) {
  const value = Number(searchParams.get(key))
  return Number.isInteger(value) &&
    value >= minimumAllowedPrice &&
    value <= maximumAllowedPrice
    ? value
    : fallback
}

function ShopCatalogPage({ searchQuery, setSearchQuery }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const shouldReduceMotion = useReducedMotion()
  const { data: catalog, error, isLoading } = useCatalogResource(
    async () => {
      const [categories, products] = await Promise.all([
        fetchActiveCategories(),
        fetchVisibleProducts(),
      ])
      return { categories, products }
    },
    [],
  )
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [activeRangeHandle, setActiveRangeHandle] = useState('maximum')
  const activeRangeHandleRef = useRef('maximum')
  const selectedSort = sortOptions.some(
    (option) => option.value === searchParams.get('sort'),
  )
    ? searchParams.get('sort')
    : 'featured'
  const saleOnly = searchParams.get('sale') === 'true'
  const minimumPrice = readPrice(searchParams, 'minPrice', minimumAllowedPrice)
  const maximumPrice = Math.max(
    minimumPrice,
    readPrice(searchParams, 'maxPrice', maximumAllowedPrice),
  )
  const isPriceRangeActive =
    minimumPrice !== minimumAllowedPrice ||
    maximumPrice !== maximumAllowedPrice
  if (isLoading) {
    return <CatalogLoading label="Loading the collection" />
  }
  if (error) {
    return <CatalogError error={error} label="The collection could not be loaded." />
  }

  const categories = catalog.categories
  const visibleProducts = catalog.products.filter((product) => product.isVisible)
  const filteredProducts = visibleProducts.filter(
    (product) =>
      product.price >= minimumPrice &&
      product.price <= maximumPrice &&
      (!saleOnly || (isProductAvailable(product) && product.originalPrice > product.price)) &&
      matchesProductSearch(product, categories, searchQuery),
  )
  const sortedProducts = sortProducts(filteredProducts, selectedSort)
  const activeFilterCount = [
    selectedSort !== 'featured',
    saleOnly,
    isPriceRangeActive,
  ].filter(Boolean).length
  const hasActiveFilters = activeFilterCount > 0
  const minimumPercent =
    ((minimumPrice - minimumAllowedPrice) /
      (maximumAllowedPrice - minimumAllowedPrice)) *
    100
  const maximumPercent =
    ((maximumPrice - minimumAllowedPrice) /
      (maximumAllowedPrice - minimumAllowedPrice)) *
    100

  function updateFilter(name, value, { replace = false } = {}) {
    const nextParams = new URLSearchParams(searchParams)
    if (value) {
      nextParams.set(name, value)
    } else {
      nextParams.delete(name)
    }
    setSearchParams(nextParams, { replace })
  }

  function handleSearchChange(value) {
    setSearchQuery(value)
    updateFilter('search', value.trim(), { replace: true })
  }

  function updatePriceHandle(handle, rawValue) {
    const value = Math.min(
      maximumAllowedPrice,
      Math.max(
        minimumAllowedPrice,
        minimumAllowedPrice +
          Math.round((rawValue - minimumAllowedPrice) / priceStep) * priceStep,
      ),
    )

    if (handle === 'minimum') {
      const nextValue = Math.min(value, maximumPrice)
      updateFilter(
        'minPrice',
        nextValue === minimumAllowedPrice ? '' : String(nextValue),
        { replace: true },
      )
      return
    }

    const nextValue = Math.max(value, minimumPrice)
    updateFilter(
      'maxPrice',
      nextValue === maximumAllowedPrice ? '' : String(nextValue),
      { replace: true },
    )
  }

  function setActiveHandle(handle) {
    activeRangeHandleRef.current = handle
    setActiveRangeHandle(handle)
  }

  function handleRangePointerDown(event) {
    event.preventDefault()
    const track = event.currentTarget
    const trackBounds = track.getBoundingClientRect()
    const position = Math.min(
      1,
      Math.max(0, (event.clientX - trackBounds.left) / trackBounds.width),
    )
    const clickedHandle = event.target
      .closest('[data-range-handle]')
      ?.getAttribute('data-range-handle')
    const minimumPosition =
      (minimumPrice - minimumAllowedPrice) /
      (maximumAllowedPrice - minimumAllowedPrice)
    const maximumPosition =
      (maximumPrice - minimumAllowedPrice) /
      (maximumAllowedPrice - minimumAllowedPrice)
    const minimumDistance = Math.abs(position - minimumPosition)
    const maximumDistance = Math.abs(position - maximumPosition)
    let handle = clickedHandle ?? activeRangeHandleRef.current

    if (
      minimumPrice === maximumPrice &&
      Math.abs(position - minimumPosition) > 0.01
    ) {
      handle = position < minimumPosition ? 'minimum' : 'maximum'
    } else if (Math.abs(minimumDistance - maximumDistance) >= 0.01) {
      handle = minimumDistance < maximumDistance ? 'minimum' : 'maximum'
    }

    setActiveHandle(handle)
    track.setPointerCapture(event.pointerId)
    updatePriceHandle(
      handle,
      minimumAllowedPrice +
        position * (maximumAllowedPrice - minimumAllowedPrice),
    )
  }

  function handleRangePointerMove(event) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
      return
    }

    const trackBounds = event.currentTarget.getBoundingClientRect()
    const position = Math.min(
      1,
      Math.max(0, (event.clientX - trackBounds.left) / trackBounds.width),
    )
    updatePriceHandle(
      activeRangeHandleRef.current,
      minimumAllowedPrice +
        position * (maximumAllowedPrice - minimumAllowedPrice),
    )
  }

  function handleRangeKeyDown(handle, event) {
    const currentValue = handle === 'minimum' ? minimumPrice : maximumPrice
    const step =
      event.key === 'PageUp' || event.key === 'PageDown'
        ? priceStep * 10
        : priceStep
    let nextValue = currentValue

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowUp':
        nextValue += step
        break
      case 'ArrowLeft':
      case 'ArrowDown':
        nextValue -= step
        break
      case 'PageUp':
        nextValue += step
        break
      case 'PageDown':
        nextValue -= step
        break
      case 'Home':
        nextValue = handle === 'minimum' ? minimumAllowedPrice : minimumPrice
        break
      case 'End':
        nextValue = handle === 'minimum' ? maximumPrice : maximumAllowedPrice
        break
      default:
        return
    }

    event.preventDefault()
    updatePriceHandle(handle, nextValue)
  }

  function clearFilters() {
    const nextParams = new URLSearchParams()
    if (searchQuery.trim()) {
      nextParams.set('search', searchQuery.trim())
    }
    setSearchParams(nextParams)
  }

  const emptyHeading = searchQuery.trim()
    ? 'No products match your search.'
    : saleOnly && !isPriceRangeActive
      ? 'There are no pieces on sale right now.'
      : isPriceRangeActive
        ? 'No products in this price range.'
        : 'No products match these filters.'

  return (
    <motion.div
      className="catalog-page"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : motionTransitions.entrance}
    >
      <section className="catalog-heading">
        <Container>
          <p className="eyebrow">The AngelicPicks collection</p>
          <h1>Shop all</h1>
          <p className="catalog-description">
            A considered edit of beauty essentials, chosen for your everyday rituals.
          </p>
        </Container>
      </section>

      <section className="catalog-content" aria-label="Product catalog">
        <Container>
          <div className="catalog-toolbar">
            <p className="catalog-count" aria-live="polite">
              {sortedProducts.length} {sortedProducts.length === 1 ? 'product' : 'products'}
            </p>
            <label className="catalog-search">
              <Search aria-hidden="true" size={17} />
              <input
                type="text"
                aria-label="Search the catalog"
                placeholder="Search products"
                value={searchQuery}
                onChange={(event) => handleSearchChange(event.target.value)}
              />
              {searchQuery && (
                <button
                  className="catalog-clear-search"
                  type="button"
                  aria-label="Clear search"
                  onClick={() => handleSearchChange('')}
                >
                  <X aria-hidden="true" size={16} />
                </button>
              )}
            </label>
            <button
              className="catalog-filter-toggle"
              type="button"
              aria-expanded={isFilterOpen}
              aria-controls="catalog-filter-panel"
              onClick={() => setIsFilterOpen((open) => !open)}
            >
              <SlidersHorizontal aria-hidden="true" size={17} />
              Filter &amp; Sort
              {activeFilterCount > 0 && (
                <span className="filter-count">{activeFilterCount}</span>
              )}
              <ChevronDown
                className={isFilterOpen ? 'is-rotated' : ''}
                aria-hidden="true"
                size={17}
              />
            </button>
          </div>

          <div
            className={`catalog-filter-panel${isFilterOpen ? ' is-open' : ''}`}
            id="catalog-filter-panel"
            aria-hidden={!isFilterOpen}
          >
            <div className="catalog-filter-inner">
              <fieldset className="catalog-sort-filter">
                <legend>Sort by</legend>
                <div className="sort-options">
                  {sortOptions.map((option) => (
                    <label
                      className={`sort-option${selectedSort === option.value ? ' is-selected' : ''}`}
                      key={option.value}
                    >
                      <input
                        type="radio"
                        name="catalog-sort"
                        value={option.value}
                        checked={selectedSort === option.value}
                        onChange={() =>
                          updateFilter(
                            'sort',
                            option.value === 'featured' ? '' : option.value,
                          )
                        }
                      />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className="sale-filter">
                <input
                  type="checkbox"
                  checked={saleOnly}
                  onChange={(event) =>
                    updateFilter('sale', event.target.checked ? 'true' : '')
                  }
                />
                <span>Sale</span>
              </label>

              <fieldset className="price-filter">
                <legend>Price range</legend>
                <p className="price-filter-values" aria-live="polite">
                  {formatPrice(minimumPrice)} – {formatPrice(maximumPrice)}
                </p>
                <div className="range-slider">
                  <div
                    className="range-slider-track"
                    style={{
                      '--range-min': `${minimumPercent}%`,
                      '--range-max': `${maximumPercent}%`,
                    }}
                    onPointerDown={handleRangePointerDown}
                    onPointerMove={handleRangePointerMove}
                  >
                    <div
                      className={`range-slider-thumb range-slider-thumb--minimum${activeRangeHandle === 'minimum' ? ' is-active' : ''}`}
                      data-range-handle="minimum"
                      role="slider"
                      tabIndex={0}
                      aria-label="Minimum price"
                      aria-valuemin={minimumAllowedPrice}
                      aria-valuemax={maximumPrice}
                      aria-valuenow={minimumPrice}
                      aria-valuetext={formatPrice(minimumPrice)}
                      onFocus={() => setActiveHandle('minimum')}
                      onKeyDown={(event) =>
                        handleRangeKeyDown('minimum', event)
                      }
                    >
                      <span className="range-slider-thumb-knob" />
                    </div>
                    <div
                      className={`range-slider-thumb range-slider-thumb--maximum${activeRangeHandle === 'maximum' ? ' is-active' : ''}`}
                      data-range-handle="maximum"
                      role="slider"
                      tabIndex={0}
                      aria-label="Maximum price"
                      aria-valuemin={minimumPrice}
                      aria-valuemax={maximumAllowedPrice}
                      aria-valuenow={maximumPrice}
                      aria-valuetext={formatPrice(maximumPrice)}
                      onFocus={() => setActiveHandle('maximum')}
                      onKeyDown={(event) =>
                        handleRangeKeyDown('maximum', event)
                      }
                    >
                      <span className="range-slider-thumb-knob" />
                    </div>
                  </div>
                </div>
              </fieldset>

              <button
                className="clear-filter-button"
                type="button"
                disabled={!hasActiveFilters}
                onClick={clearFilters}
              >
                Clear All
              </button>
            </div>
          </div>

          {sortedProducts.length > 0 ? (
            <div className="product-grid catalog-product-grid">
              {sortedProducts.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  categories={categories}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <div className="catalog-empty-state" role="status">
              <h2>{emptyHeading}</h2>
              <p>
                Try adjusting your filters, or return to the full collection.
              </p>
              {hasActiveFilters && (
                <button className="text-button" type="button" onClick={clearFilters}>
                  Clear all filters
                </button>
              )}
              {searchQuery.trim() && (
                <button
                  className="text-button"
                  type="button"
                  onClick={() => handleSearchChange('')}
                >
                  Clear search
                </button>
              )}
            </div>
          )}
        </Container>
      </section>
    </motion.div>
  )
}

export default ShopCatalogPage
