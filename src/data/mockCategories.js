import fragranceFloralImage from '../assets/images/fragrance-floral.jpg'
import hairMaskImage from '../assets/images/hair-mask.jpg'
import creamJarImage from '../assets/images/cream-jar.jpg'
import makeupBrushesImage from '../assets/images/makeup-brushes.jpg'

const mockCategories = [
  {
    id: 'skincare',
    name: 'Skincare',
    image: creamJarImage,
    imageAlt: 'A moisturizer in soft natural light',
  },
  {
    id: 'makeup',
    name: 'Makeup',
    image: makeupBrushesImage,
    imageAlt: 'An assortment of makeup essentials',
  },
  {
    id: 'fragrances',
    name: 'Fragrances',
    image: fragranceFloralImage,
    imageAlt: 'A fragrance bottle with a floral arrangement',
  },
  {
    id: 'beauty-essentials',
    name: 'Beauty Essentials',
    image: hairMaskImage,
    imageAlt: 'A hair treatment product in soft natural light',
  },
]

export default mockCategories
