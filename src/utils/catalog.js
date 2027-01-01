export function getCategoryName(categoryId, categories) {
  return categories.find((category) => category.id === categoryId)?.name ?? 'Category unavailable'
}

export function isProductAvailable(product) {
  return product.isAvailable &&
    !(product.stockIndicatorEnabled && product.stockQuantity === 0)
}

export function matchesProductSearch(product, categories, query) {
  const normalizedQuery = query.trim().toLocaleLowerCase()
  if (!normalizedQuery) {
    return true
  }

  const categoryName = getCategoryName(product.categoryId, categories)
  return `${product.name} ${product.description} ${categoryName}`
    .toLocaleLowerCase()
    .includes(normalizedQuery)
}

export function sortProducts(products, sortOrder) {
  const sortedProducts = [...products]

  switch (sortOrder) {
    case 'price-low':
      return sortedProducts.sort((first, second) => first.price - second.price)
    case 'price-high':
      return sortedProducts.sort((first, second) => second.price - first.price)
    case 'newest':
      return sortedProducts.sort(
        (first, second) => new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime(),
      )
    default:
      return sortedProducts.sort(
        (first, second) =>
          Number(second.isFeatured) - Number(first.isFeatured) ||
          new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime(),
      )
  }
}
