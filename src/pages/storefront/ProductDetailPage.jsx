import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, Check, MessageCircle, Share2, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import Container from '../../components/common/Container.jsx'
import { CatalogError, CatalogLoading } from '../../components/common/CatalogStates.jsx'
import ProductCard from '../../components/storefront/ProductCard.jsx'
import SectionLink from '../../components/common/SectionLink.jsx'
import { motionTransitions } from '../../utils/motion.js'
import { getCategoryName, isProductAvailable } from '../../utils/catalog.js'
import { formatPrice } from '../../utils/formatters.js'
import { createWhatsAppOrderUrl } from '../../utils/whatsapp.js'
import useCatalogResource from '../../hooks/useCatalogResource.js'
import {
  fetchActiveCategories,
  fetchProductByIdentifier,
  fetchRelatedProducts,
} from '../../services/catalogService.js'

async function copyTextToClipboard(text) {
  let clipboardWriteError
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return
    }
  } catch (error) {
    clipboardWriteError = error
  }

  const textArea = document.createElement('textarea')
  textArea.value = text
  textArea.setAttribute('readonly', '')
  textArea.style.position = 'fixed'
  textArea.style.opacity = '0'
  document.body.append(textArea)
  textArea.select()
  let copied
  try {
    copied = document.execCommand('copy')
  } finally {
    textArea.remove()
  }

  if (!copied) {
    throw clipboardWriteError ?? new Error('Clipboard access is unavailable.')
  }
}

