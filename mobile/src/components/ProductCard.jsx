import { useEffect, useRef, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import ProductImage from './ProductImage'
import { formatPrice, formatRating } from '../lib/format'
import { colors, radius, shadow, spacing } from '../theme'

export default function ProductCard({ product, onPress, onAdd }) {
  const [added, setAdded] = useState(false)
  const timer = useRef(null)
  const outOfStock = product.stock === 0
  const rating = formatRating(product.rating)

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  const handleAdd = () => {
    if (outOfStock) return
    onAdd?.(product)
    setAdded(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setAdded(false), 1300)
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${formatPrice(product.price)}`}
      onPress={() => onPress?.(product)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.mediaWrap}>
        <ProductImage product={product} style={styles.media} emojiSize={54} borderRadius={0} />
        {outOfStock ? (
          <View style={styles.stockBadge}>
            <Text style={styles.stockBadgeText}>SOLD OUT</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.body}>
        <Text style={styles.category} numberOfLines={1}>
          {String(product.category).toUpperCase()}
        </Text>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.tagline} numberOfLines={2}>
          {product.description || product.tagline}
        </Text>

        {rating ? (
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={12} color={colors.star} />
            <Text style={styles.ratingText}>{rating}</Text>
            {product.reviews ? (
              <Text style={styles.reviews}>({product.reviews})</Text>
            ) : null}
          </View>
        ) : (
          <View style={styles.ratingSpacer} />
        )}

        <View style={styles.footer}>
          <Text style={styles.price} numberOfLines={1}>
            {formatPrice(product.price)}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={added ? 'Added to cart' : `Add ${product.name} to cart`}
            accessibilityState={{ disabled: outOfStock }}
            onPress={(event) => {
              event.stopPropagation?.()
              handleAdd()
            }}
            disabled={outOfStock}
            style={({ pressed }) => [
              styles.addButton,
              outOfStock && styles.addButtonDisabled,
              added && styles.addButtonAdded,
              pressed && !outOfStock && styles.addButtonPressed,
            ]}
          >
            <Ionicons
              name={added ? 'checkmark' : 'add'}
              size={18}
              color={colors.white}
            />
          </Pressable>
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    maxWidth: '48%',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadow.card,
  },
  pressed: {
    transform: [{ scale: 0.985 }],
    opacity: 0.94,
  },
  mediaWrap: {
    height: 132,
    backgroundColor: colors.surfaceAlt,
  },
  media: {
    width: '100%',
    height: '100%',
  },
  stockBadge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    backgroundColor: colors.text,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  stockBadgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  body: {
    padding: spacing.md,
    gap: 3,
  },
  category: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: colors.accentDark,
  },
  name: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
    lineHeight: 18,
    minHeight: 36,
  },
  tagline: {
    fontSize: 11,
    color: colors.muted,
    lineHeight: 15,
    minHeight: 30,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    minHeight: 16,
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.text,
  },
  reviews: {
    fontSize: 10,
    color: colors.muted,
  },
  ratingSpacer: { minHeight: 16 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    gap: spacing.xs,
  },
  price: {
    flex: 1,
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
  },
  addButton: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonPressed: {
    backgroundColor: colors.accentDark,
  },
  addButtonAdded: {
    backgroundColor: colors.success,
  },
  addButtonDisabled: {
    backgroundColor: colors.border,
  },
})
