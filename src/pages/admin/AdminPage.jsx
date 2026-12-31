import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Archive,
  ChevronLeft,
  ChevronRight,
  Edit3,
  ImagePlus,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import Container from '../../components/common/Container.jsx'
import HomepageManager from '../../components/admin/HomepageManager.jsx'
import {
  bulkDeleteProducts,
  bulkUpdateProducts,
  countCategoryProducts,
  createCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  fetchAdminCatalog,
  removeCatalogImageIfUnreferenced,
  updateCategory,
  updateProduct,
  uploadCatalogImage,
} from '../../services/adminService.js'
import { invalidateCatalogCache } from '../../services/catalogService.js'

const emptyProduct = {
  id: '', name: '', slug: '', description: '', price: '', originalPrice: '',
  categoryId: '', mainImageUrl: '', imageUrls: [], isAvailable: true,
  isVisible: true, isFeatured: false, isBannerEligible: false,
  displayOrder: 0,
  stockIndicatorEnabled: false,
  stockQuantity: '',
  stockColor: 'green',
  customStockColor: '',
}

const emptyCategory = {
  id: '', name: '', slug: '', imageUrl: '', imageAlt: '',
  displayOrder: 0, isActive: true,
}

function toSlug(value) {
  return value.toLocaleLowerCase().trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function normalizeProduct(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description ?? '',
    price: String(row.price),
    originalPrice: row.original_price == null ? '' : String(row.original_price),
    categoryId: row.category_id,
    mainImageUrl: row.main_image_url ?? '',
    imageUrls: row.image_urls ?? [],
    isAvailable: row.is_available,
    isVisible: row.is_visible,
    isFeatured: row.is_featured,
    isBannerEligible: row.is_banner_eligible,
    displayOrder: row.display_order ?? 0,
    stockIndicatorEnabled: Boolean(row.stock_indicator_enabled),
    stockQuantity:
      row.stock_quantity === null || row.stock_quantity === undefined
        ? ''
        : String(row.stock_quantity),
    stockColor: ['green', 'orange', 'red'].includes(row.stock_color)
      ? row.stock_color
      : row.stock_color
        ? 'custom'
        : 'green',
    customStockColor:
      row.stock_color && !['green', 'orange', 'red'].includes(row.stock_color)
        ? row.stock_color
        : '',
  }
}

function normalizeCategory(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    imageUrl: row.image_url ?? '',
    imageAlt: row.image_alt ?? '',
    displayOrder: row.display_order ?? 0,
    isActive: row.is_active,
  }
}

