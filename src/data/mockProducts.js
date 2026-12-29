import creamJarImage from '../assets/images/cream-jar.jpg'
import fragranceAmberImage from '../assets/images/fragrance-amber.jpg'
import fragranceFloralImage from '../assets/images/fragrance-floral.jpg'
import fragranceNocturneImage from '../assets/images/fragrance-nocturne.jpg'
import hairMaskImage from '../assets/images/hair-mask.jpg'
import makeupBrushesImage from '../assets/images/makeup-brushes.jpg'
import makeupEditorialImage from '../assets/images/makeup-editorial.jpg'
import serumDropperImage from '../assets/images/serum-dropper.jpg'

const mockProducts = [
  {
    id: 'silk-touch-body-lotion',
    name: 'Silk Touch Body Lotion',
    description: 'A lightweight daily lotion for skin that feels soft and replenished.',
    price: 7850,
    originalPrice: 9200,
    category: 'Beauty Essentials',
    image: serumDropperImage,
    isFeatured: true,
    isBannerEligible: true,
    isAvailable: true,
  },
  {
    id: 'cloud-soft-moisture-cream',
    name: 'Cloud Soft Moisture Cream',
    description: 'A comforting cream that leaves skin feeling soft and replenished.',
    price: 6400,
    category: 'Skincare',
    image: creamJarImage,
    isFeatured: true,
    isBannerEligible: true,
    isAvailable: true,
  },
  {
    id: 'rose-veil-lip-colour',
    name: 'Rose Veil Lip Colour',
    description: 'A sheer, buildable wash of colour with a satin-soft feel.',
    price: 3950,
    originalPrice: 4500,
    category: 'Makeup',
    image: makeupBrushesImage,
    isFeatured: true,
    isBannerEligible: true,
    isAvailable: true,
  },
  {
    id: 'soft-focus-face-palette',
    name: 'Soft Focus Face Palette',
    description: 'A considered edit of warm tones for effortless everyday definition.',
    price: 7200,
    category: 'Makeup',
    image: makeupEditorialImage,
    isFeatured: true,
    isBannerEligible: true,
    isAvailable: true,
  },
  {
    id: 'amber-hour-eau-de-parfum',
    name: 'Amber Hour Eau de Parfum',
    description: 'A warm, close-to-the-skin fragrance with a softly enveloping finish.',
    price: 14800,
    originalPrice: 16500,
    category: 'Fragrances',
    image: fragranceAmberImage,
    isFeatured: true,
    isBannerEligible: true,
    isAvailable: true,
  },
  {
    id: 'petal-no-04-eau-de-parfum',
    name: 'Petal No. 04 Eau de Parfum',
    description: 'A delicate floral composition made for unhurried mornings.',
    price: 13200,
    category: 'Fragrances',
    image: fragranceFloralImage,
    isFeatured: false,
    isBannerEligible: true,
    isAvailable: true,
  },
  {
    id: 'restorative-hair-mask',
    name: 'Restorative Hair Mask',
    description: 'A nourishing weekly treatment that leaves lengths feeling soft.',
    price: 5600,
    category: 'Beauty Essentials',
    image: hairMaskImage,
    isFeatured: false,
    isBannerEligible: false,
    isAvailable: true,
  },
  {
    id: 'nocturne-eau-de-parfum',
    name: 'Nocturne Eau de Parfum',
    description: 'A deeper floral fragrance with a softly lingering finish.',
    price: 11800,
    category: 'Fragrances',
    image: fragranceNocturneImage,
    isFeatured: false,
    isBannerEligible: false,
    isAvailable: true,
  },
]

export default mockProducts
