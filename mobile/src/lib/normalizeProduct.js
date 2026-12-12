import { CATEGORY_META, DEFAULT_CATEGORY_META } from '../theme'

// The seeded catalog mostly has no image URLs, so pick a recognizable emoji
// per product instead of showing the same category icon in every card.
const PRODUCT_EMOJI_HINTS = [
  [/camera/i, '📷'],
  [/headphone|earbud/i, '🎧'],
  [/watch/i, '⌚'],
  [/speaker|boombox/i, '🔊'],
  [/shoe|sneaker/i, '👟'],
  [/yoga|mat/i, '🧘'],
  [/dumbbell|weight/i, '🏋️'],
  [/backpack|bag/i, '🎒'],
  [/sunglass|glasses/i, '🕶️'],
  [/lamp|light/i, '💡'],
  [/mug|cup/i, '☕'],
  [/blanket|throw/i, '🛏️'],
  [/serum|skin/i, '🧴'],
  [/perfume|parfum/i, '🌸'],
  [/cookbook|recipe/i, '🍳'],
  [/book|novel/i, '📖'],
]

function emojiFor(product, fallback) {
  const haystack = `${product.name ?? ''} ${product.description ?? ''}`
  const match = PRODUCT_EMOJI_HINTS.find(([pattern]) => pattern.test(haystack))
  return match ? match[1] : fallback
}

// Maps a MongoDB product document (which uses `_id`) to the shape used by the
// mobile components, deriving the visual fallbacks used by the web storefront.
export function normalizeProduct(product) {
  if (!product) return null

  const meta = CATEGORY_META[product.category] ?? DEFAULT_CATEGORY_META
  const stock =
    product.stock === null || product.stock === undefined ? null : Number(product.stock)

  return {
    id: String(product.id ?? product._id ?? ''),
    name: product.name ?? 'Untitled product',
    description: product.description ?? '',
    tagline:
      (product.description && String(product.description).trim()) ||
      'A hand-picked find from the WebMarket catalog.',
    price: Number(product.price) || 0,
    originalPrice:
      product.originalPrice === null || product.originalPrice === undefined
        ? null
        : Number(product.originalPrice),
    category: product.category ?? 'other',
    imageUrl: product.imageUrl ?? '',
    stock: Number.isFinite(stock) ? stock : null,
    emoji: product.emoji ?? emojiFor(product, meta.emoji),
    gradient: product.gradient ?? meta.gradient,
    rating:
      product.rating === null || product.rating === undefined
        ? null
        : Number(product.rating),
    reviews:
      product.reviews === null || product.reviews === undefined
        ? null
        : Number(product.reviews),
    badge: product.badge ?? (stock === 0 ? 'Out of stock' : null),
    createdAt: product.createdAt ?? null,
  }
}

export function normalizeProducts(list) {
  return Array.isArray(list) ? list.map(normalizeProduct).filter((item) => item?.id) : []
}
