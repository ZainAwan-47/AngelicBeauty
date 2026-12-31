import { useEffect, useMemo, useState } from 'react'
import {
  Flame,
  GripVertical,
  Search,
  Sparkles,
  Star,
  Tag,
  TrendingUp,
  X,
} from 'lucide-react'
import {
  createHomepageSection,
  deleteHomepageSection,
  fetchAdminHomepageSections,
  replaceHomepageSectionProducts,
  updateHomepageSection,
} from '../../services/adminService.js'
import { invalidateCatalogCache } from '../../services/catalogService.js'

const iconOptions = [
  { value: 'none', label: 'No icon', Icon: null },
  { value: 'flame', label: 'Flame', Icon: Flame },
  { value: 'trending', label: 'Trending', Icon: TrendingUp },
  { value: 'star', label: 'Star', Icon: Star },
  { value: 'sparkles', label: 'Sparkles', Icon: Sparkles },
  { value: 'tag', label: 'Tag', Icon: Tag },
]

const builtInHeadings = [
  'Trending Now',
  'Best Sellers',
  'New Arrivals',
  'Featured Picks',
  'Popular Choices',
]

function HomepageManager({ catalog, onNotice }) {
  const [sections, setSections] = useState([])
  const [memberships, setMemberships] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [editor, setEditor] = useState(null)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [availabilityFilter, setAvailabilityFilter] = useState('all')
  const [visibilityFilter, setVisibilityFilter] = useState('all')
  const [featuredFilter, setFeaturedFilter] = useState('all')
  const [saleFilter, setSaleFilter] = useState('all')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    let isActive = true
    fetchAdminHomepageSections()
      .then((data) => {
        if (!isActive) return
        setSections(data.sections)
        setMemberships(data.memberships)
      })
      .catch((error) => onNotice('error', error.message))
      .finally(() => {
        if (isActive) setIsLoading(false)
      })
    return () => {
      isActive = false
    }
  }, [onNotice])

  async function reload() {
    const data = await fetchAdminHomepageSections()
    setSections(data.sections)
    setMemberships(data.memberships)
  }

  function openEditor(section = null) {
    const existingProductIds = section
      ? memberships
        .filter((membership) => membership.section_id === section.id)
        .sort((first, second) => first.display_order - second.display_order)
        .map((membership) => membership.product_id)
      : []
    setEditor({
      id: section?.id ?? null,
      heading: section?.heading ?? 'Trending Now',
      icon: section?.icon ?? 'none',
      isActive: section?.is_active ?? true,
      displayOrder: section?.display_order ?? sections.length,
      productIds: existingProductIds,
    })
  }

  const eligibleProductMap = useMemo(
    () => new Map(catalog.products.map((product) => [product.id, product])),
    [catalog.products],
  )

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    return catalog.products.filter((product) => {
      if (query && !`${product.name} ${product.slug}`.toLocaleLowerCase().includes(query)) return false
      if (categoryFilter && product.category_id !== categoryFilter) return false
      if (availabilityFilter === 'available' && !product.is_available) return false
      if (availabilityFilter === 'unavailable' && product.is_available) return false
      if (visibilityFilter === 'visible' && !product.is_visible) return false
      if (visibilityFilter === 'hidden' && product.is_visible) return false
      if (featuredFilter === 'featured' && !product.is_featured) return false
      if (featuredFilter === 'not-featured' && product.is_featured) return false
      if (saleFilter === 'sale' &&
        !(product.original_price != null && product.original_price > product.price)) return false
      if (saleFilter === 'regular' &&
        product.original_price != null && product.original_price > product.price) return false
      return true
    })
  }, [
    catalog.products,
    search,
    categoryFilter,
    availabilityFilter,
    visibilityFilter,
    featuredFilter,
    saleFilter,
  ])

  function toggleProduct(productId) {
    setEditor((current) => {
      if (!current) return current
      const isSelected = current.productIds.includes(productId)
      return {
        ...current,
        productIds: isSelected
          ? current.productIds.filter((id) => id !== productId)
          : [...current.productIds, productId],
      }
    })
  }

  function moveProduct(productId, direction) {
    setEditor((current) => {
      if (!current) return current
      const currentIndex = current.productIds.indexOf(productId)
      const nextIndex = currentIndex + direction
      if (currentIndex < 0 || nextIndex < 0 || nextIndex >= current.productIds.length) {
        return current
      }
      const nextIds = [...current.productIds]
      ;[nextIds[currentIndex], nextIds[nextIndex]] =
        [nextIds[nextIndex], nextIds[currentIndex]]
      return { ...current, productIds: nextIds }
    })
  }

  function clearPickerFilters() {
    setSearch('')
    setCategoryFilter('')
    setAvailabilityFilter('all')
    setVisibilityFilter('all')
    setFeaturedFilter('all')
    setSaleFilter('all')
  }

  async function handleSave(event) {
    event.preventDefault()
    if (!editor.heading.trim()) {
      onNotice('error', 'Enter a homepage section heading.')
      return
    }
    if (isSaving) return
    setIsSaving(true)
    try {
      const payload = {
        heading: editor.heading.trim(),
        icon: editor.icon,
        is_active: editor.isActive,
        display_order: Number(editor.displayOrder) || 0,
      }
      let sectionId = editor.id
      if (sectionId) {
        await updateHomepageSection(sectionId, payload)
      } else {
        const section = await createHomepageSection(payload)
        sectionId = section.id
      }
      await replaceHomepageSectionProducts(sectionId, editor.productIds)
      invalidateCatalogCache()
      await reload()
      setEditor(null)
      onNotice('success', editor.id ? 'Homepage section updated.' : 'Homepage section created.')
    } catch (error) {
      onNotice('error', error.message)
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(section) {
    if (!window.confirm(`Delete the "${section.heading}" homepage section?`)) return
    try {
      await deleteHomepageSection(section.id)
      invalidateCatalogCache()
      await reload()
      onNotice('success', 'Homepage section deleted.')
    } catch (error) {
      onNotice('error', error.message)
    }
  }

  if (isLoading) {
    return <p className="catalog-loading" role="status">Loading homepage sections</p>
  }

  return (
    <section className="homepage-manager" aria-label="Homepage management">
      <div className="homepage-manager-heading">
        <div>
          <p className="eyebrow">Homepage showcase</p>
          <h2>Homepage sections</h2>
        </div>
        <button className="button button--primary" type="button" onClick={() => openEditor()}>
          <Star aria-hidden="true" size={16} /> Add section
        </button>
      </div>

      {sections.length === 0 ? (
        <div className="catalog-empty-state" role="status">
          <h2>No homepage showcase sections have been created.</h2>
          <p>The homepage will use its existing six-product fallback until a section is added.</p>
        </div>
      ) : (
        <div className="homepage-section-list">
          {[...sections]
            .sort((first, second) => first.display_order - second.display_order)
            .map((section) => {
              const selectedCount = memberships.filter(
                (membership) => membership.section_id === section.id,
              ).length
              return (
                <article className="homepage-section-card" key={section.id}>
                  <div className="homepage-section-card-title">
                    <GripVertical aria-hidden="true" size={16} />
                    <div>
                      <strong>{section.heading}</strong>
                      <span>{section.is_active ? 'Active' : 'Inactive'} · Order {section.display_order} · {selectedCount} products</span>
                    </div>
                  </div>
                  <div className="admin-row-actions">
                    <button type="button" aria-label={`Edit ${section.heading}`} onClick={() => openEditor(section)}>
                      <Star aria-hidden="true" size={16} />
                    </button>
                    <button type="button" aria-label={`Delete ${section.heading}`} onClick={() => handleDelete(section)}>
                      <X aria-hidden="true" size={16} />
                    </button>
                  </div>
                </article>
              )
            })}
        </div>
      )}

      {editor && (
        <div className="admin-modal-backdrop" role="presentation">
          <section className="admin-modal homepage-section-modal" role="dialog" aria-modal="true" aria-labelledby="homepage-section-title">
            <div className="admin-modal-heading">
              <div>
                <p className="eyebrow">Homepage section</p>
                <h2 id="homepage-section-title">{editor.id ? 'Edit section' : 'Add section'}</h2>
              </div>
              <button type="button" aria-label="Close" onClick={() => setEditor(null)}>
                <X aria-hidden="true" size={18} />
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="homepage-section-fields">
                <label>
                  Heading
                  <input
                    list="homepage-heading-options"
                    value={editor.heading}
                    onChange={(event) => setEditor((value) => ({ ...value, heading: event.target.value }))}
                    required
                  />
                  <datalist id="homepage-heading-options">
                    {builtInHeadings.map((heading) => (
                      <option key={heading} value={heading} />
                    ))}
                  </datalist>
                </label>
                <label>
                  Display order
                  <input
                    type="number"
                    step="1"
                    value={editor.displayOrder}
                    onChange={(event) => setEditor((value) => ({ ...value, displayOrder: event.target.value }))}
                  />
                </label>
                <label className="admin-toggle">
                  <input
                    type="checkbox"
                    checked={editor.isActive}
                    onChange={(event) => setEditor((value) => ({ ...value, isActive: event.target.checked }))}
                  />
                  <span>Active</span>
                </label>
              </div>

              <fieldset className="homepage-icon-picker">
                <legend>Section icon</legend>
                {iconOptions.map(({ value, label, Icon }) => (
                  <label key={value} className={editor.icon === value ? 'is-selected' : ''}>
                    <input
                      type="radio"
                      name="homepage-icon"
                      value={value}
                      checked={editor.icon === value}
                      onChange={(event) => setEditor((current) => ({ ...current, icon: event.target.value }))}
                    />
                    {Icon ? <Icon aria-hidden="true" size={18} /> : <span aria-hidden="true">—</span>}
                    <span>{label}</span>
                  </label>
                ))}
              </fieldset>

              <div className="homepage-product-picker">
                <div className="homepage-picker-filters">
                  <label className="admin-search">
                    <Search aria-hidden="true" size={17} />
                    <input
                      type="search"
                      placeholder="Search name or slug"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                    />
                  </label>
                  <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                    <option value="">All categories</option>
                    {catalog.categories.map((category) => (
                      <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                  </select>
                  <select value={availabilityFilter} onChange={(event) => setAvailabilityFilter(event.target.value)}>
                    <option value="all">Any availability</option>
                    <option value="available">Available</option>
                    <option value="unavailable">Unavailable</option>
                  </select>
                  <select value={visibilityFilter} onChange={(event) => setVisibilityFilter(event.target.value)}>
                    <option value="all">Any visibility</option>
                    <option value="visible">Visible</option>
                    <option value="hidden">Hidden</option>
                  </select>
                  <select value={featuredFilter} onChange={(event) => setFeaturedFilter(event.target.value)}>
                    <option value="all">Any featured status</option>
                    <option value="featured">Featured</option>
                    <option value="not-featured">Not featured</option>
                  </select>
                  <select value={saleFilter} onChange={(event) => setSaleFilter(event.target.value)}>
                    <option value="all">Any sale status</option>
                    <option value="sale">Sale</option>
                    <option value="regular">Regular price</option>
                  </select>
                  <button type="button" onClick={clearPickerFilters}>Clear filters</button>
                </div>

                <div className="homepage-picker-columns">
                  <div className="homepage-picker-list">
                    <h3>Available products</h3>
                    {filteredProducts.map((product) => {
                      const selected = editor.productIds.includes(product.id)
                      return (
                        <button
                          type="button"
                          className={selected ? 'is-selected' : ''}
                          key={product.id}
                          onClick={() => toggleProduct(product.id)}
                        >
                          {product.main_image_url && (
                            <img src={product.main_image_url} alt="" />
                          )}
                          <span>
                            <strong>{product.name}</strong>
                            <small>{product.slug}</small>
                          </span>
                          <span>{selected ? 'Selected' : 'Select'}</span>
                        </button>
                      )
                    })}
                  </div>

                  <div className="homepage-picker-selected">
                    <h3>Selected · {editor.productIds.length}</h3>
                    {editor.productIds.length === 0 ? (
                      <p>No products selected.</p>
                    ) : (
                      editor.productIds.map((productId, index) => {
                        const product = eligibleProductMap.get(productId)
                        if (!product) return null
                        return (
                          <div key={productId}>
                            <span>{index + 1}</span>
                            {product.main_image_url && <img src={product.main_image_url} alt="" />}
                            <strong>{product.name}</strong>
                            <button type="button" onClick={() => moveProduct(productId, -1)} aria-label="Move earlier">↑</button>
                            <button type="button" onClick={() => moveProduct(productId, 1)} aria-label="Move later">↓</button>
                            <button type="button" onClick={() => toggleProduct(productId)} aria-label="Remove product">×</button>
                          </div>
                        )
                      })
                    )}
                  </div>
                </div>
              </div>

              <div className="admin-modal-actions">
                <button className="button button--secondary" type="button" onClick={() => setEditor(null)}>Cancel</button>
                <button className="button button--primary" type="submit" disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save section'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </section>
  )
}

export default HomepageManager
