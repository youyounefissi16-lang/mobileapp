import { useEffect, useMemo, useRef, useState } from 'react'
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { LinearGradient } from 'expo-linear-gradient'
import { useRouter } from 'expo-router'
import { useDispatch, useSelector } from 'react-redux'
import CategoryChips from '../../components/CategoryChips'
import ProductCard from '../../components/ProductCard'
import ProductSkeletonGrid from '../../components/ProductSkeletonGrid'
import { ErrorView, EmptyView, NoticeBanner } from '../../components/StateViews'
import { addItem } from '../../store/cartSlice'
import { fetchProducts } from '../../store/productsSlice'
import { colors, radius, shadow, spacing } from '../../theme'

export default function ProductsScreen() {
  const router = useRouter()
  const dispatch = useDispatch()
  const { items, status, error, refreshing } = useSelector((state) => state.products)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const requested = useRef(false)

  useEffect(() => {
    if (requested.current) return
    requested.current = true
    dispatch(fetchProducts())
  }, [dispatch])

  const categories = useMemo(() => {
    const unique = [...new Set(items.map((product) => product.category).filter(Boolean))]
    return ['all', ...unique]
  }, [items])

  // If the selected category disappears after a refresh, fall back to "all"
  // without storing derived state.
  const activeCategory =
    category === 'all' || categories.includes(category) ? category : 'all'

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    return items.filter((product) => {
      const inCategory = activeCategory === 'all' || product.category === activeCategory
      const inSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        (product.description || '').toLowerCase().includes(query) ||
        String(product.category).toLowerCase().includes(query)
      return inCategory && inSearch
    })
  }, [items, search, activeCategory])

  const hasFilters = search.trim().length > 0 || activeCategory !== 'all'
  const initialLoading = status === 'loading' && items.length === 0
  const failedWithNoData = status === 'failed' && items.length === 0

  const clearFilters = () => {
    setSearch('')
    setCategory('all')
  }

  const header = (
    <View style={styles.header}>
      <LinearGradient
        colors={['#2e1065', '#7c3aed', '#a855f7']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <View style={styles.heroText}>
          <Text style={styles.heroKicker}>WEBMARKET · TD-TP 5</Text>
          <Text style={styles.heroTitle}>Good finds,{'\n'}right in your pocket.</Text>
          <Text style={styles.heroSubtitle}>
            {items.length > 0
              ? `${items.length} products synced from the API`
              : 'Discover tech, fashion and home picks.'}
          </Text>
        </View>
        <Text style={styles.heroEmoji} accessible={false}>
          🛍️
        </Text>
        <View style={styles.heroCircle} />
      </LinearGradient>

      <View style={styles.searchBar}>
        <Ionicons name="search" size={19} color={colors.muted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search products"
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          style={styles.searchInput}
          accessibilityLabel="Search products"
        />
        {search.length > 0 ? (
          <Pressable
            onPress={() => setSearch('')}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
          >
            <Ionicons name="close-circle" size={19} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>

      <CategoryChips categories={categories} value={activeCategory} onChange={setCategory} />

      {error && items.length > 0 ? (
        <NoticeBanner message={error} onRetry={() => dispatch(fetchProducts())} />
      ) : null}

      {!initialLoading && !failedWithNoData ? (
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>
            {activeCategory === 'all'
              ? 'All products'
              : `${activeCategory[0].toUpperCase()}${activeCategory.slice(1)}`}
          </Text>
          <Text style={styles.resultCount}>
            {visibleProducts.length} {visibleProducts.length === 1 ? 'item' : 'items'}
          </Text>
        </View>
      ) : null}
    </View>
  )

  return (
    <View style={styles.screen}>
      <FlatList
        data={visibleProducts}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.column}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={header}
        ListEmptyComponent={
          initialLoading ? (
            <ProductSkeletonGrid />
          ) : failedWithNoData ? (
            <ErrorView
              title="Catalog unavailable"
              message={error || 'The API did not return any products.'}
              onRetry={() => dispatch(fetchProducts())}
            />
          ) : (
            <EmptyView
              icon="search-outline"
              title={hasFilters ? 'No matching products' : 'No products yet'}
              message={
                hasFilters
                  ? 'Try a different search term or category.'
                  : 'Sign in and add the first product to the catalog.'
              }
              actionLabel={hasFilters ? 'Clear filters' : 'Refresh'}
              onAction={hasFilters ? clearFilters : () => dispatch(fetchProducts())}
            />
          )
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => dispatch(fetchProducts())}
            tintColor={colors.accent}
            colors={[colors.accent]}
          />
        }
        renderItem={({ item }) => (
          <ProductCard
            product={item}
            onPress={(product) => router.push(`/product/${product.id}`)}
            onAdd={(product) => dispatch(addItem(product.id))}
          />
        )}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 110,
  },
  header: {
    gap: spacing.md,
    paddingTop: spacing.md,
  },
  hero: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    minHeight: 150,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  heroText: {
    zIndex: 2,
    maxWidth: '78%',
    gap: 4,
  },
  heroKicker: {
    color: '#ddd6fe',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  heroTitle: {
    color: colors.white,
    fontSize: 23,
    lineHeight: 27,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  heroSubtitle: {
    color: '#ede9fe',
    fontSize: 11,
    lineHeight: 16,
    marginTop: 2,
  },
  heroEmoji: {
    position: 'absolute',
    right: 14,
    bottom: 8,
    fontSize: 58,
    opacity: 0.96,
    zIndex: 1,
  },
  heroCircle: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
    right: -44,
    top: -44,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: 48,
    ...shadow.card,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    paddingVertical: 10,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.3,
  },
  resultCount: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted,
  },
  column: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
})
