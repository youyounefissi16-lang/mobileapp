import { Pressable, StyleSheet, Text, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { colors, radius } from '../theme'

export default function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 10,
  size = 'md',
  disabled = false,
}) {
  const compact = size === 'sm'
  const canDecrease = !disabled && value > min
  const canIncrease = !disabled && value < max

  return (
    <View style={[styles.wrapper, compact && styles.wrapperCompact]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Decrease quantity"
        accessibilityState={{ disabled: !canDecrease }}
        onPress={() => onChange?.(Math.max(min, value - 1))}
        disabled={!canDecrease}
        hitSlop={6}
        style={({ pressed }) => [
          styles.button,
          compact && styles.buttonCompact,
          !canDecrease && styles.buttonDisabled,
          pressed && canDecrease && styles.buttonPressed,
        ]}
      >
        <Ionicons name="remove" size={compact ? 15 : 17} color={colors.text} />
      </Pressable>
      <Text style={[styles.value, compact && styles.valueCompact]}>{value}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Increase quantity"
        accessibilityState={{ disabled: !canIncrease }}
        onPress={() => onChange?.(Math.min(max, value + 1))}
        disabled={!canIncrease}
        hitSlop={6}
        style={({ pressed }) => [
          styles.button,
          compact && styles.buttonCompact,
          !canIncrease && styles.buttonDisabled,
          pressed && canIncrease && styles.buttonPressed,
        ]}
      >
        <Ionicons name="add" size={compact ? 15 : 17} color={colors.text} />
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.pill,
    padding: 3,
    gap: 2,
  },
  wrapperCompact: {
    padding: 2,
  },
  button: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonCompact: {
    width: 28,
    height: 28,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  buttonPressed: {
    backgroundColor: colors.accentSoft,
  },
  value: {
    minWidth: 28,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '800',
    color: colors.text,
  },
  valueCompact: {
    minWidth: 22,
    fontSize: 13,
  },
})
