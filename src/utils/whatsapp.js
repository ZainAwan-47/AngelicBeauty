const whatsappNumber = '923364146679'

export const whatsappContactUrl = `https://wa.me/${whatsappNumber}`

export function createWhatsAppOrderUrl(product) {
  const message = `Hello AngelicPicks! I am interested in ordering ${product.name} for Rs. ${product.price.toLocaleString('en-PK')}. Please confirm availability and ordering details.`

  return `${whatsappContactUrl}?text=${encodeURIComponent(message)}`
}
