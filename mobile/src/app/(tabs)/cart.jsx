import { useEffect } from 'react'
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useRouter } from 'expo-router'
import { useDispatch, useSelector } from 'react-redux'
import AppButton from '../../components/AppButton'
import ProductImage from '../../components/ProductImage'
import QuantityStepper from '../../components/QuantityStepper'
import { EmptyView, ErrorView, LoadingView } from '../../components/StateViews'
import { FREE_SHIPPING_THRESHOLD, formatPrice } from '../../lib/format'
import {
  clearCart,
  removeItem,
  selectCartLines,
  selectCartRawCount,
  selectCartShipping,
  selectCartSubtotal,
  selectCartTotal,
  setQty,
} from '../../store/cartSlice'
import { fetchProducts } from '../../store/productsSlice'
import { colors, radius, shadow, spacing } from '../../theme'

export default function CartScreen() {
  const router = useRouter()
  const dispatch = useDispatch()
  const lines = useSelector(selectCartLines)
  const rawCount = useSelector(selectCartRawCount)
  const subtotal = useSelector(selectCartSubtotal)
  const shipping = useSelector(selectCartShipping)
  const total = useSelector(selectCartTotal)
  const { status, error } = useSelector((state) => state.products)

  useEffect(() => {
    // A persisted cart only stores ids; fetch the catalog again after a reload
    // so the cart lines can resolve their product details.
    if (rawCount > 0 && lines.length === 0 && status === 'idle') {
      dispatch(fetchProducts())
    }
  }, [dispatch, lines.length, rawCount, status])

  if (rawCount === 0) {
    return (
      <View style={styles.screen}>
        <EmptyView
          icon="bag-handle-outline"
          title="Your cart is empty"
          message="Browse the catalog and add a few good finds. Your cart is saved on this device."
          actionLabel="Browse products"
          onAction={() => router.navigate('/')}
        />
      </View>
    )
  }

  if (lines.length === 0) {
    if (status === 'failed') {
      return (
        <View style={styles.screen}>
          <ErrorView
            title="Could not load your cart"
            message={error || 'The product catalog is unavailable.'}
            onRetry={() => dispatch(fetchProducts())}
          />
        </View>
      )
    }
    if (status === 'succeeded') {
      return (
        <View style={styles.screen}>
          <EmptyView
            icon="alert-circle-outline"
            title="Some items are no longer available"
            message="They may have been deleted from the catalog. Clear the cart and add fresh finds."
            actionLabel="Clear cart"
            onAction={() => dispatch(clearCart())}
          />
        </View>
      )
    }
    return (
      <View style={styles.screen}>
        <LoadingView label="Loading your cart…" />
      </View>
    )
  }

  const remaining = FREE_SHIPPING_THRESHOLD - subtotal
  const progress = Math.max(0, Math.min(1, subtotal / FREE_SHIPPING_THRESHOLD))

  const confirmClear = () => {
    Alert.alert('Clear cart', 'Remove every item from your cart?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => dispatch(clearCart()) },
    ])
  }

  const checkout = () => {
    Alert.alert(
      'Order confirmed',
      `Your demo order total is ${formatPrice(total)}.\n\nThis lab does not process payments or create orders in MongoDB.`,
      [
        {
          text: 'Continue shopping',
          onPress: () => {
            dispatch(clearCart())
            router.navigate('/')
          },
        },
        { text: 'Keep cart', style: 'cancel' },
      ]
    )
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.summaryTop}>
          <View>
            <Text style={styles.kicker}>YOUR BAG</Text>
            <Text style={styles.summaryTitle}>
              {lines.length} {lines.length === 1 ? 'item' : 'items'}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={confirmClear}
            hitSlop={8}
            style={styles.clearButton}
          >
            <Ionicons name="trash-outline" size={15} color={colors.danger} />
            <Text style={styles.clearText}>Clear</Text>
          </Pressable>
        </View>

        <View style={styles.items}>
          {lines.map(({ product, qty }) => {
            const maxQty = product.stock == null ? 10 : Math.max(1, Math.min(10, product.stock))
            return (
              <View style={styles.itemCard} key={product.id}>
                <Pressable
                  onPress={() => router.push(`/product/${product.id}`)}
                  accessibilityRole="button"
                  accessibilityLabel={`View ${product.name}`}
                >
                  <ProductImage
                    product={product}
                    style={styles.itemImage}
                    emojiSize={34}
                    borderRadius={radius.md}
                  />
                </Pressable>

                <View style={styles.itemBody}>
                  <View style={styles.itemTop}>
                    <Pressable
                      onPress={() => router.push(`/product/${product.id}`)}
                      style={styles.itemTextBlock}
                      accessibilityRole="button"
                    >
                      <Text style={styles.itemCategory}>{String(product.category).toUpperCase()}</Text>
                      <Text style={styles.itemName} numberOfLines={2}>
                        {product.name}
                      </Text>
                      <Text style={styles.itemUnit}>{formatPrice(product.price)} each</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${product.name}`}
                      hitSlop={8}
                      onPress={() => dispatch(removeItem(product.id))}
                      style={styles.removeButton}
                    >
                      <Ionicons name="close" size={15} color={colors.muted} />
                    </Pressable>
                  </View>

                  <View style={styles.itemFooter}>
                    <QuantityStepper
                      size="sm"
                      value={qty}
                      onChange={(next) => dispatch(setQty({ id: product.id, qty: next }))}
                      min={1}
                      max={maxQty}
                    />
                    <Text style={styles.lineTotal}>{formatPrice(product.price * qty)}</Text>
                  </View>
                </View>
              </View>
            )
          })}
        </View>

        <View style={styles.shippingCard}>
          <View style={styles.shippingRow}>
            <Ionicons name="bicycle-outline" size={18} color={colors.accentDark} />
            <Text style={styles.shippingText}>
              {remaining <= 0
                ? 'You unlocked free delivery.'
                : `Add ${formatPrice(remaining)} more for free delivery.`}
            </Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
          </View>
        </View>

        <View style={styles.totalsCard}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>{formatPrice(subtotal)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Delivery</Text>
            <Text style={[styles.totalValue, shipping === 0 && styles.freeText]}>
              {shipping === 0 ? 'Free' : formatPrice(shipping)}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.totalRow}>
            <Text style={styles.grandLabel}>Total</Text>
            <Text style={styles.grandValue}>{formatPrice(total)}</Text>
          </View>

          <AppButton
            title="Checkout"
            onPress={checkout}
            size="lg"
            icon={<Ionicons name="shield-checkmark-outline" size={19} color={colors.white} />}
          />
          <View style={styles.savedRow}>
            <Ionicons name="save-outline" size={13} color={colors.muted} />
            <Text style={styles.savedText}>Cart saved automatically on this device</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: 36,
    gap: spacing.md,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kicker: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: colors.accentDark,
  },
  summaryTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: -0.5,
    marginTop: 2,
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.dangerSoft,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  clearText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.danger,
  },
  items: {
    gap: spacing.md,
  },
  itemCard: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    ...shadow.card,
  },
  itemImage: {
    width: 78,
    height: 90,
  },
  itemBody: {
    flex: 1,
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  itemTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  itemTextBlock: {
    flex: 1,
    gap: 2,
  },
  itemCategory: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.7,
    color: colors.accentDark,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
    lineHeight: 18,
  },
  itemUnit: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 1,
  },
  removeButton: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  lineTotal: {
    fontSize: 14,
    fontWeight: '900',
    color: colors.text,
  },
  shippingCard: {
    backgroundColor: colors.accentSoft,
    borderRadius: radius.lg,
    padding: spacing.md,
    gap: spacing.sm,
  },
  shippingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  shippingText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    color: colors.accentDark,
    lineHeight: 17,
  },
  progressTrack: {
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: '#e9d5ff',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  totalsCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
    ...shadow.card,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontSize: 13,
    color: colors.muted,
  },
  totalValue: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  freeText: {
    color: colors.success,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 3,
  },
  grandLabel: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
  },
  grandValue: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.accentDark,
  },
  savedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 2,
  },
  savedText: {
    fontSize: 10,
    color: colors.muted,
  },
})