function AdminPage() {
  const [activeTab, setActiveTab] = useState('products')
  const [catalog, setCatalog] = useState({ categories: [], products: [] })
  const [isLoading, setIsLoading] = useState(true)
  const [notice, setNotice] = useState(null)
  const [productModal, setProductModal] = useState(null)
  const [categoryModal, setCategoryModal] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [availabilityFilter, setAvailabilityFilter] = useState('all')
  const [visibilityFilter, setVisibilityFilter] = useState('all')
  const [featuredFilter, setFeaturedFilter] = useState('all')
  const [saleFilter, setSaleFilter] = useState('all')
  const [sort, setSort] = useState('order')
  const [selectedIds, setSelectedIds] = useState([])
  const [bulkCategory, setBulkCategory] = useState('')
  const [page, setPage] = useState(1)
  const pageSize = 20

  useEffect(() => {
    let isActive = true
    fetchAdminCatalog()
      .then((nextCatalog) => {
        if (isActive) setCatalog(nextCatalog)
      })
      .catch((error) => {
        if (isActive) setNotice({ type: 'error', text: error.message })
      })
      .finally(() => {
        if (isActive) setIsLoading(false)
      })
    return () => {
      isActive = false
    }
  }, [])

  async function reloadCatalog() {
    const nextCatalog = await fetchAdminCatalog()
    setCatalog(nextCatalog)
    invalidateCatalogCache()
  }

  const showNotice = useCallback((type, text) => {
    setNotice({ type, text })
  }, [])

  const stats = useMemo(() => ({
    totalProducts: catalog.products.length,
    visibleProducts: catalog.products.filter((item) => item.is_visible).length,
    hiddenProducts: catalog.products.filter((item) => !item.is_visible).length,
    availableProducts: catalog.products.filter((item) => item.is_available).length,
    unavailableProducts: catalog.products.filter((item) => !item.is_available).length,
    featuredProducts: catalog.products.filter((item) => item.is_featured).length,
    totalCategories: catalog.categories.length,
  }), [catalog])

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase()
    const result = catalog.products.filter((product) => {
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
    return [...result].sort((first, second) => {
      if (sort === 'name') return first.name.localeCompare(second.name)
      if (sort === 'price-low') return first.price - second.price
      if (sort === 'price-high') return second.price - first.price
      if (sort === 'newest') return new Date(second.created_at) - new Date(first.created_at)
      return (first.display_order ?? 0) - (second.display_order ?? 0)
    })
  }, [catalog.products, search, categoryFilter, availabilityFilter, visibilityFilter, featuredFilter, saleFilter, sort])

  const pageCount = Math.max(1, Math.ceil(filteredProducts.length / pageSize))
  const pageProducts = filteredProducts.slice((page - 1) * pageSize, page * pageSize)
  const allPageSelected = pageProducts.length > 0 &&
    pageProducts.every((product) => selectedIds.includes(product.id))

  function openProduct(row = null) {
    setProductModal(row ? normalizeProduct(row) : { ...emptyProduct, imageUrls: [] })
  }

  function openCategory(row = null) {
    setCategoryModal(row ? normalizeCategory(row) : { ...emptyCategory })
  }

  function resetPageAndSet(setter, value) {
    setPage(1)
    setter(value)
  }

  function clearProductFilters() {
    setSearch('')
    setCategoryFilter('')
    setAvailabilityFilter('all')
    setVisibilityFilter('all')
    setFeaturedFilter('all')
    setSaleFilter('all')
    setSort('order')
    setPage(1)
  }

  function validateProduct(form) {
    const price = Number(form.price)
    const originalPrice = form.originalPrice === '' ? null : Number(form.originalPrice)
    if (!form.name.trim()) return 'Product name is required.'
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) return 'Enter a valid lowercase slug.'
    if (!form.categoryId) return 'Select a category.'
    if (!Number.isFinite(price) || price < 0) return 'Selling price must be zero or greater.'
    if (originalPrice != null && (!Number.isFinite(originalPrice) || originalPrice < price)) {
      return 'Original price must not be lower than the selling price.'
    }
    if (!form.mainImageUrl) return 'Add at least one product image.'
    if (form.stockIndicatorEnabled) {
      const stockQuantity = Number(form.stockQuantity)
      if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
        return 'Remaining quantity must be a whole number zero or greater.'
      }
      if (form.stockColor === 'custom') {
        if (!/^#[0-9a-f]{6}$/i.test(form.customStockColor)) {
          return 'Enter a valid custom stock color, such as #2F7D4A.'
        }
      }
    }
    return null
  }

  async function saveProduct(event) {
    event.preventDefault()
    const form = productModal
    const validationError = validateProduct(form)
    if (validationError) return showNotice('error', validationError)
    if (isSaving) return
    setIsSaving(true)
    const oldProduct = catalog.products.find((item) => item.id === form.id)
    const imageUrls = [form.mainImageUrl, ...form.imageUrls.filter((url) => url !== form.mainImageUrl)]
    const payload = {
      id: form.slug,
      name: form.name.trim(),
      slug: form.slug,
      description: form.description.trim(),
      price: Number(form.price),
      original_price: form.originalPrice === '' ? null : Number(form.originalPrice),
      category_id: form.categoryId,
      main_image_url: form.mainImageUrl,
      image_urls: imageUrls,
      is_available: form.isAvailable,
      is_visible: form.isVisible,
      is_featured: form.isFeatured,
      is_banner_eligible: form.isBannerEligible,
      display_order: Number(form.displayOrder) || 0,
      stock_indicator_enabled: form.stockIndicatorEnabled,
      stock_quantity: form.stockIndicatorEnabled ? Number(form.stockQuantity) : null,
      stock_color: form.stockIndicatorEnabled
        ? form.stockColor === 'custom'
          ? form.customStockColor
          : form.stockColor
        : null,
    }
    try {
      if (form.id) await updateProduct(form.id, payload)
      else await createProduct(payload)
      await reloadCatalog()
      if (oldProduct) {
        for (const url of [oldProduct.main_image_url, ...(oldProduct.image_urls ?? [])]) {
          if (!imageUrls.includes(url)) await removeCatalogImageIfUnreferenced(url)
        }
      }
      setProductModal(null)
      showNotice('success', form.id ? 'Product updated.' : 'Product created.')
    } catch (error) {
      showNotice('error', error.message)
    } finally {
      setIsSaving(false)
    }
  }

  async function confirmDeleteProduct(product) {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return
    if (isSaving) return
    setIsSaving(true)
    try {
      await deleteProduct(product.id)
      await reloadCatalog()
      for (const url of [product.main_image_url, ...(product.image_urls ?? [])]) {
        await removeCatalogImageIfUnreferenced(url)
      }
      setSelectedIds((ids) => ids.filter((id) => id !== product.id))
      showNotice('success', 'Product deleted.')
    } catch (error) {
      showNotice('error', error.message)
    } finally {
      setIsSaving(false)
    }
  }

  async function uploadProductImage(event) {
    const file = event.target.files?.[0]
    if (!file || !productModal) return
    setUploadingImage(true)
    try {
      const result = await uploadCatalogImage(file, 'products', productModal.slug || 'product')
      setProductModal((form) => ({
        ...form,
        mainImageUrl: form.mainImageUrl || result.url,
        imageUrls: [...form.imageUrls, result.url],
      }))
      showNotice('success', 'Image uploaded.')
    } catch (error) {
      showNotice('error', error.message)
    } finally {
      setUploadingImage(false)
      event.target.value = ''
    }
  }

  function validateCategory(form) {
    if (!form.name.trim()) return 'Category name is required.'
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) return 'Enter a valid lowercase slug.'
    if (!form.imageUrl) return 'Add a category image.'
    return null
  }

  async function saveCategory(event) {
    event.preventDefault()
    const form = categoryModal
    const validationError = validateCategory(form)
    if (validationError) return showNotice('error', validationError)
    if (isSaving) return
    setIsSaving(true)
    const payload = {
      id: form.slug,
      name: form.name.trim(),
      slug: form.slug,
      image_url: form.imageUrl,
      image_alt: form.imageAlt.trim(),
      display_order: Number(form.displayOrder) || 0,
      is_active: form.isActive,
    }
    const oldCategory = catalog.categories.find((item) => item.id === form.id)
    try {
      if (form.id) await updateCategory(form.id, payload)
      else await createCategory(payload)
      await reloadCatalog()
      if (oldCategory?.image_url && oldCategory.image_url !== form.imageUrl) {
        await removeCatalogImageIfUnreferenced(oldCategory.image_url)
      }
      setCategoryModal(null)
      showNotice('success', form.id ? 'Category updated.' : 'Category created.')
    } catch (error) {
      showNotice('error', error.message)
    } finally {
      setIsSaving(false)
    }
  }

  async function uploadCategoryImage(event) {
    const file = event.target.files?.[0]
    if (!file || !categoryModal) return
    setUploadingImage(true)
    try {
      const result = await uploadCatalogImage(file, 'categories', categoryModal.slug || 'category')
      setCategoryModal((form) => ({ ...form, imageUrl: result.url }))
      showNotice('success', 'Category image uploaded.')
    } catch (error) {
      showNotice('error', error.message)
    } finally {
      setUploadingImage(false)
      event.target.value = ''
    }
  }

  async function confirmDeleteCategory(category) {
    try {
      const count = await countCategoryProducts(category.id)
      if (count > 0) {
        showNotice('error',
          `Cannot delete "${category.name}" because ${count} product${count === 1 ? ' is' : 's are'} associated with it.`,
        )
        return
      }
      if (!window.confirm(`Delete category "${category.name}"?`)) return
      await deleteCategory(category.id)
      await reloadCatalog()
      if (category.image_url) await removeCatalogImageIfUnreferenced(category.image_url)
      showNotice('success', 'Category deleted.')
    } catch (error) {
      showNotice('error', error.message)
    }
  }

  async function applyBulk(updates) {
    if (selectedIds.length === 0) return showNotice('error', 'Select at least one product.')
    if (isSaving) return
    setIsSaving(true)
    try {
      await bulkUpdateProducts(selectedIds, updates)
      await reloadCatalog()
      showNotice('success', `${selectedIds.length} products updated.`)
      setSelectedIds([])
    } catch (error) {
      showNotice('error', error.message)
    } finally {
      setIsSaving(false)
    }
  }

  async function confirmBulkDelete() {
    if (selectedIds.length === 0) return
    if (!window.confirm(`Delete ${selectedIds.length} selected products? This cannot be undone.`)) return
    if (isSaving) return
    setIsSaving(true)
    try {
      const deleted = catalog.products.filter((item) => selectedIds.includes(item.id))
      await bulkDeleteProducts(selectedIds)
      await reloadCatalog()
      for (const product of deleted) {
        for (const url of [product.main_image_url, ...(product.image_urls ?? [])]) {
          await removeCatalogImageIfUnreferenced(url)
        }
      }
      setSelectedIds([])
      showNotice('success', 'Selected products deleted.')
    } catch (error) {
      showNotice('error', error.message)
    } finally {
      setIsSaving(false)
    }
  }

  function toggleAllPage() {
    setSelectedIds((ids) => allPageSelected
      ? ids.filter((id) => !pageProducts.some((product) => product.id === id))
      : [...new Set([...ids, ...pageProducts.map((product) => product.id)])],
    )
  }

  return (
    <div className="admin-page">
      <Container>
        <div className="admin-heading">
          <div>
            <p className="eyebrow">AngelicPicks administration</p>
            <h1>Catalog management</h1>
          </div>
          {activeTab !== 'homepage' && (
            <button
              className="button button--primary"
              type="button"
              onClick={() => activeTab === 'products' ? openProduct() : openCategory()}
            >
              <Plus aria-hidden="true" size={17} />
              {activeTab === 'products' ? 'Add product' : 'Add category'}
            </button>
          )}
        </div>

        {notice && (
          <div
            className={`admin-notice admin-notice--${notice.type}`}
            role={notice.type === 'error' ? 'alert' : 'status'}
          >
            <span>{notice.text}</span>
            <button type="button" aria-label="Dismiss" onClick={() => setNotice(null)}>
              <X aria-hidden="true" size={16} />
            </button>
          </div>
        )}

        <section className="admin-stats" aria-label="Catalog statistics">
          {[
            ['Total products', stats.totalProducts],
            ['Visible', stats.visibleProducts],
            ['Hidden', stats.hiddenProducts],
            ['Available', stats.availableProducts],
            ['Unavailable', stats.unavailableProducts],
            ['Featured', stats.featuredProducts],
            ['Categories', stats.totalCategories],
          ].map(([label, value]) => (
            <article className="admin-stat-card" key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </article>
          ))}
        </section>

        <div className="admin-tabs" role="tablist" aria-label="Catalog sections">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'products'}
            className={activeTab === 'products' ? 'is-active' : ''}
            onClick={() => setActiveTab('products')}
          >
            Products
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'categories'}
            className={activeTab === 'categories' ? 'is-active' : ''}
            onClick={() => setActiveTab('categories')}
          >
            Categories
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'homepage'}
            className={activeTab === 'homepage' ? 'is-active' : ''}
            onClick={() => setActiveTab('homepage')}
          >
            Homepage Management
          </button>
        </div>

        {isLoading ? (
          <p className="catalog-loading" role="status">Loading catalog</p>
        ) : activeTab === 'products' ? (
          <section className="admin-section" aria-label="Product management">
            <div className="admin-filters">
              <label className="admin-search">
                <Search aria-hidden="true" size={17} />
                <input
                  type="search"
                  placeholder="Search name or slug"
                  value={search}
                  onChange={(event) => resetPageAndSet(setSearch, event.target.value)}
                />
              </label>
              <select value={categoryFilter} onChange={(event) => resetPageAndSet(setCategoryFilter, event.target.value)} aria-label="Filter category">
                <option value="">All categories</option>
                {catalog.categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
              <select value={availabilityFilter} onChange={(event) => resetPageAndSet(setAvailabilityFilter, event.target.value)} aria-label="Filter availability">
                <option value="all">Any availability</option>
                <option value="available">Available</option>
                <option value="unavailable">Unavailable</option>
              </select>
              <select value={visibilityFilter} onChange={(event) => resetPageAndSet(setVisibilityFilter, event.target.value)} aria-label="Filter visibility">
                <option value="all">Any visibility</option>
                <option value="visible">Visible</option>
                <option value="hidden">Hidden</option>
              </select>
              <select value={featuredFilter} onChange={(event) => resetPageAndSet(setFeaturedFilter, event.target.value)} aria-label="Filter featured">
                <option value="all">Any featured status</option>
                <option value="featured">Featured</option>
                <option value="not-featured">Not featured</option>
              </select>
              <select value={saleFilter} onChange={(event) => resetPageAndSet(setSaleFilter, event.target.value)} aria-label="Filter sale">
                <option value="all">Any sale status</option>
                <option value="sale">Sale</option>
                <option value="regular">Regular price</option>
              </select>
              <select value={sort} onChange={(event) => resetPageAndSet(setSort, event.target.value)} aria-label="Sort products">
                <option value="order">Display order</option>
                <option value="name">Name</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="newest">Newest</option>
              </select>
              <button
                className="admin-clear-filters"
                type="button"
                onClick={clearProductFilters}
              >
                Clear All Filters
              </button>
            </div>

            {selectedIds.length > 0 && (
              <div className="admin-bulk-bar" aria-live="polite">
                <strong>{selectedIds.length} selected</strong>
                <button type="button" onClick={() => applyBulk({ is_visible: true })}>Show</button>
                <button type="button" onClick={() => applyBulk({ is_visible: false })}>Hide</button>
                <button type="button" onClick={() => applyBulk({ is_available: true })}>Available</button>
                <button type="button" onClick={() => applyBulk({ is_available: false })}>Unavailable</button>
                <button type="button" onClick={() => applyBulk({ is_featured: true })}>Feature</button>
                <button type="button" onClick={() => applyBulk({ is_featured: false })}>Unfeature</button>
                <select
                  value={bulkCategory}
                  onChange={(event) => setBulkCategory(event.target.value)}
                  aria-label="Bulk category"
                >
                  <option value="">Move to category...</option>
                  {catalog.categories.map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!bulkCategory}
                  onClick={() => applyBulk({ category_id: bulkCategory })}
                >
                  Apply
                </button>
                <button className="admin-bulk-delete" type="button" onClick={confirmBulkDelete}>
                  <Trash2 aria-hidden="true" size={15} /> Delete
                </button>
              </div>
            )}

            {filteredProducts.length === 0 ? (
              <div className="catalog-empty-state" role="status">
                <h2>No products match these filters.</h2>
                <p>Adjust the filters or create a new product.</p>
              </div>
            ) : (
              <>
                <div className="admin-table-wrap">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>
                          <input
                            type="checkbox"
                            checked={allPageSelected}
                            onChange={toggleAllPage}
                            aria-label="Select all products on this page"
                          />
                        </th>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Status</th>
                        <th>Order</th>
                        <th><span className="visually-hidden">Actions</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {pageProducts.map((product) => (
                        <tr key={product.id}>
                          <td>
                            <input
                              type="checkbox"
                              checked={selectedIds.includes(product.id)}
                              onChange={(event) => setSelectedIds((ids) =>
                                event.target.checked
                                  ? [...ids, product.id]
                                  : ids.filter((id) => id !== product.id),
                              )}
                              aria-label={`Select ${product.name}`}
                            />
                          </td>
                          <td>
                            <div className="admin-product-cell">
                              {product.main_image_url ? (
                                <img src={product.main_image_url} alt="" />
                              ) : (
                                <span className="admin-image-placeholder">
                                  <Archive aria-hidden="true" size={16} />
                                </span>
                              )}
                              <div>
                                <strong>{product.name}</strong>
                                <span>{product.slug}</span>
                              </div>
                            </div>
                          </td>
                          <td>{product.categories?.name ?? 'Unavailable'}</td>
                          <td>
                            PKR {Number(product.price).toLocaleString('en-PK')}
                            {product.original_price != null && product.original_price > product.price && (
                              <del>PKR {Number(product.original_price).toLocaleString('en-PK')}</del>
                            )}
                          </td>
                          <td>
                            <span className={`admin-status${product.is_visible ? '' : ' is-muted'}`}>
                              {product.is_visible ? 'Visible' : 'Hidden'}
                            </span>
                            <span className={`admin-status${product.is_available ? '' : ' is-muted'}`}>
                              {product.is_available ? 'Available' : 'Sold out'}
                            </span>
                          </td>
                          <td>{product.display_order}</td>
                          <td>
                            <div className="admin-row-actions">
                              <button type="button" aria-label={`Edit ${product.name}`} onClick={() => openProduct(product)}>
                                <Edit3 aria-hidden="true" size={16} />
                              </button>
                              <button type="button" aria-label={`Delete ${product.name}`} onClick={() => confirmDeleteProduct(product)}>
                                <Trash2 aria-hidden="true" size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="admin-pagination">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((value) => value - 1)}
                  >
                    <ChevronLeft aria-hidden="true" size={16} />
                  </button>
                  <span>Page {page} of {pageCount}</span>
                  <button
                    type="button"
                    disabled={page >= pageCount}
                    onClick={() => setPage((value) => value + 1)}
                  >
                    <ChevronRight aria-hidden="true" size={16} />
                  </button>
                </div>
              </>
            )}
          </section>
        ) : activeTab === 'homepage' ? (
          <HomepageManager catalog={catalog} onNotice={showNotice} />
        ) : (
          <section className="admin-category-grid" aria-label="Category management">
            {catalog.categories.map((category) => (
              <article className="admin-category-card" key={category.id}>
                {category.image_url ? (
                  <img src={category.image_url} alt={category.image_alt || ''} />
                ) : (
                  <span className="admin-image-placeholder">
                    <Archive aria-hidden="true" size={20} />
                  </span>
                )}
                <div>
                  <strong>{category.name}</strong>
                  <span>{category.slug}</span>
                  <span>{category.is_active ? 'Active' : 'Inactive'} · Order {category.display_order}</span>
                </div>
                <div className="admin-row-actions">
                  <button type="button" aria-label={`Edit ${category.name}`} onClick={() => openCategory(category)}>
                    <Edit3 aria-hidden="true" size={16} />
                  </button>
                  <button type="button" aria-label={`Delete ${category.name}`} onClick={() => confirmDeleteCategory(category)}>
                    <Trash2 aria-hidden="true" size={16} />
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}
      </Container>
      {productModal && (
        <div className="admin-modal-backdrop" role="presentation">
          <section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="product-modal-title">
            <div className="admin-modal-heading">
              <div>
                <p className="eyebrow">Product details</p>
                <h2 id="product-modal-title">{productModal.id ? 'Edit product' : 'Add product'}</h2>
              </div>
              <button type="button" aria-label="Close" onClick={() => setProductModal(null)}>
                <X aria-hidden="true" size={18} />
              </button>
            </div>
            <form onSubmit={saveProduct}>
              <div className="admin-form-grid">
                <label>
                  Name
                  <input
                    value={productModal.name}
                    onChange={(event) => setProductModal((form) => ({
                      ...form,
                      name: event.target.value,
                      slug: form.id ? form.slug : toSlug(event.target.value),
                    }))}
                    required
                  />
                </label>
                <label>
                  Slug
                  <input
                    value={productModal.slug}
                    onChange={(event) => setProductModal((form) => ({
                      ...form,
                      slug: toSlug(event.target.value),
                    }))}
                    required
                  />
                </label>
                <label className="admin-form-full">
                  Description
                  <textarea
                    value={productModal.description}
                    onChange={(event) => setProductModal((form) => ({
                      ...form,
                      description: event.target.value,
                    }))}
                  />
                </label>
                <label>
                  Price (PKR)
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={productModal.price}
                    onChange={(event) => setProductModal((form) => ({
                      ...form,
                      price: event.target.value,
                    }))}
                    required
                  />
                </label>
                <label>
                  Original price (PKR)
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={productModal.originalPrice}
                    onChange={(event) => setProductModal((form) => ({
                      ...form,
                      originalPrice: event.target.value,
                    }))}
                  />
                </label>
                <label>
                  Category
                  <select
                    value={productModal.categoryId}
                    onChange={(event) => setProductModal((form) => ({
                      ...form,
                      categoryId: event.target.value,
                    }))}
                    required
                  >
                    <option value="">Select category</option>
                    {catalog.categories.map((category) => (
                      <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Display order
                  <input
                    type="number"
                    step="1"
                    value={productModal.displayOrder}
                    onChange={(event) => setProductModal((form) => ({
                      ...form,
                      displayOrder: event.target.value,
                    }))}
                  />
                </label>
              </div>
              <div className="admin-toggle-grid">
                {[
                  ['isAvailable', 'Available'],
                  ['isVisible', 'Visible'],
                  ['isFeatured', 'Featured'],
                  ['isBannerEligible', 'Banner eligible'],
                ].map(([field, label]) => (
                  <label className="admin-toggle" key={field}>
                    <input
                      type="checkbox"
                      checked={productModal[field]}
                      onChange={(event) => setProductModal((form) => ({
                        ...form,
                        [field]: event.target.checked,
                      }))}
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
              <fieldset className="admin-stock-settings">
                <legend>Remaining stock indicator</legend>
                <label className="admin-toggle">
                  <input
                    type="checkbox"
                    checked={productModal.stockIndicatorEnabled}
                    onChange={(event) => setProductModal((form) => ({
                      ...form,
                      stockIndicatorEnabled: event.target.checked,
                    }))}
                  />
                  <span>Enable stock indicator</span>
                </label>
                {productModal.stockIndicatorEnabled && (
                  <div className="admin-stock-fields">
                    <label>
                      Remaining quantity
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={productModal.stockQuantity}
                        onChange={(event) => setProductModal((form) => ({
                          ...form,
                          stockQuantity: event.target.value,
                        }))}
                      />
                    </label>
                    <label>
                      Indicator color
                      <select
                        value={productModal.stockColor}
                        onChange={(event) => setProductModal((form) => ({
                          ...form,
                          stockColor: event.target.value,
                        }))}
                      >
                        <option value="green">Green</option>
                        <option value="orange">Orange</option>
                        <option value="red">Red</option>
                        <option value="custom">Custom color</option>
                      </select>
                    </label>
                    {productModal.stockColor === 'custom' && (
                      <label>
                        Custom hex color
                        <input
                          type="color"
                          value={/^#[0-9a-f]{6}$/i.test(productModal.customStockColor)
                            ? productModal.customStockColor
                            : '#2f7d4a'}
                          onChange={(event) => setProductModal((form) => ({
                            ...form,
                            customStockColor: event.target.value,
                          }))}
                        />
                      </label>
                    )}
                  </div>
                )}
              </fieldset>
              <div className="admin-image-editor">
                <div className="admin-image-editor-heading">
                  <div>
                    <strong>Product images</strong>
                    <span>JPEG, PNG or WebP · 5 MB maximum</span>
                  </div>
                  <label className="admin-upload-button">
                    <Upload aria-hidden="true" size={16} />
                    {uploadingImage ? 'Uploading...' : 'Upload'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={uploadProductImage}
                      disabled={uploadingImage}
                    />
                  </label>
                </div>
                <div className="admin-image-list">
                  {[productModal.mainImageUrl, ...productModal.imageUrls
                    .filter((url) => url !== productModal.mainImageUrl)]
                    .filter(Boolean)
                    .map((url, index) => (
                      <div className="admin-image-preview" key={url}>
                        <img src={url} alt={`Product image ${index + 1}`} />
                        {index === 0 && <span>Main image</span>}
                        {index > 0 && (
                          <button
                            type="button"
                            onClick={() => setProductModal((form) => ({
                              ...form,
                              mainImageUrl: url,
                            }))}
                          >
                            Make main
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setProductModal((form) => {
                            const remaining = form.imageUrls.filter((item) => item !== url)
                            return {
                              ...form,
                              imageUrls: remaining,
                              mainImageUrl: form.mainImageUrl === url
                                ? remaining[0] ?? ''
                                : form.mainImageUrl,
                            }
                          })}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                </div>
              </div>
              <div className="admin-modal-actions">
                <button className="button button--secondary" type="button" onClick={() => setProductModal(null)}>
                  Cancel
                </button>
                <button className="button button--primary" type="submit" disabled={isSaving}>
                  {isSaving ? 'Saving...' : productModal.id ? 'Save changes' : 'Create product'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {categoryModal && (
        <div className="admin-modal-backdrop" role="presentation">
          <section className="admin-modal admin-modal--category" role="dialog" aria-modal="true" aria-labelledby="category-modal-title">
            <div className="admin-modal-heading">
              <div>
                <p className="eyebrow">Category details</p>
                <h2 id="category-modal-title">{categoryModal.id ? 'Edit category' : 'Add category'}</h2>
              </div>
              <button type="button" aria-label="Close" onClick={() => setCategoryModal(null)}>
                <X aria-hidden="true" size={18} />
              </button>
            </div>
            <form onSubmit={saveCategory}>
              <div className="admin-form-grid">
                <label>
                  Name
                  <input
                    value={categoryModal.name}
                    onChange={(event) => setCategoryModal((form) => ({
                      ...form,
                      name: event.target.value,
                      slug: form.id ? form.slug : toSlug(event.target.value),
                    }))}
                    required
                  />
                </label>
                <label>
                  Slug
                  <input
                    value={categoryModal.slug}
                    onChange={(event) => setCategoryModal((form) => ({
                      ...form,
                      slug: toSlug(event.target.value),
                    }))}
                    required
                  />
                </label>
                <label>
                  Display order
                  <input
                    type="number"
                    value={categoryModal.displayOrder}
                    onChange={(event) => setCategoryModal((form) => ({
                      ...form,
                      displayOrder: event.target.value,
                    }))}
                  />
                </label>
                <label>
                  Image alt text
                  <input
                    value={categoryModal.imageAlt}
                    onChange={(event) => setCategoryModal((form) => ({
                      ...form,
                      imageAlt: event.target.value,
                    }))}
                  />
                </label>
                <label className="admin-toggle">
                  <input
                    type="checkbox"
                    checked={categoryModal.isActive}
                    onChange={(event) => setCategoryModal((form) => ({
                      ...form,
                      isActive: event.target.checked,
                    }))}
                  />
                  <span>Active</span>
                </label>
              </div>
              <div className="admin-image-editor">
                <div className="admin-image-editor-heading">
                  <div>
                    <strong>Category image</strong>
                    <span>JPEG, PNG or WebP · 5 MB maximum</span>
                  </div>
                  <label className="admin-upload-button">
                    <ImagePlus aria-hidden="true" size={16} />
                    {uploadingImage ? 'Uploading...' : 'Upload'}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={uploadCategoryImage}
                      disabled={uploadingImage}
                    />
                  </label>
                </div>
                {categoryModal.imageUrl && (
                  <div className="admin-category-preview">
                    <img src={categoryModal.imageUrl} alt="" />
                  </div>
                )}
              </div>
              <div className="admin-modal-actions">
                <button className="button button--secondary" type="button" onClick={() => setCategoryModal(null)}>
                  Cancel
                </button>
                <button className="button button--primary" type="submit" disabled={isSaving}>
                  {isSaving ? 'Saving...' : categoryModal.id ? 'Save changes' : 'Create category'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

export default AdminPage

