import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { colors, radius, spacing } from '../theme'

export function LoadingView({ label = 'Loading…' }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.accent} />
      <Text style={styles.centerLabel}>{label}</Text>
    </View>
  )
}

export function ErrorView({
  title = 'Something went wrong',
  message,
  onRetry,
  retryLabel = 'Try again',
}) {
  return (
    <View style={styles.center}>
      <View style={styles.iconCircleError}>
        <Ionicons name="cloud-offline-outline" size={34} color={colors.danger} />
      </View>
      <Text style={styles.centerTitle}>{title}</Text>
      {message ? <Text style={styles.centerLabel}>{message}</Text> : null}
      {onRetry ? (
        <Pressable
          accessibilityRole="button"
          onPress={onRetry}
          style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
        >
          <Ionicons name="refresh" size={16} color={colors.white} />
          <Text style={styles.retryText}>{retryLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  )
}

export function EmptyView({ icon = 'search-outline', title, message, actionLabel, onAction }) {
  return (
    <View style={styles.center}>
      <View style={styles.iconCircle}>
        <Ionicons name={icon} size={36} color={colors.accentDark} />
      </View>
      <Text style={styles.centerTitle}>{title}</Text>
      {message ? <Text style={styles.centerLabel}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          onPress={onAction}
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
        >
          <Text style={styles.secondaryText}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  )
}

export function InlineError({ message }) {
  if (!message) return null
  return (
    <View style={styles.inlineError} accessibilityRole="alert">
      <Ionicons name="alert-circle" size={17} color={colors.danger} />
      <Text style={styles.inlineErrorText}>{message}</Text>
    </View>
  )
}

export function NoticeBanner({ message, onRetry }) {
  if (!message) return null
  return (
    <View style={styles.banner} accessibilityRole="alert">
      <Ionicons name="warning-outline" size={17} color={colors.warning} />
      <Text style={styles.bannerText}>{message}</Text>
      {onRetry ? (
        <Pressable onPress={onRetry} hitSlop={8} accessibilityRole="button">
          <Text style={styles.bannerAction}>Retry</Text>
        </Pressable>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
    gap: spacing.sm,
    minHeight: 260,
  },
  iconCircle: {
    width: 76,
    height: 76,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  iconCircleError: {
    width: 76,
    height: 76,
    borderRadius: radius.pill,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  centerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center',
  },
  centerLabel: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 19,
    maxWidth: 300,
  },
  retryButton: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.lg,
    paddingVertical: 11,
    borderRadius: radius.pill,
  },
  retryText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '800',
  },
  secondaryButton: {
    marginTop: spacing.sm,
    backgroundColor: colors.accentSoft,
    paddingHorizontal: spacing.lg,
    paddingVertical: 11,
    borderRadius: radius.pill,
  },
  secondaryText: {
    color: colors.accentDark,
    fontSize: 13,
    fontWeight: '800',
  },
  pressed: { opacity: 0.8 },
  inlineError: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.dangerSoft,
    borderColor: '#fecaca',
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  inlineErrorText: {
    flex: 1,
    color: '#991b1b',
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '600',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.warningSoft,
    borderColor: '#fde68a',
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
  },
  bannerText: {
    flex: 1,
    color: '#92400e',
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '600',
  },
  bannerAction: {
    color: '#92400e',
    fontSize: 12,
    fontWeight: '800',
    textDecorationLine: 'underline',
  },
})
