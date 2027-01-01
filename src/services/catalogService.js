import { supabase, supabaseConfigurationError } from '../lib/supabaseClient.js'
import { isProductAvailable } from '../utils/catalog.js'

const cache = new Map()
const cacheDuration = 60 * 1000

export function invalidateCatalogCache() {
  cache.clear()
}

function readCache(key) {
  const entry = cache.get(key)
  if (entry && Date.now() - entry.createdAt < cacheDuration) {
    return entry.value
  }
  cache.delete(key)
  return null
}

function writeCache(key, value) {
  cache.set(key, { createdAt: Date.now(), value })
  return value
}

function getSupabaseOrThrow() {
  if (supabaseConfigurationError) {
    throw new Error(supabaseConfigurationError)
  }
  return supabase
}

function normalizeCategory(category) {
  return {
    id: category.slug ?? category.id,
    name: category.name,
    image: category.image_url ?? '',
    imageAlt: category.image_alt ?? category.name,
  }
}

function normalizeProduct(product) {
  const imageUrls = Array.isArray(product.image_urls)
    ? product.image_urls
    : []
  const additionalImages = product.main_image_url
    ? imageUrls.filter((imageUrl) => imageUrl !== product.main_image_url)
    : imageUrls

  return {
    id: product.slug ?? product.id,
    name: product.name,
    description: product.description ?? '',
    price: Number(product.price),
    originalPrice:
      product.original_price === null
        ? undefined
        : Number(product.original_price),
    categoryId: product.category_slug ?? product.category_id,
    image: product.main_image_url ?? '',
    images: additionalImages,
    isFeatured: Boolean(product.is_featured),
    isBannerEligible: Boolean(product.is_banner_eligible),
    isAvailable: Boolean(product.is_available),
    isVisible: Boolean(product.is_visible),
    displayOrder: Number(product.display_order ?? 0),
    stockIndicatorEnabled: Boolean(product.stock_indicator_enabled),
    stockQuantity:
      product.stock_quantity === null || product.stock_quantity === undefined
        ? null
        : Number(product.stock_quantity),
    stockColor: product.stock_color ?? null,
    createdAt: product.created_at,
  }
}

export async function fetchActiveCategories() {
  const key = 'active-categories'
  const cached = readCache(key)
  if (cached) {
    return cached
  }

  const client = getSupabaseOrThrow()
  const { data, error } = await client
    .from('categories')
    .select('id, name, slug, image_url, image_alt, display_order')
    .eq('is_active', true)
    .order('display_order', { ascending: true })

  if (error) {
    throw new Error(`Unable to load categories: ${error.message}`)
  }

  return writeCache(key, (data ?? []).map(normalizeCategory))
}

export async function fetchVisibleProducts() {
  const key = 'visible-products'
  const cached = readCache(key)
  if (cached) {
    return cached
  }

  const client = getSupabaseOrThrow()
  const { data, error } = await client
    .from('products')
    .select(`
      id,
      name,
      slug,
      description,
      price,
      original_price,
      category_id,
      main_image_url,
      image_urls,
      is_featured,
      is_banner_eligible,
      is_available,
      is_visible,
      display_order,
      stock_indicator_enabled,
      stock_quantity,
      stock_color,
      created_at,
      categories ( slug )
    `)
    .eq('is_visible', true)
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(`Unable to load products: ${error.message}`)
  }

  const products = (data ?? []).map((product) => normalizeProduct({
    ...product,
    category_slug: product.categories?.slug ?? product.category_id,
  }))

  return writeCache(key, products)
}

export async function fetchFeaturedProducts() {
  const products = await fetchVisibleProducts()
  return products.filter(
    (product) =>
      product.isFeatured &&
      isProductAvailable(product) &&
      product.isVisible,
  )
}

export async function fetchProductsByCategory(categoryId) {
  const categories = await fetchActiveCategories()
  const category = categories.find((item) => item.id === categoryId)
  if (!category) {
    return null
  }

  const products = await fetchVisibleProducts()
  return {
    category,
    products: products.filter((product) => product.categoryId === categoryId),
  }
}

export async function fetchProductByIdentifier(identifier) {
  const client = getSupabaseOrThrow()
  const { data, error } = await client
    .from('products')
    .select(`
      id,
      name,
      slug,
      description,
      price,
      original_price,
      category_id,
      main_image_url,
      image_urls,
      is_featured,
      is_banner_eligible,
      is_available,
      is_visible,
      display_order,
      stock_indicator_enabled,
      stock_quantity,
      stock_color,
      created_at,
      categories ( slug )
    `)
    .eq('is_visible', true)
    .or(`id.eq.${identifier},slug.eq.${identifier}`)
    .limit(1)
    .maybeSingle()

  if (error) {
    throw new Error(`Unable to load product: ${error.message}`)
  }
  if (!data) {
    return null
  }

  return normalizeProduct({
    ...data,
    category_slug: data.categories?.slug ?? data.category_id,
  })
}

export async function fetchRelatedProducts(product) {
  const products = await fetchVisibleProducts()
  return products.filter(
    (item) =>
      item.id !== product.id &&
      item.categoryId === product.categoryId &&
      isProductAvailable(item) &&
      item.isVisible,
  )
}

export async function searchVisibleProducts(query) {
  const products = await fetchVisibleProducts()
  const normalizedQuery = query.trim().toLocaleLowerCase()
  if (!normalizedQuery) {
    return products
  }

  return products.filter((product) =>
    `${product.name} ${product.description} ${product.categoryId}`
      .toLocaleLowerCase()
      .includes(normalizedQuery),
  )
}

export async function fetchPublicHomepageSections() {
  const key = 'public-homepage-sections'
  const cached = readCache(key)
  if (cached) return cached

  const client = getSupabaseOrThrow()
  const [sectionsResult, membershipsResult] = await Promise.all([
    client
      .from('homepage_sections')
      .select('id, heading, icon, is_active, display_order')
      .eq('is_active', true)
      .order('display_order', { ascending: true }),
    client
      .from('homepage_section_products')
      .select('section_id, product_id, display_order')
      .order('display_order', { ascending: true }),
  ])
  if (sectionsResult.error) {
    if (sectionsResult.error.code === 'PGRST205') return writeCache(key, [])
    throw new Error(`Unable to load homepage sections: ${sectionsResult.error.message}`)
  }
  if (membershipsResult.error) {
    if (membershipsResult.error.code === 'PGRST205') return writeCache(key, [])
    throw new Error(`Unable to load homepage sections: ${membershipsResult.error.message}`)
  }

  const products = await fetchVisibleProducts()
  const eligible = new Map(
    products
      .filter((product) => isProductAvailable(product) && product.isVisible)
      .map((product) => [product.id, product]),
  )

  const sections = (sectionsResult.data ?? []).map((section) => {
    const selectedIds = (membershipsResult.data ?? [])
      .filter((membership) => membership.section_id === section.id)
      .sort((first, second) => first.display_order - second.display_order)
      .map((membership) => membership.product_id)

    return {
      id: section.id,
      heading: section.heading,
      icon: section.icon,
      isActive: section.is_active,
      displayOrder: section.display_order,
      products: selectedIds
        .map((productId) => {
          const product = eligible.get(productId)
          return product
            ? {
                ...product,
                manualBadgeIcon: section.icon === 'none' ? null : section.icon,
              }
            : null
        })
        .filter(Boolean)
        .slice(0, 6),
    }
  })

  return writeCache(key, sections)
}
