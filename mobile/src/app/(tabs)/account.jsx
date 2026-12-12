import { useState } from 'react'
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
import AppTextInput from '../../components/AppTextInput'
import { InlineError } from '../../components/StateViews'
import { errorMessage } from '../../api/client'
import { listProducts } from '../../api/products'
import {
  DEFAULT_API_BASE_URL,
  getApiBaseUrl,
  resetApiBaseUrl,
  saveApiBaseUrl,
} from '../../config/api'
import { initials } from '../../lib/format'
import { logout } from '../../store/authSlice'
import { fetchProducts } from '../../store/productsSlice'
import { selectCartCount } from '../../store/cartSlice'
import { colors, radius, shadow, spacing } from '../../theme'

export default function AccountScreen() {
  const router = useRouter()
  const dispatch = useDispatch()
  const { user, token } = useSelector((state) => state.auth)
  const productCount = useSelector((state) => state.products.items.length)
  const cartCount = useSelector(selectCartCount)
  const [draftUrl, setDraftUrl] = useState(getApiBaseUrl())
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState(null)
  const [testError, setTestError] = useState(null)

  const signedIn = Boolean(token)

  const confirmSignOut = () => {
    Alert.alert('Sign out', 'Your JWT will be removed from this device.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => dispatch(logout()) },
    ])
  }

  const saveAndTest = async () => {
    setTesting(true)
    setTestResult(null)
    setTestError(null)
    try {
      const normalized = await saveApiBaseUrl(draftUrl)
      setDraftUrl(normalized)
      const products = await listProducts()
      const count = Array.isArray(products) ? products.length : 0
      setTestResult(`Connected successfully — ${count} product${count === 1 ? '' : 's'} returned.`)
      dispatch(fetchProducts())
    } catch (error) {
      setTestError(errorMessage(error))
    } finally {
      setTesting(false)
    }
  }

  const useDefault = async () => {
    setTestResult(null)
    setTestError(null)
    const url = await resetApiBaseUrl()
    setDraftUrl(url)
    dispatch(fetchProducts())
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.profileCard}>
        <View style={styles.profileTop}>
          <View style={styles.avatar}>
            {signedIn ? (
              <Text style={styles.avatarText}>{initials(user?.name)}</Text>
            ) : (
              <Ionicons name="person-outline" size={30} color={colors.accentDark} />
            )}
          </View>
          <View style={styles.profileText}>
            <Text style={styles.kicker}>{signedIn ? 'SIGNED IN' : 'GUEST SESSION'}</Text>
            <Text style={styles.name}>{signedIn ? user?.name || 'WebMarket user' : 'Welcome to WebMarket'}</Text>
            <Text style={styles.email} numberOfLines={1}>
              {signedIn ? user?.email : 'Sign in to unlock the full experience.'}
            </Text>
          </View>
          {signedIn ? (
            <View style={styles.jwtPill}>
              <View style={styles.jwtDot} />
              <Text style={styles.jwtText}>JWT</Text>
            </View>
          ) : null}
        </View>

        {signedIn ? (
          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{productCount}</Text>
              <Text style={styles.statLabel}>Products</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>{cartCount}</Text>
              <Text style={styles.statLabel}>In cart</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statValue}>1</Text>
              <Text style={styles.statLabel}>Session</Text>
            </View>
          </View>
        ) : (
          <View style={styles.authActions}>
            <AppButton
              title="Sign in"
              onPress={() => router.push('/login')}
              icon={<Ionicons name="log-in-outline" size={18} color={colors.white} />}
            />
            <AppButton
              title="Create account"
              variant="secondary"
              onPress={() => router.push('/register')}
              icon={<Ionicons name="person-add-outline" size={18} color={colors.accentDark} />}
            />
          </View>
        )}
      </View>

      {signedIn ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Seller tools</Text>
          <Text style={styles.cardSubtitle}>
            Authenticated writes use your JWT against the protected product endpoints.
          </Text>
          <AppButton
            title="Add a product"
            onPress={() => router.push('/product-form')}
            icon={<Ionicons name="add-circle-outline" size={19} color={colors.white} />}
          />
          <View style={styles.quickRow}>
            <Pressable
              style={({ pressed }) => [styles.quickButton, pressed && styles.pressed]}
              onPress={() => router.navigate('/')}
              accessibilityRole="button"
            >
              <Ionicons name="storefront-outline" size={18} color={colors.accentDark} />
              <Text style={styles.quickText}>Catalog</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.quickButton, pressed && styles.pressed]}
              onPress={() => router.navigate('/cart')}
              accessibilityRole="button"
            >
              <Ionicons name="bag-handle-outline" size={18} color={colors.accentDark} />
              <Text style={styles.quickText}>Cart</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Why sign in?</Text>
          <View style={styles.benefitRow}>
            <Ionicons name="create-outline" size={18} color={colors.accentDark} />
            <Text style={styles.benefitText}>Add, edit and delete products with a JWT.</Text>
          </View>
          <View style={styles.benefitRow}>
            <Ionicons name="shield-checkmark-outline" size={18} color={colors.accentDark} />
            <Text style={styles.benefitText}>Protected requests are signed with Bearer auth.</Text>
          </View>
          <View style={styles.benefitRow}>
            <Ionicons name="phone-portrait-outline" size={18} color={colors.accentDark} />
            <Text style={styles.benefitText}>The same MongoDB catalog as the web app.</Text>
          </View>
        </View>
      )}

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderIcon}>
            <Ionicons name="server-outline" size={18} color={colors.accentDark} />
          </View>
          <View style={styles.cardHeaderText}>
            <Text style={styles.cardTitle}>API server</Text>
            <Text style={styles.cardSubtitle}>
              Used by every request. Change it for an emulator, a phone on your Wi-Fi or a
              hosted backend.
            </Text>
          </View>
        </View>

        <AppTextInput
          label="Base URL"
          value={draftUrl}
          onChangeText={(value) => {
            setDraftUrl(value)
            setTestResult(null)
            setTestError(null)
          }}
          placeholder="http://192.168.1.20:3000/api"
          autoCapitalize="none"
          keyboardType="url"
          autoComplete="off"
          textContentType="URL"
          help={`Default: ${DEFAULT_API_BASE_URL}`}
        />

        <View style={styles.serverButtons}>
          <AppButton
            title="Save & test"
            onPress={saveAndTest}
            loading={testing}
            style={styles.serverButtonMain}
            icon={
              !testing ? (
                <Ionicons name="wifi-outline" size={18} color={colors.white} />
              ) : null
            }
          />
          <AppButton
            title="Reset"
            variant="outline"
            onPress={useDefault}
            style={styles.serverButtonReset}
          />
        </View>

        {testResult ? (
          <View style={styles.successBox} accessibilityRole="alert">
            <Ionicons name="checkmark-circle" size={17} color={colors.success} />
            <Text style={styles.successText}>{testResult}</Text>
          </View>
        ) : null}
        {testError ? <InlineError message={testError} /> : null}
      </View>

      <View style={styles.card}>
        <View style={styles.aboutRow}>
          <View style={styles.cardHeaderIcon}>
            <Ionicons name="information-circle-outline" size={18} color={colors.accentDark} />
          </View>
          <View style={styles.cardHeaderText}>
            <Text style={styles.cardTitle}>About this app</Text>
            <Text style={styles.cardSubtitle}>
              WebMarket Mobile · TD-TP 5 · Expo SDK 58 · React Native
            </Text>
          </View>
        </View>
        <View style={styles.aboutLine}>
          <Text style={styles.aboutLabel}>Backend</Text>
          <Text style={styles.aboutValue}>Node.js · Express · MongoDB · JWT</Text>
        </View>
        <View style={styles.aboutLine}>
          <Text style={styles.aboutLabel}>Version</Text>
          <Text style={styles.aboutValue}>1.0.0</Text>
        </View>
      </View>

      {signedIn ? (
        <AppButton
          title="Sign out"
          variant="outline"
          onPress={confirmSignOut}
          icon={<Ionicons name="log-out-outline" size={18} color={colors.text} />}
          style={styles.signOut}
        />
      ) : null}

      <Text style={styles.footerNote}>
        Nefissi Mohamed Youcef · ENSTA SS/IA · WAMD 2026
      </Text>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: 40,
    gap: spacing.md,
  },
  profileCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.lg,
    ...shadow.card,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 21,
    fontWeight: '900',
    color: colors.accentDark,
  },
  profileText: {
    flex: 1,
    gap: 2,
  },
  kicker: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.1,
    color: colors.accentDark,
  },
  name: {
    fontSize: 19,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: -0.3,
  },
  email: {
    fontSize: 12,
    color: colors.muted,
  },
  jwtPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.successSoft,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  jwtDot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.success,
  },
  jwtText: {
    fontSize: 9,
    fontWeight: '900',
    color: colors.success,
    letterSpacing: 0.5,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.text,
  },
  statLabel: {
    fontSize: 10,
    color: colors.muted,
    fontWeight: '600',
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: colors.border,
  },
  authActions: {
    gap: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadow.card,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  cardHeaderIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeaderText: {
    flex: 1,
    gap: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
  },
  cardSubtitle: {
    fontSize: 11,
    lineHeight: 16,
    color: colors.muted,
  },
  quickRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  quickButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.accentSoft,
    paddingVertical: 11,
    borderRadius: radius.md,
  },
  quickText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.accentDark,
  },
  pressed: { opacity: 0.8 },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  benefitText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: colors.text,
  },
  serverButtons: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  serverButtonMain: {
    flex: 1,
  },
  serverButtonReset: {
    paddingHorizontal: spacing.lg,
  },
  successBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.successSoft,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  successText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
    color: '#166534',
    fontWeight: '600',
  },
  aboutRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  aboutLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  aboutLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.muted,
  },
  aboutValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: 11,
    color: colors.text,
  },
  signOut: {
    marginTop: spacing.xs,
  },
  footerNote: {
    textAlign: 'center',
    fontSize: 10,
    color: colors.muted,
    marginTop: spacing.sm,
  },
})
