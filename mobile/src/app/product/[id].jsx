import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useDispatch, useSelector } from 'react-redux'
import AppButton from '../../components/AppButton'
import ProductImage from '../../components/ProductImage'
import QuantityStepper from '../../components/QuantityStepper'
import { ErrorView, LoadingView, NoticeBanner } from '../../components/StateViews'
import { errorMessage } from '../../api/client'
import { getProduct } from '../../api/products'
import { formatPrice, formatRating } from '../../lib/format'
import { normalizeProduct } from '../../lib/normalizeProduct'
import { setQty } from '../../store/cartSlice'
import { deleteProduct, selectProductById } from '../../store/productsSlice'
import { colors, radius, shadow, spacing, typography } from '../../theme'

const MAX_QTY = 10

export default function ProductDetailsScreen() {
  const router = useRouter()
  const dispatch = useDispatch()
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams()
  const productId = Array.isArray(params.id) ? params.id[0] : params.id

  const token = useSelector((state) => state.auth.token)
  const cached = useSelector((state) => selectProductById(state, productId))
  const [fetched, setFetched] = useState(null)
  // The list already holds every product field, so the cached copy is enough.
  // Deep links (product shared without opening the catalog) fetch it instead.
  const product = cached ?? fetched
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(!cached)
  const [error, setError] = useState(null)
  const [added, setAdded] = useState(false)
  const addTimer = useRef(null)

  const loadProduct = useCallback(async () => {
    if (!productId) return
    setLoading(true)
    setError(null)
    try {
      const data = await getProduct(productId)
      setFetched(normalizeProduct(data))
    } catch (requestError) {
      setError(errorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [productId])

  useEffect(() => {
    if (!cached) loadProduct()
  }, [cached, loadProduct])

  useEffect(() => {
    return () => {
      if (addTimer.current) clearTimeout(addTimer.current)
    }
  }, [])

  const existingQty = useSelector((state) => state.cart.items[productId] || 0)
  const outOfStock = product?.stock === 0
  const maxQuantity = product
    ? Math.max(1, Math.min(MAX_QTY, product.stock == null ? MAX_QTY : product.stock))
    : MAX_QTY
  const rating = formatRating(product?.rating)

  const handleAdd = () => {
    if (!product || outOfStock) return
    const room = product.stock == null ? MAX_QTY : Math.max(0, product.stock)
    const next = Math.min(MAX_QTY, room, existingQty + quantity)
    if (next <= existingQty) {
      Alert.alert('Cart is full', `Only ${room} unit${room === 1 ? '' : 's'} available.`)
      return
    }
    dispatch(setQty({ id: product.id, qty: next }))
    setAdded(true)
    if (addTimer.current) clearTimeout(addTimer.current)
    addTimer.current = setTimeout(() => setAdded(false), 1600)
  }

  const confirmDelete = () => {
    if (!product) return
    Alert.alert(
      'Delete product',
      `Delete “${product.name}” from the catalog? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await dispatch(deleteProduct(product.id))
            if (deleteProduct.fulfilled.match(result)) {
              router.back()
            } else {
              Alert.alert('Delete failed', result.payload || 'Please try again.')
            }
          },
        },
      ]
    )
  }

  const headerRight =
    token && product
      ? () => (
          <View style={styles.headerActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Edit product"
              hitSlop={10}
              onPress={() => router.push({ pathname: '/product-form', params: { id: product.id } })}
            >
              <Ionicons name="create-outline" size={22} color={colors.accentDark} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Delete product"
              hitSlop={10}
              onPress={confirmDelete}
            >
              <Ionicons name="trash-outline" size={21} color={colors.danger} />
            </Pressable>
          </View>
        )
      : undefined

  if (loading && !product) {
    return (
      <View style={styles.screen}>
        <Stack.Screen options={{ title: 'Product details' }} />
        <LoadingView label="Loading product…" />
      </View>
    )
  }

  if (!product) {
    return (
      <View style={styles.screen}>
        <Stack.Screen options={{ title: 'Product details' }} />
        <ErrorView
          title="Product unavailable"
          message={error || 'This product could not be found.'}
          onRetry={loadProduct}
        />
      </View>
    )
  }

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: product.name, headerRight }} />

      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: 140 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
      >
        <ProductImage
          product={product}
          style={styles.hero}
          emojiSize={112}
          borderRadius={radius.xl}
        />

        {error ? (
          <View style={styles.noticeWrap}>
            <NoticeBanner message={error} onRetry={loadProduct} />
          </View>
        ) : null}

        <View style={styles.infoCard}>
          <View style={styles.badgeRow}>
            <View style={styles.categoryPill}>
              <Text style={styles.categoryText}>
                {String(product.category).toUpperCase()}
              </Text>
            </View>
            <View
              style={[
                styles.stockPill,
                outOfStock
                  ? styles.stockPillOut
                  : product.stock != null && product.stock <= 5
                    ? styles.stockPillLow
                    : styles.stockPillIn,
              ]}
            >
              <Ionicons
                name={outOfStock ? 'close-circle' : 'checkmark-circle'}
                size={13}
                color={
                  outOfStock
                    ? colors.danger
                    : product.stock != null && product.stock <= 5
                      ? colors.warning
                      : colors.success
                }
              />
              <Text
                style={[
                  styles.stockText,
                  outOfStock
                    ? styles.stockTextOut
                    : product.stock != null && product.stock <= 5
                      ? styles.stockTextLow
                      : styles.stockTextIn,
                ]}
              >
                {outOfStock
                  ? 'Out of stock'
                  : product.stock != null && product.stock <= 5
                    ? `Only ${product.stock} left`
                    : 'In stock'}
              </Text>
            </View>
          </View>

          <Text style={styles.name}>{product.name}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatPrice(product.price)}</Text>
            {rating ? (
              <View style={styles.ratingRow}>
                <Ionicons name="star" size={15} color={colors.star} />
                <Text style={styles.ratingText}>{rating}</Text>
                {product.reviews ? (
                  <Text style={styles.reviewsText}>({product.reviews} reviews)</Text>
                ) : null}
              </View>
            ) : null}
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionLabel}>Description</Text>
          <Text style={styles.description}>
            {product.description || product.tagline}
          </Text>

          <View style={styles.perks}>
            <View style={styles.perkRow}>
              <Ionicons name="bicycle-outline" size={18} color={colors.accentDark} />
              <Text style={styles.perkText}>Free delivery on orders over 6 750 DA</Text>
            </View>
            <View style={styles.perkRow}>
              <Ionicons name="shield-checkmark-outline" size={18} color={colors.accentDark} />
              <Text style={styles.perkText}>Secure JWT-protected account</Text>
            </View>
            <View style={styles.perkRow}>
              <Ionicons name="refresh-outline" size={18} color={colors.accentDark} />
              <Text style={styles.perkText}>Easy returns within 30 days</Text>
            </View>
          </View>

          <View style={styles.quantityRow}>
            <View>
              <Text style={styles.sectionLabel}>Quantity</Text>
              <Text style={styles.quantityHelp}>
                {existingQty > 0 ? `${existingQty} already in your cart` : 'Choose an amount'}
              </Text>
            </View>
            <QuantityStepper
              value={quantity}
              onChange={setQuantity}
              min={1}
              max={maxQuantity}
              disabled={outOfStock}
            />
          </View>
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.totalBlock}>
          <Text style={styles.totalLabel}>{added ? 'Added to cart' : 'Total'}</Text>
          <Text style={[styles.totalValue, added && styles.totalValueAdded]}>
            {formatPrice(product.price * quantity)}
          </Text>
        </View>
        <AppButton
          title={outOfStock ? 'Sold out' : added ? 'Added to cart' : 'Add to cart'}
          onPress={handleAdd}
          disabled={outOfStock}
          icon={
            <Ionicons
              name={added ? 'checkmark-circle' : 'bag-add-outline'}
              size={19}
              color={colors.white}
            />
          }
          style={styles.addButton}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingTop: spacing.lg,
  },
  hero: {
    height: 270,
    marginHorizontal: spacing.lg,
  },
  noticeWrap: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  infoCard: {
    marginTop: -26,
    marginHorizontal: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadow.card,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  categoryPill: {
    backgroundColor: colors.accentSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  categoryText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.9,
    color: colors.accentDark,
  },
  stockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  stockPillIn: { backgroundColor: colors.successSoft },
  stockPillLow: { backgroundColor: colors.warningSoft },
  stockPillOut: { backgroundColor: colors.dangerSoft },
  stockText: { fontSize: 10, fontWeight: '800' },
  stockTextIn: { color: colors.success },
  stockTextLow: { color: colors.warning },
  stockTextOut: { color: colors.danger },
  name: {
    ...typography.title,
    fontSize: 24,
    lineHeight: 29,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  price: {
    fontSize: 23,
    fontWeight: '900',
    color: colors.accentDark,
    letterSpacing: -0.5,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.text,
  },
  reviewsText: {
    fontSize: 11,
    color: colors.muted,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 2,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: colors.muted,
    textTransform: 'uppercase',
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.text,
    marginTop: -4,
  },
  perks: {
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  perkText: {
    flex: 1,
    fontSize: 12,
    color: colors.text,
    lineHeight: 17,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  quantityHelp: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 3,
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  totalBlock: {
    minWidth: 104,
  },
  totalLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
    color: colors.muted,
    textTransform: 'uppercase',
  },
  totalValue: {
    fontSize: 17,
    fontWeight: '900',
    color: colors.text,
    marginTop: 1,
  },
  totalValueAdded: {
    color: colors.success,
  },
  addButton: {
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    marginRight: spacing.xs,
  },
})
