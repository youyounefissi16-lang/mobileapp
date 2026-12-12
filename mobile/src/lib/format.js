export const USD_TO_DZD = 135
export const FREE_SHIPPING_THRESHOLD = 50
export const FLAT_SHIPPING = 5.99

// The API stores prices in USD; the mobile UI mirrors the web storefront and
// displays Algerian Dinars. The manual grouping avoids relying on Intl in Hermes.
export function formatPrice(value) {
  const amount = Math.round((Number(value) || 0) * USD_TO_DZD)
  const grouped = String(Math.abs(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  return `${amount < 0 ? '-' : ''}${grouped} DA`
}

export function formatNumber(value) {
  return String(Number(value) || 0).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

export function formatRating(value) {
  if (value === null || value === undefined || value === '') return null
  const rating = Number(value)
  return Number.isFinite(rating) ? rating.toFixed(1) : null
}

export function initials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (!parts.length) return 'U'
  return parts
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}
