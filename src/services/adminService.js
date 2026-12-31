import { supabase } from '../lib/supabaseClient.js'

export const mediaBucket = 'angelicpicks-media'

function requireClient() {
  if (!supabase) {
    throw new Error('Supabase is not configured.')
  }
  return supabase
}

export async function getSession() {
  const client = requireClient()
  const { data, error } = await client.auth.getSession()
  if (error) throw error
  return data.session
}

export async function signIn(email, password) {
  const client = requireClient()
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  })
  if (error) throw error
  return data
}

export async function signOut() {
  const client = requireClient()
  const { error } = await client.auth.signOut()
  if (error) throw error
}

export async function isCurrentUserAdmin() {
  const session = await getSession()
  if (!session?.user) return false

  const client = requireClient()
  const { data, error } = await client
    .from('admin_users')
    .select('user_id')
    .eq('user_id', session.user.id)
    .maybeSingle()

  if (error) throw error
  return Boolean(data)
}

export async function fetchAdminCatalog() {
  const client = requireClient()
  const [categoriesResult, productsResult] = await Promise.all([
    client
      .from('categories')
      .select('*')
      .order('display_order', { ascending: true })
      .order('name', { ascending: true }),
    client
      .from('products')
      .select(`
        *,
        categories ( id, name, slug )
      `)
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false }),
  ])

  if (categoriesResult.error) throw categoriesResult.error
  if (productsResult.error) throw productsResult.error
  return {
    categories: categoriesResult.data ?? [],
    products: productsResult.data ?? [],
  }
}

export async function createCategory(category) {
  const client = requireClient()
  const { data, error } = await client
    .from('categories')
    .insert(category)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateCategory(id, category) {
  const client = requireClient()
  const { data, error } = await client
    .from('categories')
    .update(category)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function countCategoryProducts(categoryId) {
  const client = requireClient()
  const { count, error } = await client
    .from('products')
    .select('id', { count: 'exact', head: true })
    .eq('category_id', categoryId)
  if (error) throw error
  return count ?? 0
}

export async function deleteCategory(id) {
  const client = requireClient()
  const { error } = await client.from('categories').delete().eq('id', id)
  if (error) throw error
}

export async function createProduct(product) {
  const client = requireClient()
  const { data, error } = await client
    .from('products')
    .insert(product)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateProduct(id, product) {
  const client = requireClient()
  const { data, error } = await client
    .from('products')
    .update(product)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteProduct(id) {
  const client = requireClient()
  const { error } = await client.from('products').delete().eq('id', id)
  if (error) throw error
}

export async function bulkUpdateProducts(ids, updates) {
  const client = requireClient()
  const { error } = await client
    .from('products')
    .update(updates)
    .in('id', ids)
  if (error) throw error
}

export async function bulkDeleteProducts(ids) {
  const client = requireClient()
  const { error } = await client
    .from('products')
    .delete()
    .in('id', ids)
  if (error) throw error
}

export async function uploadCatalogImage(file, folder, identifier) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
    throw new Error('Only JPEG, PNG, and WebP images are allowed.')
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Images must be 5 MB or smaller.')
  }

  const client = requireClient()
  const extension = file.type === 'image/jpeg'
    ? 'jpg'
    : file.type === 'image/png'
      ? 'png'
      : 'webp'
  const path = `${folder}/${identifier}-${Date.now()}.${extension}`
  const { error } = await client.storage
    .from(mediaBucket)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    })
  if (error) throw error

  const { data } = client.storage.from(mediaBucket).getPublicUrl(path)
  return { path, url: data.publicUrl }
}

export async function removeCatalogImage(path) {
  if (!path) return
  const client = requireClient()
  const { error } = await client.storage
    .from(mediaBucket)
    .remove([path])
  if (error) throw error
}

export function storagePathFromPublicUrl(url) {
  if (!url) return null
  const marker = `/storage/v1/object/public/${mediaBucket}/`
  const index = url.indexOf(marker)
  return index === -1 ? null : decodeURIComponent(url.slice(index + marker.length))
}

export async function removeCatalogImageIfUnreferenced(url) {
  const path = storagePathFromPublicUrl(url)
  if (!path) return

  const client = requireClient()
  const [categoryResult, productResult] = await Promise.all([
    client.from('categories').select('image_url'),
    client.from('products').select('main_image_url,image_urls'),
  ])
  if (categoryResult.error) throw categoryResult.error
  if (productResult.error) throw productResult.error

  const referenced = [
    ...(categoryResult.data ?? []).map((item) => item.image_url),
    ...(productResult.data ?? []).flatMap((item) =>
      [item.main_image_url, ...(item.image_urls ?? [])],
    ),
  ].filter(Boolean).includes(url)

  if (!referenced) {
    await removeCatalogImage(path)
  }
}

export async function fetchAdminHomepageSections() {
  const client = requireClient()
  const [sectionsResult, membershipsResult] = await Promise.all([
    client
      .from('homepage_sections')
      .select('*')
      .order('display_order', { ascending: true }),
    client
      .from('homepage_section_products')
      .select('*')
      .order('display_order', { ascending: true }),
  ])
  if (sectionsResult.error) throw sectionsResult.error
  if (membershipsResult.error) throw membershipsResult.error

  return {
    sections: sectionsResult.data ?? [],
    memberships: membershipsResult.data ?? [],
  }
}

export async function createHomepageSection(section) {
  const client = requireClient()
  const { data, error } = await client
    .from('homepage_sections')
    .insert(section)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function updateHomepageSection(id, section) {
  const client = requireClient()
  const { data, error } = await client
    .from('homepage_sections')
    .update(section)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteHomepageSection(id) {
  const client = requireClient()
  const { error } = await client
    .from('homepage_sections')
    .delete()
    .eq('id', id)
  if (error) throw error
}

export async function replaceHomepageSectionProducts(sectionId, productIds) {
  const client = requireClient()
  const removal = await client
    .from('homepage_section_products')
    .delete()
    .eq('section_id', sectionId)
  if (removal.error) throw removal.error

  if (productIds.length === 0) return
  const rows = productIds.map((productId, index) => ({
    section_id: sectionId,
    product_id: productId,
    display_order: index,
  }))
  const insertion = await client
    .from('homepage_section_products')
    .insert(rows)
  if (insertion.error) throw insertion.error
}