function ProductDetailPage() {
  const { productId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const shouldReduceMotion = useReducedMotion()
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [shareFeedback, setShareFeedback] = useState('')
  const { data, error, isLoading } = useCatalogResource(
    async () => {
      const [categories, product] = await Promise.all([
        fetchActiveCategories(),
        fetchProductByIdentifier(productId),
      ])
      if (!product) {
        return { categories, product: null, relatedProducts: [] }
      }
      const relatedProducts = await fetchRelatedProducts(product)
      return { categories, product, relatedProducts }
    },
    [productId],
  )
  const originPathname = location.state?.from?.pathname
  const hasInAppOrigin =
    typeof originPathname === 'string' &&
    originPathname.startsWith('/') &&
    originPathname !== location.pathname
  const returnLabel =
    originPathname === '/'
      ? 'Back to home'
      : originPathname?.startsWith('/categories/')
        ? 'Back to category'
        : originPathname === '/categories'
          ? 'Back to categories'
          : originPathname?.startsWith('/products/')
            ? 'Back to product'
            : 'Back to shopping'

  function handleReturn() {
    if (hasInAppOrigin) {
      navigate(-1)
      return
    }
    navigate('/shop', { replace: true })
  }

  async function handleShare() {
    const productUrl = window.location.href
    setShareFeedback('')

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: product.name,
          text: product.name,
          url: productUrl,
        })
        return
      } catch (error) {
        if (error?.name === 'AbortError') return
      }
    }

    try {
      await copyTextToClipboard(productUrl)
      setShareFeedback('Link copied')
    } catch {
      setShareFeedback('Unable to share this link. Please try again.')
    }
  }

  if (isLoading) {
    return <CatalogLoading label="Loading product" />
  }
  if (error) {
    return <CatalogError error={error} label="This product could not be loaded." />
  }

  const { categories, product, relatedProducts } = data

  if (!product) {
    return (
      <Container>
        <section className="detail-not-found" role="status">
          <p className="eyebrow">Product not found</p>
          <h1>This piece is no longer in the collection.</h1>
          <p>It may have moved or is not available to view.</p>
          <Link className="button button--primary" to="/shop">
            <ArrowLeft aria-hidden="true" size={17} />
            Return to shop
          </Link>
        </section>
      </Container>
    )
  }

  const images = [product.image, ...(product.images ?? [])]
  const selectedImage = images[activeImageIndex] ?? product.image
  const isAvailable = isProductAvailable(product)
  const isOnSale = product.originalPrice > product.price

  return (
    <motion.div
      className="product-detail-page"
      initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : motionTransitions.entrance}
    >
      <Container>
        <button className="back-to-shop" type="button" onClick={handleReturn}>
          <ArrowLeft aria-hidden="true" size={17} />
          {returnLabel}
        </button>

        <section className="product-detail" aria-labelledby="product-title">
          <div className="detail-gallery">
            <div className="detail-main-image">
              <img
                src={selectedImage}
                alt={product.name}
                onError={(event) => {
                  event.currentTarget.style.display = 'none'
                }}
              />
            </div>
            {images.length > 1 && (
              <div className="detail-thumbnails" aria-label="Product images">
                {images.map((image, index) => (
                  <button
                    className={`detail-thumbnail${index === activeImageIndex ? ' is-active' : ''}`}
                    key={image}
                    type="button"
                    aria-label={`Show product image ${index + 1}`}
                    aria-pressed={index === activeImageIndex}
                    onClick={() => setActiveImageIndex(index)}
                  >
                    <img src={image} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="detail-copy">
            <p className="eyebrow">A considered beauty edit</p>
            <div className="detail-title-row">
              <h1 id="product-title">{product.name}</h1>
              <div className="detail-share-action">
                <button
                  className="detail-share-button"
                  type="button"
                  aria-label={`Share ${product.name}`}
                  onClick={handleShare}
                >
                  <Share2 aria-hidden="true" size={16} />
                  <span>Share</span>
                </button>
                {shareFeedback && (
                  <span className="detail-share-feedback" role="status" aria-live="polite">
                    {shareFeedback}
                  </span>
                )}
              </div>
            </div>
            {isOnSale && <span className="product-badge detail-sale-badge">Sale</span>}
            <div className="detail-prices">
              <span>{formatPrice(product.price)}</span>
              {isOnSale && <del>{formatPrice(product.originalPrice)}</del>}
            </div>
            <p className="detail-description">{product.description}</p>
            <p className={`availability${isAvailable ? '' : ' is-unavailable'}`}>
              {isAvailable ? (
                <>
                  <Check aria-hidden="true" size={17} /> Available
                </>
              ) : (
                <>
                  <X aria-hidden="true" size={17} /> Sold out
                </>
              )}
            </p>
            <p className="detail-category">
              Category
              <SectionLink to={`/categories/${encodeURIComponent(product.categoryId)}`}>
                {getCategoryName(product.categoryId, categories)}
              </SectionLink>
            </p>
            {product.stockIndicatorEnabled &&
              Number.isInteger(product.stockQuantity) &&
              product.stockQuantity >= 0 && (
                <p
                  className="detail-stock-indicator"
                  style={{ '--stock-color': product.stockColor || '#2f7d4a' }}
                >
                  {product.stockQuantity} left
                </p>
              )}
            {isAvailable ? (
              <a
                className="button button--primary whatsapp-order-button"
                href={createWhatsAppOrderUrl(product)}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle aria-hidden="true" size={18} />
                Order via WhatsApp
              </a>
            ) : (
              <button
                className="button button--secondary whatsapp-order-button"
                type="button"
                disabled
              >
                <MessageCircle aria-hidden="true" size={18} />
                Ordering unavailable
              </button>
            )}
          </div>
        </section>

        <section className="related-section" aria-labelledby="related-title">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Continue exploring</p>
              <h2 id="related-title">Related pieces</h2>
            </div>
          </div>
          {relatedProducts.length > 0 ? (
            <div className="product-grid">
              {relatedProducts.map((relatedProduct, index) => (
                <ProductCard
                  key={relatedProduct.id}
                  product={relatedProduct}
                  categories={categories}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <p className="related-empty">
              There are no other available pieces in this category at the moment.
            </p>
          )}
        </section>
      </Container>
    </motion.div>
  )
}

export default ProductDetailPage
