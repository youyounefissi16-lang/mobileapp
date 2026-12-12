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
import { clearAuthError, registerUser } from '../store/authSlice'
import { colors, radius, spacing } from '../theme'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function RegisterScreen() {
  const router = useRouter()
  const dispatch = useDispatch()
  const { status, error, token } = useSelector((state) => state.auth)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const loading = status === 'loading'

  useEffect(() => {
    return () => {
      dispatch(clearAuthError())
    }
  }, [dispatch])

  const clearField = (field) => {
    if (fieldErrors[field]) setFieldErrors((current) => ({ ...current, [field]: null }))
    if (error) dispatch(clearAuthError())
  }

  const submit = async () => {
    const nextErrors = {}
    if (!name.trim()) nextErrors.name = 'Name is required.'
    if (!email.trim()) nextErrors.email = 'Email is required.'
    else if (!EMAIL_RE.test(email.trim())) nextErrors.email = 'Enter a valid email address.'
    if (!password) nextErrors.password = 'Password is required.'
    else if (password.length < 6) nextErrors.password = 'Use at least 6 characters.'
    if (password !== confirm) nextErrors.confirm = 'Passwords do not match.'
    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const result = await dispatch(registerUser({ name, email, password }))
    if (registerUser.fulfilled.match(result)) {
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
          <Ionicons name="person-add-outline" size={32} color={colors.accentDark} />
        </View>
        <Text style={styles.kicker}>JOIN WEBMARKET</Text>
        <Text style={styles.title}>Create your account</Text>
        <Text style={styles.subtitle}>
          Registration signs you in immediately with a JWT from the Node.js API.
        </Text>

        <View style={styles.form}>
          <AppTextInput
            label="Full name"
            value={name}
            onChangeText={(value) => {
              setName(value)
              clearField('name')
            }}
            placeholder="Your full name"
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            returnKeyType="next"
            error={fieldErrors.name}
          />
          <AppTextInput
            label="Email"
            value={email}
            onChangeText={(value) => {
              setEmail(value)
              clearField('email')
            }}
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
            onChangeText={(value) => {
              setPassword(value)
              clearField('password')
            }}
            placeholder="At least 6 characters"
            secure
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="next"
            error={fieldErrors.password}
            help="The backend stores only a bcrypt hash."
          />
          <AppTextInput
            label="Confirm password"
            value={confirm}
            onChangeText={(value) => {
              setConfirm(value)
              clearField('confirm')
            }}
            placeholder="Repeat your password"
            secure
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="go"
            onSubmitEditing={submit}
            error={fieldErrors.confirm}
          />

          <InlineError message={error} />

          <AppButton
            title="Create account"
            onPress={submit}
            loading={loading}
            size="lg"
            icon={
              !loading ? (
                <Ionicons name="sparkles-outline" size={19} color={colors.white} />
              ) : null
            }
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace('/login')}
            hitSlop={6}
          >
            <Text style={styles.footerLink}>Sign in</Text>
          </Pressable>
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
  signedIn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
    backgroundColor: colors.background,
  },
})
