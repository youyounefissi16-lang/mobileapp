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
import { useRouter } from 'expo-router'
import { useDispatch, useSelector } from 'react-redux'
import AppButton from '../components/AppButton'
import AppTextInput from '../components/AppTextInput'
import { InlineError } from '../components/StateViews'
import { clearAuthError, loginUser } from '../store/authSlice'
import { colors, radius, spacing } from '../theme'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function LoginScreen() {
  const router = useRouter()
  const dispatch = useDispatch()
  const { status, error, token } = useSelector((state) => state.auth)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const loading = status === 'loading'

  useEffect(() => {
    return () => {
      dispatch(clearAuthError())
    }
  }, [dispatch])

  const updateEmail = (value) => {
    setEmail(value)
    if (fieldErrors.email) setFieldErrors((current) => ({ ...current, email: null }))
    if (error) dispatch(clearAuthError())
  }

  const updatePassword = (value) => {
    setPassword(value)
    if (fieldErrors.password) setFieldErrors((current) => ({ ...current, password: null }))
    if (error) dispatch(clearAuthError())
  }

  const submit = async () => {
    const nextErrors = {}
    if (!email.trim()) nextErrors.email = 'Email is required.'
    else if (!EMAIL_RE.test(email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (!password) nextErrors.password = 'Password is required.'
    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const result = await dispatch(loginUser({ email, password }))
    if (loginUser.fulfilled.match(result)) {
      router.dismissTo('/account')
    }
  }

  if (token) {
    return (
      <View style={styles.signedIn}>
        <View style={styles.heroIcon}>
          <Ionicons name="checkmark-circle" size={40} color={colors.success} />
        </View>
        <Text style={styles.title}>You are already signed in</Text>
        <Text style={styles.subtitle}>Your JWT session is active on this device.</Text>
        <AppButton title="Go to account" onPress={() => router.dismissTo('/account')} />
      </View>
    )
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroIcon}>
          <Ionicons name="lock-open-outline" size={34} color={colors.accentDark} />
        </View>
        <Text style={styles.kicker}>WELCOME BACK</Text>
        <Text style={styles.title}>Sign in to WebMarket</Text>
        <Text style={styles.subtitle}>
          Your JWT unlocks product management and keeps your cart connected to your account.
        </Text>

        <View style={styles.form}>
          <AppTextInput
            label="Email"
            value={email}
            onChangeText={updateEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            error={fieldErrors.email}
          />
          <AppTextInput
            label="Password"
            value={password}
            onChangeText={updatePassword}
            placeholder="Your password"
            secure
            autoCapitalize="none"
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={submit}
            error={fieldErrors.password}
          />

          <InlineError message={error} />

          <AppButton
            title="Sign in"
            onPress={submit}
            loading={loading}
            size="lg"
            icon={
              !loading ? (
                <Ionicons name="log-in-outline" size={19} color={colors.white} />
              ) : null
            }
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>New to WebMarket?</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/register')}
            hitSlop={6}
          >
            <Text style={styles.footerLink}>Create an account</Text>
          </Pressable>
        </View>

        <View style={styles.hintCard}>
          <Ionicons name="information-circle-outline" size={18} color={colors.accentDark} />
          <Text style={styles.hintText}>
            Use an account created in the TD-TP 3 backend. Registration is available from the
            link above.
          </Text>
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
    flexGrow: 1,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.sm,
  },
  heroIcon: {
    width: 68,
    height: 68,
    borderRadius: radius.xl,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  kicker: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.3,
    color: colors.accentDark,
  },
  title: {
    fontSize: 27,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: -0.7,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
    marginBottom: spacing.sm,
  },
  form: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: spacing.lg,
  },
  footerText: {
    fontSize: 13,
    color: colors.muted,
  },
  footerLink: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.accentDark,
  },
  hintCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.lg,
  },
  hintText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 16,
    color: colors.muted,
  },
  signedIn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
    backgroundColor: colors.background,
  },
})
