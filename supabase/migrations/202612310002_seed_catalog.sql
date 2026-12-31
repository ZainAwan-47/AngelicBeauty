insert into public.categories (
  id,
  name,
  slug,
  image_url,
  image_alt,
  display_order,
  is_active
) values
  ('skincare', 'Skincare', 'skincare', '/images/cream-jar.jpg', 'A moisturizer in soft natural light', 1, true),
  ('makeup', 'Makeup', 'makeup', '/images/makeup-brushes.jpg', 'An assortment of makeup essentials', 2, true),
  ('fragrances', 'Fragrances', 'fragrances', '/images/fragrance-floral.jpg', 'A fragrance bottle with a floral arrangement', 3, true),
  ('beauty-essentials', 'Beauty Essentials', 'beauty-essentials', '/images/hair-mask.jpg', 'A hair treatment product in soft natural light', 4, true)
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  image_url = excluded.image_url,
  image_alt = excluded.image_alt,
  display_order = excluded.display_order,
  is_active = excluded.is_active,
  updated_at = timezone('utc', now());

insert into public.products (
  id,
  name,
  slug,
  description,
  price,
  original_price,
  category_id,
  main_image_url,
  image_urls,
  is_available,
  is_visible,
  is_featured,
  is_banner_eligible,
  display_order,
  created_at
) values
  ('silk-touch-body-lotion', 'Silk Touch Body Lotion', 'silk-touch-body-lotion', 'A lightweight daily lotion for skin that feels soft and replenished.', 7850, 9200, 'beauty-essentials', '/images/serum-dropper.jpg', array['/images/serum-dropper.jpg'], true, true, true, true, 1, '2026-12-12T09:00:00.000Z'),
  ('cloud-soft-moisture-cream', 'Cloud Soft Moisture Cream', 'cloud-soft-moisture-cream', 'A comforting cream that leaves skin feeling soft and replenished.', 6400, null, 'skincare', '/images/cream-jar.jpg', array['/images/cream-jar.jpg'], true, true, true, true, 2, '2026-12-08T09:00:00.000Z'),
  ('rose-veil-lip-colour', 'Rose Veil Lip Colour', 'rose-veil-lip-colour', 'A sheer, buildable wash of colour with a satin-soft feel.', 3950, 4500, 'makeup', '/images/makeup-brushes.jpg', array['/images/makeup-brushes.jpg'], true, true, true, true, 3, '2026-12-10T09:00:00.000Z'),
  ('soft-focus-face-palette', 'Soft Focus Face Palette', 'soft-focus-face-palette', 'A considered edit of warm tones for effortless everyday definition.', 7200, null, 'makeup', '/images/makeup-editorial.jpg', array['/images/makeup-editorial.jpg'], true, true, true, true, 4, '2026-12-01T09:00:00.000Z'),
  ('amber-hour-eau-de-parfum', 'Amber Hour Eau de Parfum', 'amber-hour-eau-de-parfum', 'A warm, close-to-the-skin fragrance with a softly enveloping finish.', 14800, 16500, 'fragrances', '/images/fragrance-amber.jpg', array['/images/fragrance-amber.jpg'], true, true, true, true, 5, '2026-11-28T09:00:00.000Z'),
  ('petal-no-04-eau-de-parfum', 'Petal No. 04 Eau de Parfum', 'petal-no-04-eau-de-parfum', 'A delicate floral composition made for unhurried mornings.', 13200, null, 'fragrances', '/images/fragrance-floral.jpg', array['/images/fragrance-floral.jpg'], true, true, false, true, 6, '2026-12-04T09:00:00.000Z'),
  ('restorative-hair-mask', 'Restorative Hair Mask', 'restorative-hair-mask', 'A nourishing weekly treatment that leaves lengths feeling soft.', 5600, null, 'beauty-essentials', '/images/hair-mask.jpg', array['/images/hair-mask.jpg'], true, true, false, false, 7, '2026-11-25T09:00:00.000Z'),
  ('nocturne-eau-de-parfum', 'Nocturne Eau de Parfum', 'nocturne-eau-de-parfum', 'A deeper floral fragrance with a softly lingering finish.', 11800, null, 'fragrances', '/images/fragrance-nocturne.jpg', array['/images/fragrance-nocturne.jpg'], false, true, false, false, 8, '2026-12-15T09:00:00.000Z'),
  ('private-ritual-set', 'Private Ritual Set', 'private-ritual-set', 'A limited beauty set for a complete at-home ritual.', 18900, null, 'beauty-essentials', '/images/serum-dropper.jpg', array['/images/serum-dropper.jpg'], true, false, false, false, 9, '2026-12-20T09:00:00.000Z')
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  description = excluded.description,
  price = excluded.price,
  original_price = excluded.original_price,
  category_id = excluded.category_id,
  main_image_url = excluded.main_image_url,
  image_urls = excluded.image_urls,
  is_available = excluded.is_available,
  is_visible = excluded.is_visible,
  is_featured = excluded.is_featured,
  is_banner_eligible = excluded.is_banner_eligible,
  display_order = excluded.display_order,
  created_at = excluded.created_at,
  updated_at = timezone('utc', now());
