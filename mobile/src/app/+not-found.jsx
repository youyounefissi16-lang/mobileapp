import { StyleSheet, Text, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Link, Stack } from 'expo-router'
import { colors, radius, spacing } from '../theme'

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <View style={styles.screen}>
        <View style={styles.icon}>
          <Ionicons name="compass-outline" size={38} color={colors.accentDark} />
        </View>
        <Text style={styles.title}>This screen does not exist</Text>
        <Text style={styles.text}>The link may be outdated or mistyped.</Text>
        <Link href="/" style={styles.link}>
          Back to the catalog
        </Link>
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
    backgroundColor: colors.background,
  },
  icon: {
    width: 76,
    height: 76,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  title: {
    fontSize: 19,
    fontWeight: '900',
    color: colors.text,
    textAlign: 'center',
  },
  text: {
    fontSize: 13,
    color: colors.muted,
    textAlign: 'center',
  },
  link: {
    marginTop: spacing.sm,
    color: colors.accentDark,
    fontSize: 13,
    fontWeight: '800',
  },
})
