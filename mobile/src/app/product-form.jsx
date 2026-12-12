import { useEffect, useState } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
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
import AppButton from '../components/AppButton'
import AppTextInput from '../components/AppTextInput'
import { ErrorView, InlineError, LoadingView } from '../components/StateViews'
import { errorMessage } from '../api/client'
import { getProduct } from '../api/products'
import { formatPrice } from '../lib/format'
import { normalizeProduct } from '../lib/normalizeProduct'
import {
  clearMutationError,
  createProduct,
  selectProductById,
  updateProduct,
} from '../store/productsSlice'
import { CATEGORY_CHOICES, colors, radius, spacing } from '../theme'

const EMPTY_FORM = {
  name: '',
  category: '',
  price: '',
  stock: '0',
  imageUrl: '',
  description: '',
}

function formFromProduct(product) {
  return {
    name: product.name ?? '',
    category: product.category ?? '',
    price: product.price != null ? String(product.price) : '',
    stock: product.stock != null ? String(product.stock) : '0',
    imageUrl: product.imageUrl ?? '',
    description: product.description ?? '',
  }
}

export default function ProductFormScreen() {
  const router = useRouter()
  const dispatch = useDispatch()
  const insets = useSafeAreaInsets()
  const params = useLocalSearchParams()
  const id = Array.isArray(params.id) ? params.id[0] : params.id
  const isEdit = Boolean(id)
  const token = useSelector((state) => state.auth.token)
  const cached = useSelector((state) => selectProductById(state, id))
  const { mutationStatus, mutationError } = useSelector((state) => state.products)

  const [form, setForm] = useState(() => (isEdit && cached ? formFromProduct(cached) : EMPTY_FORM))
  const [fieldErrors, setFieldErrors] = useState({})
  const [loading, setLoading] = useState(isEdit && !cached)
  const [loadError, setLoadError] = useState(null)
  const saving = mutationStatus === 'loading'

  useEffect(() => {
    dispatch(clearMutationError())
    return () => {
      dispatch(clearMutationError())
    }
  }, [dispatch])

  useEffect(() => {
    // The catalog list usually already holds the product. Deep links (for
    // example a shared /product-form?id=…) fetch it directly instead.
    if (!isEdit || cached) return undefined

    let active = true
    ;(async () => {
      try {
        const data = normalizeProduct(await getProduct(id))
        if (active) setForm(formFromProduct(data))
      } catch (error) {
        if (active) setLoadError(errorMessage(error))
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [cached, id, isEdit])

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
    if (fieldErrors[field]) {
      setFieldErrors((current) => ({ ...current, [field]: null }))
    }
    if (mutationError) dispatch(clearMutationError())
  }

  const validate = () => {
    const errors = {}
    if (!form.name.trim()) errors.name = 'Product name is required.'
    if (!form.category.trim()) errors.category = 'Category is required.'
    if (!form.price.trim()) errors.price = 'Price is required.'
    else if (!Number.isFinite(Number(form.price)) || Number(form.price) < 0) {
      errors.price = 'Enter a valid price (0 or more).'
    }
    if (!form.stock.trim()) errors.stock = 'Stock is required.'
    else if (!Number.isFinite(Number(form.stock)) || Number(form.stock) < 0) {
      errors.stock = 'Enter a whole number (0 or more).'
    }
    if (form.imageUrl.trim() && !/^https?:\/\//i.test(form.imageUrl.trim())) {
      errors.imageUrl = 'Use a full URL starting with http:// or https://.'
    }
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const submit = async () => {
    if (!token) return
    if (!validate()) return

    const body = {
      name: form.name.trim(),
      category: form.category.trim().toLowerCase(),
      price: Number(form.price),
      stock: Math.floor(Number(form.stock)),
      imageUrl: form.imageUrl.trim(),
      description: form.description.trim(),
    }

    const action = isEdit
      ? updateProduct({ id, body })
      : createProduct(body)
    const result = await dispatch(action)
    if (result.type.endsWith('/fulfilled')) {
      router.back()
    }
  }

  if (!token) {
    return (
      <View style={styles.gate}>
        <View style={styles.gateIcon}>
          <Ionicons name="lock-closed-outline" size={34} color={colors.accentDark} />
        </View>
        <Text style={styles.gateTitle}>Sign in required</Text>
        <Text style={styles.gateText}>
          Product writes are protected by JWT authentication. Sign in, then return to add your
          product.
        </Text>
        <View style={styles.gateActions}>
          <AppButton
            title="Sign in"
            onPress={() => router.push('/login')}
            icon={<Ionicons name="log-in-outline" size={18} color={colors.white} />}
          />
          <AppButton title="Go back" variant="outline" onPress={() => router.back()} />
        </View>
      </View>
    )
  }

  if (loading) {
    return (
      <View style={styles.screen}>
        <LoadingView label="Loading product…" />
      </View>
    )
  }

  if (loadError) {
    return (
      <View style={styles.screen}>
        <ErrorView
          title="Could not load the product"
          message={loadError}
          onRetry={() => router.back()}
          retryLabel="Go back"
        />
      </View>
    )
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen
        options={{
          title: isEdit ? 'Edit product' : 'Add product',
          headerLeft: () => (
            <Pressable
              onPress={() => router.back()}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <Ionicons name="close" size={24} color={colors.text} />
            </Pressable>
          ),
        }}
      />

      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom, spacing.xl) + spacing.xl },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.kicker}>{isEdit ? 'UPDATE CATALOG' : 'NEW CATALOG ITEM'}</Text>
        <Text style={styles.title}>{isEdit ? 'Edit this product' : 'Add a product'}</Text>
        <Text style={styles.subtitle}>
          This form writes directly to MongoDB through the JWT-protected Express endpoints.
        </Text>

        <View style={styles.form}>
          <AppTextInput
            label="Product name *"
            value={form.name}
            onChangeText={(value) => updateField('name', value)}
            placeholder="e.g. Aurora Wireless Headphones"
            error={fieldErrors.name}
            returnKeyType="next"
          />

          <View style={styles.categoryBlock}>
            <AppTextInput
              label="Category *"
              value={form.category}
              onChangeText={(value) => updateField('category', value)}
              placeholder="electronics"
              autoCapitalize="none"
              error={fieldErrors.category}
              help="Choose a common category or type your own."
            />
            <View style={styles.categoryChips}>
              {CATEGORY_CHOICES.map((category) => {
                const active = form.category.trim().toLowerCase() === category
                return (
                  <Pressable
                    key={category}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => updateField('category', category)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {category}
                    </Text>
                  </Pressable>
                )
              })}
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.half}>
              <AppTextInput
                label="Price (USD) *"
                value={form.price}
                onChangeText={(value) => updateField('price', value)}
                placeholder="129.99"
                keyboardType="decimal-pad"
                error={fieldErrors.price}
                help={form.price ? formatPrice(Number(form.price)) : 'Shown in DZD in the app'}
              />
            </View>
            <View style={styles.half}>
              <AppTextInput
                label="Stock *"
                value={form.stock}
                onChangeText={(value) => updateField('stock', value)}
                placeholder="12"
                keyboardType="number-pad"
                error={fieldErrors.stock}
              />
            </View>
          </View>

          <AppTextInput
            label="Image URL"
            value={form.imageUrl}
            onChangeText={(value) => updateField('imageUrl', value)}
            placeholder="https://example.com/product.jpg"
            autoCapitalize="none"
            keyboardType="url"
            autoComplete="off"
            textContentType="URL"
            error={fieldErrors.imageUrl}
            help="Leave empty to use the category emoji and gradient."
          />

          <AppTextInput
            label="Description"
            value={form.description}
            onChangeText={(value) => updateField('description', value)}
            placeholder="A short, helpful description of the product."
            multiline
            maxLength={500}
            help={`${form.description.length}/500 characters`}
          />

          <InlineError message={mutationError} />

          <AppButton
            title={isEdit ? 'Save changes' : 'Create product'}
            onPress={submit}
            loading={saving}
            size="lg"
            icon={
              !saving ? (
                <Ionicons
                  name={isEdit ? 'save-outline' : 'add-circle-outline'}
                  size={19}
                  color={colors.white}
                />
              ) : null
            }
          />
          <AppButton
            title="Cancel"
            variant="ghost"
            onPress={() => router.back()}
            disabled={saving}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  kicker: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: colors.accentDark,
  },
  title: {
    fontSize: 25,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.muted,
    marginBottom: spacing.sm,
  },
  form: {
    gap: spacing.md,
  },
  categoryBlock: {
    gap: spacing.sm,
  },
  categoryChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.muted,
    textTransform: 'capitalize',
  },
  chipTextActive: {
    color: colors.accentDark,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  half: {
    flex: 1,
  },
  gate: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
    backgroundColor: colors.background,
  },
  gateIcon: {
    width: 76,
    height: 76,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  gateTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: colors.text,
  },
  gateText: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  gateActions: {
    alignSelf: 'stretch',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
})
