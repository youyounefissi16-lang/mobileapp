import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native'
import { colors, radius, spacing } from '../theme'

const VARIANTS = {
  primary: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
    textColor: colors.white,
    spinner: colors.white,
  },
  secondary: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accentSoft,
    textColor: colors.accentDark,
    spinner: colors.accentDark,
  },
  outline: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    textColor: colors.text,
    spinner: colors.text,
  },
  ghost: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    textColor: colors.accentDark,
    spinner: colors.accentDark,
  },
  danger: {
    backgroundColor: colors.danger,
    borderColor: colors.danger,
    textColor: colors.white,
    spinner: colors.white,
  },
}

export default function AppButton({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon = null,
  fullWidth = true,
  style,
  accessibilityLabel,
}) {
  const palette = VARIANTS[variant] ?? VARIANTS.primary
  const isDisabled = disabled || loading
  const sizeStyle = size === 'sm' ? styles.sm : size === 'lg' ? styles.lg : styles.md
  const textStyle = size === 'sm' ? styles.textSm : size === 'lg' ? styles.textLg : styles.textMd

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        sizeStyle,
        {
          backgroundColor: palette.backgroundColor,
          borderColor: palette.borderColor,
        },
        fullWidth && styles.fullWidth,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.spinner} />
      ) : (
        <View style={styles.content}>
          {icon}
          {title ? (
            <Text style={[styles.text, textStyle, { color: palette.textColor }]} numberOfLines={1}>
              {title}
            </Text>
          ) : null}
        </View>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: spacing.lg,
  },
  md: { minHeight: 48 },
  sm: { minHeight: 38, paddingHorizontal: spacing.md, borderRadius: radius.sm },
  lg: { minHeight: 54, paddingHorizontal: spacing.xl },
  fullWidth: { alignSelf: 'stretch' },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  text: { fontWeight: '700' },
  textMd: { fontSize: 15 },
  textSm: { fontSize: 13 },
  textLg: { fontSize: 16 },
  pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.55 },
})
