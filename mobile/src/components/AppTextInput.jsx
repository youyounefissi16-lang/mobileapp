import { useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { colors, radius, spacing } from '../theme'

export default function AppTextInput({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  help,
  secure = false,
  multiline = false,
  autoCapitalize = 'sentences',
  keyboardType = 'default',
  autoComplete,
  textContentType,
  editable = true,
  returnKeyType,
  onSubmitEditing,
  maxLength,
  style,
}) {
  const [focused, setFocused] = useState(false)
  const [revealed, setRevealed] = useState(false)

  return (
    <View style={[styles.wrapper, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View
        style={[
          styles.inputRow,
          focused && styles.inputRowFocused,
          !!error && styles.inputRowError,
          !editable && styles.inputRowDisabled,
          multiline && styles.inputRowMultiline,
        ]}
      >
        <TextInput
          style={[styles.input, multiline && styles.inputMultiline]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          secureTextEntry={secure && !revealed}
          multiline={multiline}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          keyboardType={keyboardType}
          autoComplete={autoComplete}
          textContentType={textContentType}
          editable={editable}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          maxLength={maxLength}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
        {secure ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={revealed ? 'Hide password' : 'Show password'}
            onPress={() => setRevealed((current) => !current)}
            hitSlop={10}
            style={styles.eye}
          >
            <Ionicons
              name={revealed ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={colors.muted}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!error && help ? <Text style={styles.help}>{help}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: { gap: 6 },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: 50,
  },
  inputRowFocused: {
    borderColor: colors.accent,
    backgroundColor: '#fdfbff',
  },
  inputRowError: {
    borderColor: colors.danger,
    backgroundColor: '#fffafa',
  },
  inputRowDisabled: {
    opacity: 0.6,
  },
  inputRowMultiline: {
    alignItems: 'flex-start',
    minHeight: 104,
    paddingVertical: spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    paddingVertical: 10,
  },
  inputMultiline: {
    textAlignVertical: 'top',
    minHeight: 84,
    paddingTop: 8,
  },
  eye: {
    paddingLeft: spacing.sm,
    paddingVertical: spacing.xs,
  },
  error: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: '600',
  },
  help: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 17,
  },
})
